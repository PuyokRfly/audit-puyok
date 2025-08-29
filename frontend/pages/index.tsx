import Header from '@/components/Header';
import SubmitForm from '@/components/SubmitForm';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8 flex flex-col items-center">
        <div className="text-center my-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-2">Smart Contract Auditor</h1>
          <p className="text-lg text-gray-400">Paste your Solidity code below to get an instant audit.</p>
        </div>
        <SubmitForm />
      </main>
    </div>
  );
}
