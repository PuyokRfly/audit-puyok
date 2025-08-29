import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import SeverityBadge from './SeverityBadge';

// Asumsikan tipe data ini berdasarkan schema DB Anda
interface AuditResult {
  submission_id: string;
  created_at: string;
  risk_score: number;
  summary_report: string;
}

interface AuditResultCardProps {
  result: AuditResult;
}

export default function AuditResultCard({ result }: AuditResultCardProps) {
  return (
    <Link href={`/results/${result.submission_id}`}>
      <div className="block p-6 bg-card border border-border rounded-lg hover:border-primary/50 transition-colors">
        <div className="flex justify-between items-start mb-2">
          <p className="text-sm font-mono text-gray-400 break-all">{result.submission_id}</p>
          <SeverityBadge score={result.risk_score} />
        </div>
        <p className="text-gray-300 mb-4 truncate">{result.summary_report || 'No summary available.'}</p>
        <p className="text-xs text-gray-500">
          {formatDistanceToNow(new Date(result.created_at), { addSuffix: true })}
        </p>
      </div>
    </Link>
  );
}
