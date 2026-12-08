import { PublicShell } from '@/components/PublicShell';
export const dynamic = 'force-dynamic';
export default function Layout({ children }: { children: React.ReactNode }) { return <PublicShell>{children}</PublicShell>; }
