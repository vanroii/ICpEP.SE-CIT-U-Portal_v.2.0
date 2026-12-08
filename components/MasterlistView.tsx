import { Upload } from 'lucide-react';
import { uploadMasterlist } from '@/lib/actions';
import { Table } from './ui';
import { fmtDate } from '@/lib/utils';
import type { Upload as U } from '@/lib/types';

export function UploadPanel({ kind, uploads }: { kind: 'member' | 'student'; uploads: U[] }) {
  return (
    <div className="space-y-4">
      <form action={uploadMasterlist} encType="multipart/form-data" className="card flex flex-wrap items-center gap-4 p-5">
        <input type="hidden" name="kind" value={kind} />
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-tint text-brand-dark dark:text-brand-light"><Upload size={18} /></span>
        <div className="min-w-0 flex-1"><p className="text-[13px] font-semibold">Upload {kind === 'member' ? 'member' : 'student'} masterlist</p><p className="text-xs text-muted">.csv or .xlsx with columns: Student Number, Full Name (or First/Last Name), Program, Year Level.</p></div>
        <input type="file" name="file" accept=".csv,.xlsx,.xls" required className="input h-auto max-w-[260px] py-2 text-xs" />
        <button className="btn-primary">Upload</button>
      </form>
      <Table head={['File', 'Records', 'Uploaded by', 'Date']} empty={!uploads.length}>{uploads.map((u) => <tr key={u.id}><td className="td font-medium">{u.file_name}</td><td className="td">{u.record_count}</td><td className="td text-muted">{u.uploaded_by}</td><td className="td text-muted">{fmtDate(u.created_at)}</td></tr>)}</Table>
    </div>
  );
}
