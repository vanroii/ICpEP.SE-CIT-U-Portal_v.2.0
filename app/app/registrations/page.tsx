import Link from 'next/link';
import { requireProfile } from '@/lib/session';
import { myRegistrations } from '@/lib/data';
import { PageHeader, Empty, Table } from '@/components/ui';
import { Pagination } from '@/components/PublicBits';
import { fmtDate } from '@/lib/utils';
export const metadata = { title: 'My Registrations' };
const PER = 6;
export default async function Regs({ searchParams }: { searchParams: { page?: string } }) {
  const me = await requireProfile();
  const regs = await myRegistrations(me);
  const page = Math.max(1, Number(searchParams.page) || 1), pages = Math.max(1, Math.ceil(regs.length / PER));
  const stat = (l: string, v: number) => <div className="card px-4 py-3.5"><p className="text-[11px] text-muted">{l}</p><p className="mt-1 text-[26px] font-bold leading-none">{v}</p></div>;
  return (
    <>
      <PageHeader title="My Registrations" sub="Your registered events and their status." />
      <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{stat('Total registered', regs.length)}{stat('Upcoming', regs.filter((r) => r.status === 'registered').length)}{stat('Attended', regs.filter((r) => r.status === 'attended').length)}{stat('Cancelled', regs.filter((r) => r.status === 'cancelled').length)}</div>
      {!regs.length ? <Empty title="No registrations yet" sub="Register for an event and it will appear here." action={<Link href="/app/events" className="btn-primary">Browse events</Link>} /> : (
        <Table head={['Event', 'Date & time', 'Venue', 'Status', 'Action']}>
          {regs.slice((page - 1) * PER, page * PER).map((r) => (
            <tr key={r.id}><td className="td">{r.title}</td><td className="td">{fmtDate(r.event_date, { month: 'short', day: '2-digit' })} · {r.start_time}</td><td className="td">{r.venue}</td>
              <td className="td">{r.status === 'attended' ? <span className="badge-brand">Attended</span> : <span className="badge">{r.status === 'registered' ? 'Confirmed' : r.status[0].toUpperCase() + r.status.slice(1)}</span>}</td>
              <td className="td"><Link href={`/app/events/${r.content_id}`} className="btn-secondary btn-sm">View</Link></td></tr>
          ))}
        </Table>
      )}
      <div className="flex justify-center"><Pagination page={page} pages={pages} base="/app/registrations" /></div>
    </>
  );
}
