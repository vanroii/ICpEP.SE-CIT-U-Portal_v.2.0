import { Avatar } from '@/components/ui';
import { ImgPh, PageBand, Wrap } from '@/components/PublicBits';
import { getOfficers } from '@/lib/data';
export const metadata = { title: 'About & Officers' };
export default async function About() {
  const all = await getOfficers() as any[];
  const adviser = all.filter((o) => o.role === 'faculty'), officers = all.filter((o) => o.role !== 'faculty');
  return (
    <>
      <PageBand title="About ICpEP.SE CIT-U" sub="Institute of Computer Engineers of the Philippines – Student Edition, Cebu Institute of Technology – University." />
      <Wrap className="py-8">
        <div className="grid gap-5 md:grid-cols-3">{[['Mission', 'mission'], ['Vision', 'vision'], ['Our History', 'the our history']].map(([t, w]) => <div key={t} className="card p-5"><ImgPh label="Icon / image" className="h-[75px]" /><h2 className="mt-4 text-lg font-semibold">{t}</h2><p className="mt-2 text-[13px] leading-relaxed text-muted">Short paragraph placeholder describing {w === 'the our history' ? 'the our history' : `the ${w}`} of the organization.</p></div>)}</div>
        <h2 id="officers" className="mb-4 mt-10 scroll-mt-24 text-2xl font-bold">Organization Officers</h2>
        <div className="space-y-4">
          {adviser.map((o) => <div key={o.id} className="card flex w-[200px] flex-col items-center p-5 text-center"><Avatar name={o.full_name} size={66} /><p className="mt-3 text-[13px] font-semibold">{o.full_name}</p><p className="text-[11px] text-muted">{o.officer_position}</p></div>)}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">{officers.slice(0, 6).map((o) => <div key={o.id} className="card flex flex-col items-center px-3 py-4 text-center"><Avatar name={o.full_name} size={60} /><p className="mt-3 text-[13px] font-semibold">{o.full_name}</p><p className="text-[11px] text-muted">{o.officer_position}</p></div>)}</div>
        </div>
      </Wrap>
    </>
  );
}
