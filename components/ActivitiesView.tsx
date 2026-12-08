import { recordActivity } from '@/lib/actions';
import { Field, SearchForm, Table } from './ui';
import { fmtDate } from '@/lib/utils';
import type { Activity, Profile } from '@/lib/types';

export function ActivitiesView({ rows, members, q, action, canRecord }: { rows: Activity[]; members: Profile[]; q?: string; action: string; canRecord: boolean }) {
  return (
    <div className="space-y-5">
      <SearchForm action={action} q={q} placeholder="Search member or activity…" />
      {canRecord && (
        <form action={recordActivity} className="card grid gap-4 p-5 sm:grid-cols-5 sm:items-end">
          <Field label="Member"><select name="member" required className="input">{members.map((m) => <option key={m.id} value={m.id}>{m.full_name}</option>)}</select></Field>
          <Field label="Activity"><input name="activity" required className="input" placeholder="Tech talk series" /></Field>
          <Field label="Date"><input type="date" name="date" className="input" /></Field>
          <Field label="Participation"><select name="participation" className="input"><option>Attended</option><option>Speaker</option><option>Volunteer</option><option>Organizer</option></select></Field>
          <button className="btn-primary">Record</button>
        </form>
      )}
      <Table head={['Member', 'Activity', 'Date', 'Participation']} empty={!rows.length}>{rows.map((a) => <tr key={a.id}><td className="td font-medium">{a.member}</td><td className="td">{a.activity}</td><td className="td text-muted">{fmtDate(a.date)}</td><td className="td"><span className="badge">{a.participation}</span></td></tr>)}</Table>
    </div>
  );
}
