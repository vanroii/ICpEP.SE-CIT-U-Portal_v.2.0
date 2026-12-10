import { PageBand, Wrap } from '@/components/PublicBits';
import { getSettings } from '@/lib/data';
export const metadata = { title: 'Contact' };
export default async function Contact() {
  const s = (await getSettings()).organization as any;
  const rows: [string, string, string?][] = [
    ['Email', s.email],
    ['Phone', s.phone],
    ['Office', s.office],
    ['Office hours', s.hours],
    ['Facebook', s.facebook, s.facebook],
    ['TikTok', s.tiktok, s.tiktok],
  ];
  return (
    <>
      <PageBand title="Contact Us" sub="Reach the organization through the details below." />
      <Wrap className="py-8"><div className="grid gap-6 lg:grid-cols-[383px_1fr]">
        <div className="card p-5"><h2 className="mb-3 text-base font-semibold">Contact details</h2>{rows.map(([k, v, href]) => <div key={k} className="border-b border-line py-3 last:border-0"><p className="text-[11px] text-muted">{k}</p>{href ? <a href={href} target="_blank" rel="noreferrer" className="mt-1 block text-[13px] text-ink hover:underline">{v}</a> : <p className="mt-1 text-[13px] text-ink">{v}</p>}</div>)}</div>
        <div className="relative h-[350px] w-full overflow-hidden rounded-2xl border border-line lg:h-full lg:min-h-[350px]">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4947.8807221572615!2d123.87855371152466!3d10.294475489784055!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x33a99c015a4bf233%3A0x95d783198f4634f8!2sCebu%20Institute%20of%20Technology%20-%20University!5e0!3m2!1sen!2sph!4v1796922037476!5m2!1sen!2sph"
            className="h-full w-full border-0"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            title="ICpEP.SE CIT-U location map"
          />
          <a
            href="https://www.google.com/maps/dir/?api=1&destination=Cebu+Institute+of+Technology+University"
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-4 right-4 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white shadow-lg hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Get directions
          </a>
        </div>
      </div></Wrap>
    </>
  );
}