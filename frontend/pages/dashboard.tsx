import Header from '@/components/Header';
import { supabase } from '@/lib/supabase';
import useSWR from 'swr';
import AuditResultCard from '@/components/AuditResultCard';

// Fungsi fetcher untuk SWR
const fetcher = async () => {
  const { data, error } = await supabase
    .from('audit_results')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }
  return data;
};

export default function DashboardPage() {
  const { data: results, error, isLoading } = useSWR('audit_results', fetcher);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8">
        <h1 className="text-3xl font-bold mb-6">Audit Dashboard</h1>
        
        {isLoading && <p className="text-gray-400">Loading audit history...</p>}
        
        {error && <p className="text-red-400">Error loading audits: {error.message}</p>}

        {results && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.length > 0 ? (
              results.map((result) => (
                <AuditResultCard key={result.submission_id} result={result} />
              ))
            ) : (
              <p className="text-gray-400 col-span-full">No audit results found.</p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
