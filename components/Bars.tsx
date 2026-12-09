export function Bars({ title, values, labels }: { title: string; values: number[]; labels: string[] }) {
  const max = Math.max(1, ...values);
  return (
    <section className="card p-5">
      <h2 className="text-[15px] font-bold text-ink">{title}</h2>
      <div className="mt-4 flex h-[150px] items-end">{values.map((v, i) => <div key={i} className={i === values.length - 1 ? 'flex-1 bg-brand' : 'flex-1 bg-tint'} style={{ height: `${Math.max(4, (v / max) * 100)}%` }} />)}</div>
      <div className="mt-0 flex border-t border-line pt-3 text-xs text-muted">{labels.map((l) => <span key={l} className="flex-1 text-center">{l}</span>)}</div>
    </section>
  );
}
export function StatCard({ title, value, sub }: { title: string; value: string | number; sub: string }) {
  return <div className="card p-5"><p className="text-xs text-muted">{title}</p><p className="mt-1 text-[30px] font-bold leading-tight text-ink">{value}</p><p className="mt-1 text-xs text-muted">{sub}</p></div>;
}
export function Switch({ name, on, label, right }: { name: string; on: boolean; label?: string; right?: boolean }) {
  const sw = (<><input type="checkbox" name={name} defaultChecked={on} className="peer sr-only" /><span className="relative h-5 w-10 shrink-0 rounded-full bg-tint transition peer-checked:bg-brand after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" /></>);
  return <label className={`flex cursor-pointer items-center gap-2 text-[13px] text-ink ${right ? 'justify-between' : ''}`}>{label && !right ? <span>{label}</span> : null}{label && right ? <span>{label}</span> : null}{sw}</label>;
}
