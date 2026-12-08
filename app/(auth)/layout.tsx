import { Logo } from '@/components/ui';
import { ThemeToggle } from '@/components/Theme';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[50.6%_1fr]">
      <aside className="hero-grad hidden items-center px-14 text-white lg:flex" style={{ background: 'linear-gradient(135deg,#231F20 0%,#1C3345 18%,#1B9BEF 62%,#1B9BEF 100%)' }}>
        <div><Logo size={34} /><h1 className="mt-5 text-[26px] font-bold tracking-tight">ICpEP.SE CIT-U Organization Portal</h1><p className="mt-5 text-[13px] text-white/90">One official platform for events, news, membership and messages.</p></div>
      </aside>
      <div className="relative flex items-center justify-center bg-bg px-4 py-10">
        <div className="absolute right-4 top-4"><ThemeToggle /></div>
        <div className="w-full max-w-[520px]">{children}</div>
      </div>
    </div>
  );
}
