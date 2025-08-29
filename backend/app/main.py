import uuid
import subprocess
import json
import tempfile
import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import List, Dict, Optional
from supabase import create_client, Client
from dotenv import load_dotenv

from .utils import extract_pragma, calculate_sha256, calculate_baseline_risk, summarize_findings

# Load environment variables from .env file
load_dotenv()

app = FastAPI(title="Smart Contract Auditor API")

# --- Supabase Initialization ---
SUPABASE_URL = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise RuntimeError("Supabase credentials not found in environment variables.")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# --- Pydantic Models for Request and Response ---
class AuditRequest(BaseModel):
    user_id: str
    contract_code: str

class ContractInfo(BaseModel):
    pragma: Optional[str]
    lines_of_code: int
    hash_sha256: str

class ToolVersions(BaseModel):
    slither: str

class FindingsSummary(BaseModel):
    high: int
    medium: int
    low: int
    informational: int

class AuditSuccessResponse(BaseModel):
    status: str = "ok"
    submission_id: str
    contract_info: ContractInfo
    tool_versions: ToolVersions
    findings_summary: FindingsSummary
    warnings: List[str]
    baseline_risk: int = Field(..., ge=0, le=100)
    slither_raw: Dict

class AuditErrorResponse(BaseModel):
    status: str = "error"
    code: str
    message: str

# --- Helper Functions ---
def get_slither_version() -> str:
    """Gets the installed Slither version."""
    try:
        process = subprocess.run(['slither', '--version'], capture_output=True, text=True, check=True)
        return process.stdout.strip().split(' ')[-1]
    except (subprocess.CalledProcessError, FileNotFoundError):
        return "unknown"

def generate_summary_and_top_issues(slither_results: Dict) -> Tuple[str, List[Dict]]:
    """Generates a summary report and a list of top issues."""
    detectors = slither_results.get('results', {}).get('detectors', [])
    summary = summarize_findings(slither_results)
    
    report = f"Audit found {summary['high']} high, {summary['medium']} medium, {summary['low']} low, and {summary['informational']} informational issues."

    # Sort issues by severity (high > medium > low)
    sorted_issues = sorted(detectors, key=lambda x: ['high', 'medium', 'low', 'informational'].index(x.get('impact', 'informational').lower()))
    
    top_issues = []
    for issue in sorted_issues[:3]: # Get top 3 issues
        top_issues.append({
            "id": issue.get('check'),
            "title": issue.get('description'),
            "severity": issue.get('impact'),
        })

    return report, top_issues

# --- API Endpoint ---
@app.post("/audit", response_model=AuditSuccessResponse, responses={400: {"model": AuditErrorResponse}, 500: {"model": AuditErrorResponse}})
async def run_audit(request: AuditRequest):
    """
    Receives Solidity smart contract code, runs static analysis using Slither,
    stores the results in Supabase, and returns a structured JSON response.
    """
    if not request.contract_code or len(request.contract_code) < 10:
        raise HTTPException(status_code=400, detail={"status": "error", "code": "invalid_input", "message": "contract_code cannot be empty."})

    # 1. Create a submission record in Supabase
    try:
        submission_res = supabase.table('audit_submissions').insert({
            'user_id': request.user_id,
            'contract_code': request.contract_code,
            'status': 'processing'
        }).execute()
        
        if not submission_res.data:
            raise HTTPException(status_code=500, detail={"status": "error", "code": "db_error", "message": "Failed to create submission record."})
        
        submission_id = submission_res.data[0]['id']

    except Exception as e:
        raise HTTPException(status_code=500, detail={"status": "error", "code": "db_error", "message": f"Database error: {e}"})

    # 2. Run Slither analysis
    with tempfile.NamedTemporaryFile(mode='w+', suffix='.sol', delete=True) as tmp_file:
        tmp_file.write(request.contract_code)
        tmp_file.flush()

        try:
            process = subprocess.run(
                ['slither', tmp_file.name, '--json', '-'],
                capture_output=True, text=True, check=True, timeout=180
            )
            slither_output_raw = json.loads(process.stdout)

        except (subprocess.TimeoutExpired, subprocess.CalledProcessError, json.JSONDecodeError) as e:
            # Update status to failed on error
            supabase.table('audit_submissions').update({'status': 'failed'}).eq('id', submission_id).execute()
            error_code = "timeout" if isinstance(e, subprocess.TimeoutExpired) else "analyzer_failed"
            raise HTTPException(status_code=500, detail={"status": "error", "code": error_code, "message": f"Analysis failed: {e}"})

    # 3. Process results
    pragma, pragma_warnings = extract_pragma(request.contract_code)
    lines_of_code = len(request.contract_code.splitlines())
    hash_sha256 = calculate_sha256(request.contract_code)
    slither_version = get_slither_version()
    baseline_risk, risk_warnings = calculate_baseline_risk(slither_output_raw)
    findings_summary = summarize_findings(slither_output_raw)
    summary_report, top_issues = generate_summary_and_top_issues(slither_output_raw)
    all_warnings = pragma_warnings + risk_warnings

    # 4. Store results in Supabase
    try:
        supabase.table('audit_results').insert({
            'submission_id': submission_id,
            'risk_score': baseline_risk,
            'summary_report': summary_report,
            'top_issues': top_issues,
            'raw_slither_json': slither_output_raw
        }).execute()

        # Update submission status to completed
        supabase.table('audit_submissions').update({'status': 'completed'}).eq('id', submission_id).execute()

    except Exception as e:
        # Don't fail the whole request if DB write fails, but log it.
        # In a real app, you'd have better logging/alerting here.
        print(f"Warning: Failed to save results to database for submission {submission_id}. Error: {e}")

    # 5. Return success response
    return AuditSuccessResponse(
        submission_id=submission_id,
        contract_info=ContractInfo(
            pragma=pragma,
            lines_of_code=lines_of_code,
            hash_sha256=hash_sha256
        ),
        tool_versions=ToolVersions(slither=slither_version),
        findings_summary=FindingsSummary(**findings_summary),
        warnings=all_warnings,
        baseline_risk=baseline_risk,
        slither_raw=slither_output_raw
    )

@app.get("/")
def read_root():
    return {"message": "Audit Playground Backend is running."}