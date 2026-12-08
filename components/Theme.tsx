'use client';
import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark')document.documentElement.setAttribute('data-theme','dark')}catch(e){}`;

export function ThemeToggle({ onDark }: { onDark?: boolean }) {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.getAttribute('data-theme') === 'dark'), []);
  const toggle = (d: boolean) => {
    setDark(d);
    document.documentElement.setAttribute('data-theme', d ? 'dark' : 'light');
    try { localStorage.setItem('theme', d ? 'dark' : 'light'); } catch { /* ignore */ }
  };
  const base = 'flex h-7 w-7 items-center justify-center rounded-full transition';
  return (
    <div role="group" aria-label="Theme" className={`flex items-center gap-0.5 rounded-full border p-0.5 ${onDark ? 'border-white/25 bg-white/10' : 'border-line bg-surface2'}`}>
      <button type="button" aria-label="Light mode" aria-pressed={!dark} onClick={() => toggle(false)} className={`${base} ${!dark ? 'bg-brand text-white' : onDark ? 'text-white/70' : 'text-muted'}`}><Sun size={14} /></button>
      <button type="button" aria-label="Dark mode" aria-pressed={dark} onClick={() => toggle(true)} className={`${base} ${dark ? 'bg-brand text-white' : onDark ? 'text-white/70' : 'text-muted'}`}><Moon size={14} /></button>
    </div>
  );
}
