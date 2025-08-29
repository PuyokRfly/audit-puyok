import { useRouter } from 'next/router';
import useSWR from 'swr';
import Header from '@/components/Header';
import { supabase } from '@/lib/supabase';
import FindingCard from '@/components/FindingCard';
import SeverityBadge from '@/components/SeverityBadge';

// Fungsi fetcher untuk SWR, sekarang dengan parameter id
const fetcher = async (url: string, id: string) => {
  const { data, error } = await supabase
    .from('audit_results')
    .select('*')
    .eq('submission_id', id)
    .single(); // Ambil satu baris data

  if (error) {
    throw new Error(error.message);
  }
  return data;
};

export default function ResultDetailPage() {
  const router = useRouter();
  const { id } = router.query;

  const { data: result, error, isLoading } = useSWR(id ? ['audit_result', id] : null, ([_, id]) => fetcher('audit_result', id as string));

  const renderContent = () => {
    if (isLoading) return <p className="text-gray-400">Loading audit result...</p>;
    if (error) return <p className="text-red-400">Error: {error.message}</p>;
    if (!result) return <p className="text-gray-400">Audit result not found.</p>;

    // Asumsikan nama kolom di DB adalah raw_slither_json
    const findings = result.raw_slither_json?.results?.detectors || [];

    return (
      <div>
        <div className="mb-8 p-6 bg-card border border-border rounded-lg">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">Audit Summary</h2>
            <SeverityBadge score={result.risk_score} />
          </div>
          <p className="text-sm font-mono text-gray-500 mb-2">ID: {result.submission_id}</p>
          <p className="text-gray-300">{result.summary_report}</p>
        </div>

        <h2 className="text-2xl font-bold mb-4">Findings ({findings.length})</h2>
        <div className="space-y-4">
          {findings.length > 0 ? (
            findings.map((finding: any, index: number) => (
              <FindingCard key={index} finding={finding} />
            ))
          ) : (
            <p className="text-gray-400">No findings to display.</p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8">
        {renderContent()}
      </main>
    </div>
  );
}
