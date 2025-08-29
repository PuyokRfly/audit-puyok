import Link from 'next/link';

export default function Header() {
  return (
    <header className="p-4 border-b border-border">
      <nav className="container mx-auto flex justify-between items-center">
        <Link href="/" className="font-bold text-lg">
          Smart Contract Auditor
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white transition-colors">
            Dashboard
          </Link>
        </div>
      </nav>
    </header>
  );
}
