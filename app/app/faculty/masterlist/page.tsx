import { requireRole } from '@/lib/session';
import { listRecords, listUploads } from '@/lib/data';
import { PageHeader } from '@/components/ui';
import { UploadCard } from '@/components/MasterlistView';
import { StoredRecords, UploadHistory } from '@/components/MasterTables';
export const metadata = { title: 'Student Masterlist' };
export default async function Page({ searchParams }: { searchParams: { q?: string; page?: string; year?: string } }) {
  await requireRole(['faculty', 'admin']);
  const [uploads, records] = await Promise.all([listUploads('student'), listRecords('student', searchParams.q)]);
  return (
    <>
      <PageHeader title="Student Masterlist" sub="Upload the student masterlist used to verify student records." />
      <div className="grid items-start gap-5 lg:grid-cols-2"><UploadCard kind="student" title="Upload student masterlist" cols="student number, full name, program, year level" /><UploadHistory uploads={uploads} /></div>
      <div className="mt-5"><StoredRecords student year={searchParams.year} rows={records} q={searchParams.q} page={+(searchParams.page || 1)} base="/app/faculty/masterlist" /></div>
    </>
  );
}
