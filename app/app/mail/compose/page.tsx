import Link from 'next/link';
import { requireRole } from '@/lib/session';
import { recipientsForMail } from '@/lib/data';
import { sendMail } from '@/lib/actions';
import { Field } from '@/components/ui';
export const metadata = { title: 'Compose Mail' };
export default async function Compose() {
  const me = await requireRole(['officer', 'faculty']);
  const to = await recipientsForMail(me);
  return (
    <form action={sendMail} className="card space-y-4 p-6">
      <h2 className="text-base font-semibold">New message</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={me.role === 'faculty' ? 'To (officer)' : 'To (faculty)'}><select name="to" required className="input">{to.map((r: { id: string; name: string }) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></Field>
        <Field label="Label"><select name="label" className="input"><option value="">None</option><option>Approvals</option><option>Org Activities</option><option>Reports</option><option>Announcements</option></select></Field>
      </div>
      <Field label="Subject"><input name="subject" className="input" /></Field>
      <Field label="Message"><textarea name="body" rows={10} required className="input" /></Field>
      <div className="flex justify-end gap-2"><Link href="/app/mail" className="btn-ghost">Discard</Link><button name="intent" value="draft" className="btn-secondary" formNoValidate>Save draft</button><button name="intent" value="send" className="btn-primary">Send</button></div>
    </form>
  );
}
