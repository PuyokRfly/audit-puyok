import re
import hashlib
from typing import List, Tuple, Dict, Any, Optional

def extract_pragma(code: str) -> Tuple[Optional[str], List[str]]:
    """Mengekstrak versi pragma Solidity dari kode."""
    warnings = []
    match = re.search(r'pragma solidity\s*([^;]+);', code)
    if match:
        pragma_version = match.group(1).strip()
        # Contoh validasi sederhana
        if "0.4." in pragma_version or "0.5." in pragma_version:
            warnings.append("Versi pragma sudah usang. Pertimbangkan untuk menggunakan >=0.8.0.")
        return pragma_version, warnings
    warnings.append("Versi pragma tidak ditemukan.")
    return None, warnings

def calculate_sha256(code: str) -> str:
    """Menghitung hash SHA-256 dari kode."""
    return hashlib.sha256(code.encode('utf-8')).hexdigest()

def calculate_baseline_risk(slither_results: Dict[str, Any]) -> Tuple[int, List[str]]:
    """Menghitung skor risiko dasar dari hasil Slither."""
    warnings = []
    if not slither_results.get('success', False) or 'results' not in slither_results:
        warnings.append("Hasil Slither tidak valid atau tidak berhasil.")
        return 0, warnings

    detectors = slither_results['results'].get('detectors', [])
    if not detectors:
        return 0, warnings

    # Bobot untuk setiap tingkat dampak
    weights = {
        "high": 15,
        "medium": 5,
        "low": 1,
        "informational": 0
    }

    score = 0
    for finding in detectors:
        impact = finding.get('impact', 'informational').lower()
        score += weights.get(impact, 0)

    # Normalisasi skor ke rentang 0-100
    normalized_score = min(score, 100)

    return int(normalized_score), warnings

def summarize_findings(slither_results: Dict[str, Any]) -> Dict[str, int]:
    """Menghitung jumlah temuan berdasarkan tingkat dampak."""
    summary = {"high": 0, "medium": 0, "low": 0, "informational": 0}
    if not slither_results.get('success', False) or 'results' not in slither_results:
        return summary

    detectors = slither_results['results'].get('detectors', [])
    for finding in detectors:
        impact = finding.get('impact', 'informational').lower()
        if impact in summary:
            summary[impact] += 1

    return summary
