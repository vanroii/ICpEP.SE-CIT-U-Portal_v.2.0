import { requireRole } from '@/lib/session';
import { listMembers, officerAssignments } from '@/lib/data';
import { assignOfficer, removeOfficer } from '@/lib/actions';
import { Field, PageHeader, Table } from '@/components/ui';
export const metadata = { title: 'Officer Assignment' };
const POSITIONS = ['President', 'Vice President', 'Secretary', 'Treasurer', 'Auditor', 'Public Relations Officer', 'Events Head', 'Committee Head'];
export default async function Page() {
  await requireRole(['faculty', 'admin']);
  const [officers, members] = await Promise.all([officerAssignments(), listMembers()]);
  return (
    <>
      <PageHeader title="Officer Assignment" sub="Assign members to officer positions for the school year." />
      <form action={assignOfficer} className="card mb-6 grid gap-4 p-5 sm:grid-cols-4 sm:items-end">
        <Field label="Member"><select name="profile_id" required className="input">{members.map((m) => <option key={m.id} value={m.id}>{m.full_name}</option>)}</select></Field>
        <Field label="Position"><select name="position" className="input">{POSITIONS.map((p) => <option key={p}>{p}</option>)}</select></Field>
        <Field label="School year"><input name="school_year" defaultValue="2025–2026" className="input" /></Field>
        <button className="btn-primary">Assign officer</button>
      </form>
      <Table head={['Officer', 'Position', 'School year', '']} empty={!officers.length}>{officers.map((o: any) => <tr key={o.id}><td className="td font-medium">{o.name}</td><td className="td">{o.position}</td><td className="td text-muted">{o.school_year}</td><td className="td text-right"><form action={removeOfficer}><input type="hidden" name="id" value={o.id} /><button className="btn-danger btn-sm">Remove</button></form></td></tr>)}</Table>
    </>
  );
}
