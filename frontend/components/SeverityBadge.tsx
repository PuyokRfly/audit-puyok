interface SeverityBadgeProps {
  score: number;
}

export default function SeverityBadge({ score }: SeverityBadgeProps) {
  const getSeverity = (score: number) => {
    if (score > 75) return { label: 'Critical', color: 'bg-red-500/20 text-red-400 border-red-500/30' };
    if (score > 50) return { label: 'High', color: 'bg-orange-500/20 text-orange-400 border-orange-500/30' };
    if (score > 25) return { label: 'Medium', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' };
    return { label: 'Low', color: 'bg-green-500/20 text-green-400 border-green-500/30' };
  };

  const { label, color } = getSeverity(score);

  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${color}`}>
      {label}
    </span>
  );
}
