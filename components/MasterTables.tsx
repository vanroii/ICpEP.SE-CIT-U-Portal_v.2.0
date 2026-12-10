import { Search } from 'lucide-react';
import { fmtDate } from '@/lib/utils';
import { Pagination } from './PublicBits';
import { AutoSelect } from './AutoSelect';
import type { MasterRecord, Upload } from '@/lib/types';

const th = 'px-4 py-2.5 text-left text-xs font-semibold text-ink';
export function UploadHistory({ uploads }: { uploads: Upload[] }) {
  return (
    <div className="card p-5">
      <h2 className="text-[17px] font-bold text-ink">Upload history</h2>
      <div className="mt-3 overflow-hidden rounded-xl border border-line">
        <table className="w-full text-[13px]"><thead className="bg-tint"><tr><th className={th}>File</th><th className={th}>Records</th><th className={th}>Uploaded</th><th className={th}>By</th></tr></thead>
          <tbody className="divide-y divide-line">{uploads.map((u) => <tr key={u.id}><td className="break-all px-4 py-3">{u.file_name}</td><td className="px-4 py-3">{u.record_count}</td><td className="px-4 py-3">{fmtDate(u.created_at, { month: 'short', day: '2-digit' })}</td><td className="px-4 py-3">{u.uploaded_by}</td></tr>)}
            {!uploads.length && <tr><td colSpan={4} className="px-4 py-8 text-center text-xs text-muted">No uploads yet.</td></tr>}</tbody></table>
      </div>
    </div>
  );
}
export function StoredRecords({ rows, q, page, base, tab, student, year }: { rows: MasterRecord[]; q?: string; page: number; base: string; tab?: string; student?: boolean; year?: string }) {
  if (student && year && year !== 'all') rows = rows.filter((r) => r.year_level.startsWith(year));
  const per = 10, pages = Math.max(1, Math.ceil(rows.length / per)), cur = Math.min(page, pages);
  const slice = rows.slice((cur - 1) * per, cur * per);
  return (
    <div className="card p-5">
      <h2 className="text-[17px] font-bold text-ink">{student ? 'Stored student records' : 'Stored masterlist records'}</h2>
      <form action={base} className="mt-3 flex flex-wrap gap-3">
        {tab && <input type="hidden" name="tab" value={tab} />}
        <div className="relative min-w-[200px] flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" /><input name="q" defaultValue={q} placeholder="Search student number or name..." className="input w-full pl-9" /></div>
        {student ? <AutoSelect name="year" value={year || 'all'} className="input w-full sm:w-[200px]" options={[['all', 'Year level: All'], ['1', '1st year'], ['2', '2nd year'], ['3', '3rd year'], ['4', '4th year']]} /> : <select className="input w-full sm:w-[200px]" defaultValue="2026" aria-label="School year"><option value="2026">School year: 2026</option><option value="2025">School year: 2025</option></select>}
      </form>
      <div className="mt-3 overflow-x-auto rounded-xl border border-line">
        <table className="w-full text-[13px]"><thead className="bg-tint"><tr><th className={th}>Student number</th><th className={th}>Full name</th><th className={th}>Program</th><th className={th}>Year level</th></tr></thead>
          <tbody className="divide-y divide-line">{slice.map((r) => <tr key={r.student_number}><td className="px-4 py-3">{r.student_number}</td><td className="px-4 py-3">{r.full_name}</td><td className="px-4 py-3">{r.program}</td><td className="px-4 py-3">{r.year_level}</td></tr>)}
            {!slice.length && <tr><td colSpan={4} className="px-4 py-8 text-center text-xs text-muted">No records.</td></tr>}</tbody></table>
      </div>
      <div className="flex justify-center"><Pagination page={cur} pages={pages} base={base} params={{ tab, q, year }} /></div>
    </div>
  );
}
