'use client';
import { useState } from 'react';
import { Check } from 'lucide-react';
import { updatePasswordAction } from '@/lib/actions';

export function ResetForm({ error }: { error?: string }) {
  const [pw, setPw] = useState('');
  const rules: [string, boolean][] = [['At least 8 characters', pw.length >= 8], ['Includes a number', /\d/.test(pw)], ['Includes a symbol', /[^A-Za-z0-9]/.test(pw)]];
  return (
    <form action={updatePasswordAction} className="space-y-4">
      {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-600">{error}</p>}
      <div><label className="label">New password</label><input name="password" type="password" required minLength={8} value={pw} onChange={(e) => setPw(e.target.value)} className="input" placeholder="At least 8 characters" /></div>
      <div><label className="label">Confirm new password</label><input name="confirm" type="password" required minLength={8} className="input" placeholder="Repeat password" /></div>
      <ul className="space-y-1.5">{rules.map(([l, ok]) => <li key={l} className="flex items-center gap-2 text-xs text-ink"><span className={`flex h-4 w-4 items-center justify-center rounded border ${ok ? 'border-brand text-brand' : 'border-brand/60'}`}>{ok && <Check size={11} strokeWidth={3} />}</span>{l}</li>)}</ul>
      <button className="btn-primary h-[46px] w-full text-[13px]">Update Password</button>
    </form>
  );
}
