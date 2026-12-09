'use client';
export function AutoSelect({ name, value, options, className }: { name: string; value: string; options: [string, string][]; className?: string }) {
  return (
    <select name={name} defaultValue={value} onChange={(e) => e.currentTarget.form?.requestSubmit()} className={className || 'input'}>
      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );
}
