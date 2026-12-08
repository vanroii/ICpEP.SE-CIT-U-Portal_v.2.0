import { requireRole } from '@/lib/session';
import { listUploads } from '@/lib/data';
import { PageHeader } from '@/components/ui';
import { UploadPanel } from '@/components/MasterlistView';
export const metadata = { title: 'Student Masterlist' };
export default async function Page() {
  await requireRole(['faculty', 'admin']);
  return (<><PageHeader title="Student Masterlist" sub="Upload the official list of CpE students used to verify registrations." /><UploadPanel kind="student" uploads={await listUploads('student')} /></>);
}
