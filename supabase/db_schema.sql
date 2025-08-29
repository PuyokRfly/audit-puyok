-- Tabel untuk menyimpan data pengiriman awal
CREATE TABLE audit_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    contract_code TEXT NOT NULL,
    submitted_at TIMESTAMPTZ DEFAULT NOW(),
    status TEXT DEFAULT 'pending' -- pending, processing, completed, failed
);

-- Tabel untuk menyimpan hasil audit yang telah diproses
CREATE TABLE audit_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID NOT NULL REFERENCES audit_submissions(id) ON DELETE CASCADE,
    risk_score NUMERIC(5, 2) NOT NULL,
    summary_report TEXT,
    top_issues JSONB, -- [{"id":"..", "title":"..", "severity":"..", "short_fix":".."}]
    raw_slither_json JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(submission_id)
);

-- Aktifkan Realtime untuk tabel results (opsional, untuk polling di frontend)
alter publication supabase_realtime add table audit_results;
