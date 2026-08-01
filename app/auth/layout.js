import Link from 'next/link';

export const metadata = {
  title: 'SwiftCart Auth',
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased">
      <header className="border-b bg-white border-slate-100">
        <nav className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-center">
          <Link href="/">
            <span className="text-3xl font-extrabold text-slate-900 tracking-tighter">
              Swift<span className="text-indigo-600">Cart</span>
            </span>
          </Link>
        </nav>
      </header>
      <main className="grow flex items-center justify-center p-6">
        <div className="w-full max-w-7xl flex items-center justify-center">
          {children}
        </div>
      </main>
    </div>
  );
}