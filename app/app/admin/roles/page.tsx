import { requireRole } from '@/lib/session';
import { permissions } from '@/lib/data';
import { savePermissions } from '@/lib/actions';
import { FEATURES } from '@/lib/mock';
import { PageHeader } from '@/components/ui';
import { roleName } from '@/lib/utils';
import type { Role } from '@/lib/types';
export const metadata = { title: 'Roles & Permissions' };
const ROLES: Role[] = ['non_member', 'member', 'officer', 'faculty', 'admin'];
export default async function Roles() {
  await requireRole(['admin']);
  const perms = await permissions();
  return (
    <>
      <PageHeader title="Roles & access permissions" sub="Choose which features each role can use. Administrators always keep full access." />
      <form action={savePermissions}>
        <div className="card overflow-x-auto"><table className="w-full min-w-[640px]"><thead className="border-b border-line bg-surface2"><tr><th className="th">Feature</th>{ROLES.map((r) => <th key={r} className="th text-center">{roleName[r]}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">{FEATURES.map((f) => <tr key={f}><td className="td font-medium">{f}</td>{ROLES.map((r) => <td key={r} className="td text-center"><input type="checkbox" name={`perm::${f}::${r}`} defaultChecked={(perms[f] || []).includes(r)} disabled={r === 'admin'} className="h-4 w-4 accent-brand" />{r === 'admin' && <input type="hidden" name={`perm::${f}::admin`} value="on" />}</td>)}</tr>)}</tbody></table></div>
        <div className="mt-4 flex justify-end"><button className="btn-primary">Save permissions</button></div>
      </form>
    </>
  );
}
