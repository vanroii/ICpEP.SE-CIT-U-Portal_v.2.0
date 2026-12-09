export const AuthCard = ({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) => (
  <div className="rounded-2xl border border-line bg-surface p-8 shadow-card"><h1 className="text-2xl font-bold tracking-tight text-ink">{title}</h1>{sub && <p className="mt-3 text-[13px] text-muted">{sub}</p>}<div className="mt-4">{children}</div></div>
);
export const InfoBox = ({ children, error }: { children: React.ReactNode; error?: boolean }) => (
  <div className={`rounded-lg px-3 py-2.5 text-xs leading-relaxed ${error ? 'border border-red-400/70 bg-red-50 text-red-700 dark:border-red-400/60 dark:bg-red-500/10 dark:text-red-300' : 'bg-surface2 text-muted'}`}>{children}</div>
);
export const H = ({ children }: { children: React.ReactNode }) => <h2 className="mb-3 mt-5 text-[13px] font-semibold text-ink">{children}</h2>;
