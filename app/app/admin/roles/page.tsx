import { requireRole } from '@/lib/session';
import { permissions } from '@/lib/data';
import { savePermissions } from '@/lib/actions';
import { FEATURES } from '@/lib/defaults';
import { PageHeader } from '@/components/ui';
import { roleName } from '@/lib/utils';
import type { Role } from '@/lib/types';
export const metadata = { title: 'Roles & Access Permissions' };
const ROLES: Role[] = ['non_member', 'member', 'officer', 'faculty', 'admin'];
export default async function Roles() {
  await requireRole(['admin']);
  const perms = await permissions();
  return (
    <form action={savePermissions}>
      <PageHeader title="Roles & Access Permissions" sub="Each function is available only to its permitted roles. Others are denied." actions={<button className="btn-primary">Save Permissions</button>} />
      <div className="card overflow-x-auto"><table className="w-full min-w-[720px] text-[13px]"><thead className="bg-tint"><tr><th className="px-4 py-3 text-left text-xs font-semibold text-ink">Feature</th>{ROLES.map((r) => <th key={r} className="w-[120px] px-2 py-3 text-center text-xs font-semibold text-muted">{r === 'non_member' ? 'Non-Member' : roleName[r].replace('ICpEP ', '').replace(' / Adviser', '').replace('Administrator', 'Admin')}</th>)}</tr></thead>
        <tbody className="divide-y divide-line">{FEATURES.map((f) => <tr key={f}><td className="px-4 py-2.5 text-ink">{f}</td>{ROLES.map((r) => (
          <td key={r} className="px-2 py-2.5 text-center"><label className="inline-flex cursor-pointer items-center justify-center"><input type="checkbox" name={`perm::${f}::${r}`} defaultChecked={(perms[f] || []).includes(r)} className="peer sr-only" /><span className="block h-3 w-3 rounded-full border border-faint bg-transparent peer-checked:border-charcoal peer-checked:bg-charcoal" /></label></td>))}</tr>)}</tbody></table></div>
      <p className="mt-5 flex flex-wrap items-center gap-x-2 rounded-lg bg-tint px-4 py-3 text-[13px] text-muted"><span className="h-2.5 w-2.5 rounded-full bg-charcoal" />allowed <span className="ml-2 h-2.5 w-2.5 rounded-full border border-faint" />denied · Changes apply on the next request. Denied roles see the Access Denied page.</p>
    </form>
  );
}
