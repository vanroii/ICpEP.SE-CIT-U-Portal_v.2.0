import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ThemeToggle } from '@/components/Theme';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:h-screen lg:grid-cols-[38%_1fr] lg:overflow-hidden">
      <aside className="hero-grad relative hidden items-center justify-center px-10 text-white lg:flex lg:h-screen xl:px-14">
        <Link href="/" className="absolute left-6 top-6 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white/85 transition hover:bg-white/10 hover:text-white">
          <ArrowLeft size={14} />
          Back to home
        </Link>
        <div className="w-full max-w-[520px]"><h1 className="text-[26px] font-bold tracking-tight">ICpEP.SE CIT-U Organization Portal</h1><p className="mt-5 text-[13px] text-white/90">One official platform for events, news, membership and messages.</p></div>
      </aside>
      <div className="relative flex flex-col items-center bg-bg px-4 py-10 lg:h-screen lg:overflow-y-auto" style={{ scrollbarGutter: 'stable' }}>
        <div className="fixed bottom-5 right-5 z-40 rounded-full shadow-pop"><ThemeToggle /></div>
        <div className="my-auto w-full max-w-[520px]">
          <Link href="/" className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-ink lg:hidden">
            <ArrowLeft size={14} />
            Back to home
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}
