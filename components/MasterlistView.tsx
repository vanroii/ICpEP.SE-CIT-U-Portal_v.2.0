'use client';
import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { uploadMasterlist } from '@/lib/actions';

export function UploadCard({ kind, title, cols }: { kind: 'member' | 'student'; title: string; cols: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [drag, setDrag] = useState(false);
  return (
    <form action={uploadMasterlist} encType="multipart/form-data" className="card p-5">
      <input type="hidden" name="kind" value={kind} />
      <h2 className="text-[17px] font-bold text-ink">{title}</h2>
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); if (e.dataTransfer.files[0] && ref.current) { ref.current.files = e.dataTransfer.files; setName(e.dataTransfer.files[0].name); } }}
        className={`mt-3 flex min-h-[190px] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center ${drag ? 'border-brand bg-tint' : 'border-brand/60'}`}>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-brand-dark"><Upload size={15} /></span>
        <p className="text-sm font-semibold text-ink">Drag and drop a .csv or .xlsx file</p>
        <p className="text-xs text-muted">Required columns: {cols}</p>
        <button type="button" onClick={() => ref.current?.click()} className="btn-secondary">Choose File</button>
        <input ref={ref} type="file" name="file" accept=".csv,.xlsx,.xls" required className="sr-only" onChange={(e) => setName(e.target.files?.[0]?.name || '')} />
      </div>
      {name && <p className="mt-3 rounded-lg bg-tint px-3 py-2.5 text-xs text-ink">✓ {name} · ready to upload</p>}
      <div className="mt-3 flex justify-end gap-3">
        <button type="button" onClick={() => { setName(''); if (ref.current) ref.current.value = ''; }} className="btn-secondary px-6">Cancel</button>
        <button className="btn-primary">Upload &amp; Save Records</button>
      </div>
    </form>
  );
}
