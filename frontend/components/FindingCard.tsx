import SeverityBadge from "./SeverityBadge";

// Asumsikan ini adalah struktur satu temuan dari Slither
interface Finding {
  check: string;
  description: string;
  impact: 'High' | 'Medium' | 'Low' | 'Informational';
  confidence: 'High' | 'Medium' | 'Low';
}

interface FindingCardProps {
  finding: Finding;
}

const impactScores = {
  'High': 76, // Peta ke skor numerik untuk SeverityBadge
  'Medium': 51,
  'Low': 26,
  'Informational': 10,
};

export default function FindingCard({ finding }: FindingCardProps) {
  return (
    <div className="p-4 bg-card border border-border rounded-lg">
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-lg font-bold text-primary">{finding.check}</h3>
        <SeverityBadge score={impactScores[finding.impact] || 10} />
      </div>
      <p className="text-sm text-gray-300 mb-4">{finding.description}</p>
      <div className="flex items-center gap-4 text-xs">
        <span className="text-gray-400">Confidence:</span>
        <span className="font-medium text-gray-200">{finding.confidence}</span>
      </div>
    </div>
  );
}
