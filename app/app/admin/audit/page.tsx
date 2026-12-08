import { requireRole } from '@/lib/session';
import { auditLog } from '@/lib/data';
import { PageHeader, SearchForm, Table } from '@/components/ui';
export const metadata = { title: 'Audit Log' };
export default async function Audit({ searchParams }: { searchParams: { q?: string } }) {
  await requireRole(['admin']);
  const rows = await auditLog(searchParams.q);
  return (<><PageHeader title="Audit log" sub="Every sensitive action performed in the system." actions={<SearchForm action="/app/admin/audit" q={searchParams.q} placeholder="Search actor or action…" />} /><Table head={['When', 'Actor', 'Action', 'Target']} empty={!rows.length}>{rows.map((l) => <tr key={l.id}><td className="td text-muted">{l.when}</td><td className="td font-medium">{l.actor}</td><td className="td">{l.action}</td><td className="td text-muted">{l.target}</td></tr>)}</Table></>);
}
