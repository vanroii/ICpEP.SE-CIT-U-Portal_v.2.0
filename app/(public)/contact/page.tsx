import { ImgPh, PageBand, Wrap } from '@/components/PublicBits';
import { getSettings } from '@/lib/data';
export const metadata = { title: 'Contact' };
export default async function Contact() {
  const s = (await getSettings()).organization as any;
  const rows: [string, string][] = [['Email', s.email], ['Phone', s.phone], ['Office', s.office], ['Office hours', s.hours], ['Facebook', s.facebook], ['Instagram', s.instagram]];
  return (
    <>
      <PageBand title="Contact Us" sub="Reach the organization through the details below." />
      <Wrap className="py-8"><div className="grid gap-6 lg:grid-cols-[383px_1fr]">
        <div className="card p-5"><h2 className="mb-3 text-base font-semibold">Contact details</h2>{rows.map(([k, v]) => <div key={k} className="border-b border-line py-3 last:border-0"><p className="text-[11px] text-muted">{k}</p><p className="mt-1 text-[13px] text-ink">{v}</p></div>)}</div>
        <ImgPh dark label="Map placeholder" className="h-[350px] w-full lg:h-[350px]" />
      </div></Wrap>
    </>
  );
}
