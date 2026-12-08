'use client';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export function Flash() {
  const sp = useSearchParams();
  const ok = sp.get('ok'), err = sp.get('error');
  if (!ok && !err) return null;
  return (
    <div role="status" className={`mb-5 flex items-center gap-2 rounded-lg border px-4 py-2.5 text-[13px] ${err ? 'border-red-400/50 bg-red-500/10 text-red-600 dark:text-red-300' : 'border-emerald-400/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'}`}>
      {err ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />} {err || ok}
    </div>
  );
}
