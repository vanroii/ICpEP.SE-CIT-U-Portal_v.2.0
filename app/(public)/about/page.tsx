import { Avatar } from '@/components/ui';
import { PageBand, Wrap } from '@/components/PublicBits';
import { getOfficers } from '@/lib/data';
export const metadata = { title: 'About & Officers' };

const EXECUTIVE_COMMITTEE = [
  { full_name: 'Kent Mark L. Fuentes', officer_position: 'President' },
  { full_name: 'Farah Mae D. Tausa', officer_position: 'Vice-President Internal' },
  { full_name: 'Kenji Kurei F. Boro', officer_position: 'Vice-President External' },
  { full_name: 'EJ Kate C. Alcover', officer_position: 'Executive Secretary' },
  { full_name: 'Maria Faith D. Antigua', officer_position: 'Treasurer' },
  { full_name: 'Rose Feth F. Catadman', officer_position: 'Auditor' },
  { full_name: 'Changjhune L. Jongko', officer_position: 'Public Relations Officer' },
  { full_name: 'Riian Ray C. Villarias', officer_position: 'Public Information Officer' },
];

const INTERNAL_AFFAIRS_OFFICERS = [
  { full_name: 'Farah Mae D. Tausa', officer_position: 'Head' },
  { full_name: 'Kiara Louise L. Contapay', officer_position: 'Assistant Head' },
  { full_name: 'Anthony S. Umapas', officer_position: 'Secretary' },
  { full_name: 'Amiel A. Bulawit', officer_position: 'Assistant Secretary' },
];

const INTERNAL_AFFAIRS_MEMBERS = [
  'John Kyle A. Bacaro',
  'Rey Emmanuel S. Bascon',
  'Tiffany Mae S. Cobrado',
  'Josh M. Dacalos',
  'Julian Lanche P. Gentila',
  'Pia Betina L. Pacifico',
  'Richellene Mae P. Tallo',
].map((full_name) => ({ full_name, officer_position: 'Member' }));

const EXTERNAL_AFFAIRS_OFFICERS = [
  { full_name: 'Kenji Kurei F. Boro', officer_position: 'Head' },
  { full_name: 'John Lourence S. Deo', officer_position: 'Assistant Head' },
  { full_name: 'Kieth Nathaniel C. Amaquin', officer_position: 'Secretary' },
];

const EXTERNAL_AFFAIRS_MEMBERS = [
  'Riian Ray C. Villarias',
].map((full_name) => ({ full_name, officer_position: 'Member' }));

const FINANCE_OFFICERS = [
  { full_name: 'Maria Faith D. Antigua', officer_position: 'Head' },
  { full_name: 'Rose Feth F. Catadman', officer_position: 'Assistant Head' },
  { full_name: 'Therese Jane H. Manatad', officer_position: 'Secretary' },
];

const FINANCE_MEMBERS = [
  'Lee Rayven L. Caballero',
].map((full_name) => ({ full_name, officer_position: 'Member' }));

const PUBLIC_RELATIONS_OFFICERS = [
  { full_name: 'Changjhune Li P. Jongko', officer_position: 'Head' },
  { full_name: 'Charlotte Johnah R. Montalban', officer_position: 'Assistant Head' },
  { full_name: 'Princess Annana I. Gasco', officer_position: 'Secretary' },
];

const PUBLIC_RELATIONS_MEMBERS = [
  'Trystan Zaire C. Tumulak',
  'Geoff Raymund V. Nacorda',
  'Kristina Alexis M. Sanay',
  'Kent Mark L. Fuentes',
].map((full_name) => ({ full_name, officer_position: 'Member' }));

const RESEARCH_AND_DEVELOPMENT_OFFICERS = [
  { full_name: 'Seanpaul Vincent Conde', officer_position: 'Head' },
  { full_name: 'Genril Theo J. Sorono', officer_position: 'Assistant Head' },
  { full_name: 'Gabriel T. Castaneda', officer_position: 'Secretary' },
];

const RESEARCH_AND_DEVELOPMENT_MEMBERS = [
  'Elisha Mae B. Jocdong',
  'Kian Dwin R. Aragon',
  'Karl Adrian R. Bensi',
  'Jobelon A. Mahinay',
  'Prince Daniel R. Orejela',
  'Mhar John Y. Gerarman',
  'Dashiell Reed M. Dinoy',
  'James Patrick D. Arcayan',
].map((full_name) => ({ full_name, officer_position: 'Member' }));

const TRAINING_AND_SEMINAR_OFFICERS = [
  { full_name: 'Adrian Seth M. Tabotabo', officer_position: 'Head' },
  { full_name: 'Luke Miguel M. Dongque', officer_position: 'Assistant Head' },
  { full_name: 'Chielsea S. Napoles', officer_position: 'Secretary' },
];

const TRAINING_AND_SEMINAR_MEMBERS = [
  'Carl Marvic D. Tampus',
  'EJ Kate C. Alcover',
].map((full_name) => ({ full_name, officer_position: 'Member' }));

const SPORTS_AND_CULTURAL_OFFICERS = [
  { full_name: 'RV Jachin P. Canoy', officer_position: 'Head' },
  { full_name: 'Zedric A. Camilotes', officer_position: 'Assistant Head' },
  { full_name: 'James Nino B. Mandawe', officer_position: 'Secretary' },
];

const SPORTS_AND_CULTURAL_MEMBERS = [
  'Jovan Roilan E. Pogoy',
  'John Norbert A. Tamares',
  'Edrianne H. Babatuan',
  'Christian Gene V. Patlunag',
  'Nathaniel Nash N. Villa',
  'David A. De Lira',
  'JB Anthony M. Bugsocan',
  'Vince Gabrielle E. Milos',
  'Rhey Albert L. Crispo',
  'Jemyca O. Ceniza',
  'Aalthea Erneish May Pahl',
  'Miguel Miles B. Caños',
].map((full_name) => ({ full_name, officer_position: 'Member' }));

const MEDIA_AND_DOCUMENTATION_OFFICERS = [
  { full_name: 'John Lourence S. Deo', officer_position: 'Head' },
  { full_name: 'Kalel Jaydon V. Palacio', officer_position: 'Assistant Head' },
  { full_name: 'Jasper D. Cagulada', officer_position: 'Secretary' },
];

const MEDIA_AND_DOCUMENTATION_MEMBERS = [
  'Josh Rainer G. Almonia',
  'Ralph Laurence B. Bañares',
  'Xian Ramesh T. Bohol',
  'Miguel Miles B. Caños',
  'John Erolf Cabulana',
  'Chalsea Mae B. Piloton',
].map((full_name) => ({ full_name, officer_position: 'Member' }));

const COMMITTEES = [
  { title: 'Committee on Internal Affairs', officers: INTERNAL_AFFAIRS_OFFICERS, members: INTERNAL_AFFAIRS_MEMBERS },
  { title: 'Committee on External Affairs', officers: EXTERNAL_AFFAIRS_OFFICERS, members: EXTERNAL_AFFAIRS_MEMBERS },
  { title: 'Committee on Finance', officers: FINANCE_OFFICERS, members: FINANCE_MEMBERS },
  { title: 'Committee on Public Relations', officers: PUBLIC_RELATIONS_OFFICERS, members: PUBLIC_RELATIONS_MEMBERS },
  { title: 'Research and Development Committee', officers: RESEARCH_AND_DEVELOPMENT_OFFICERS, members: RESEARCH_AND_DEVELOPMENT_MEMBERS },
  { title: 'Training and Seminar Committee', officers: TRAINING_AND_SEMINAR_OFFICERS, members: TRAINING_AND_SEMINAR_MEMBERS },
  { title: 'Sports and Cultural Committee', officers: SPORTS_AND_CULTURAL_OFFICERS, members: SPORTS_AND_CULTURAL_MEMBERS },
  { title: 'Media and Documentation Committee', officers: MEDIA_AND_DOCUMENTATION_OFFICERS, members: MEDIA_AND_DOCUMENTATION_MEMBERS },
];

function OfficerCard({ name, position, avatar }: { name: string; position: string; avatar?: string | null }) {
  return (
    <div className="card flex flex-col items-center px-4 py-5 text-center">
      <Avatar name={name} src={avatar} size={64} />
      <p className="mt-3 text-[13px] font-semibold text-ink">{name}</p>
      <p className="mt-0.5 text-[11px] text-muted">{position}</p>
    </div>
  );
}

export default async function About() {
  const all = (await getOfficers()) as any[];
  const dbOfficers = all.filter((o) => o.role !== 'faculty');

  const execCards = EXECUTIVE_COMMITTEE.map((entry, idx) => {
    const match = dbOfficers.find(
      (o) =>
        (o.officer_position || '').trim().toLowerCase() === entry.officer_position.toLowerCase() ||
        (o.full_name || '').toLowerCase().includes(entry.full_name.split(' ').slice(-1)[0].toLowerCase())
    );
    return {
      id: match?.id || `exec-${idx}`,
      full_name: entry.full_name,
      officer_position: entry.officer_position,
      avatar_url: match?.avatar_url || null,
    };
  });

  const extraOfficers = dbOfficers.filter(
    (o) => !execCards.some((e) => e.id === o.id)
  );
  const officers = [...execCards, ...extraOfficers];

  return (
    <>
      <PageBand title="About ICpEP.SE CIT-U" sub="Institute of Computer Engineers of the Philippines – Student Edition, Cebu Institute of Technology – University." />
      <Wrap className="py-8">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            [
              'Mission',
              'To serve and support Computer Engineering students of CIT-U by promoting academic excellence, enhancing technical knowledge, encouraging collaboration, and providing opportunities for leadership and professional growth.',
            ],
            [
              'Vision',
              'To cultivate a community of future computer engineers committed to technological innovation, ethical leadership, continuous learning, and excellence in the field of Computer Engineering.',
            ],
            [
              'Our History',
              'Established on May 13, 2020, the ICpEP.SE Region 7 CIT-U Chapter continues to serve and represent Computer Engineering students through academic activities, technical programs, organizational initiatives, and professional development. Its Constitution and Bylaws were most recently revised on August 23, 2025.',
            ],
          ].map(([t, description]) => (
            <div key={t} className="card p-5">
              {t === 'Mission' ? (
                <div className="mb-4 aspect-video w-full overflow-hidden rounded-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/mission.webp"
                    alt="ICpEP.SE CIT-U computer engineering workshop"
                    width={2048}
                    height={1152}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : t === 'Vision' ? (
                <div className="mb-4 aspect-video w-full overflow-hidden rounded-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/vision.webp"
                    alt="Computer engineering ultrasonic sensor project"
                    width={2048}
                    height={1152}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : t === 'Our History' ? (
                <div className="mb-4 aspect-video w-full overflow-hidden rounded-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/our-history.jpeg"
                    alt="ICpEP.SE CIT-U members"
                    width={1365}
                    height={768}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : null}
              <h2 className="mt-4 text-lg font-semibold">{t}</h2>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                {description}
              </p>
            </div>
          ))}
        </div>
        <h2 id="officers" className="mt-10 scroll-mt-24 text-2xl font-bold">Officers In Charge</h2>

        <h3 className="mb-4 mt-6 text-lg font-semibold text-ink">Executive Committee</h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {officers.map((o) => (
            <OfficerCard key={o.id} name={o.full_name} position={o.officer_position} avatar={o.avatar_url} />
          ))}
        </div>

        {COMMITTEES.map((committee) => (
          <section key={committee.title}>
            <h3 className="mb-4 mt-10 text-lg font-semibold text-ink">{committee.title}</h3>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {committee.officers.map((o) => (
                <OfficerCard key={o.full_name} name={o.full_name} position={o.officer_position} />
              ))}
            </div>
            <p className="mb-3 mt-6 text-xs font-semibold uppercase tracking-wide text-muted">Members</p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {committee.members.map((m) => (
                <OfficerCard key={m.full_name} name={m.full_name} position={m.officer_position} />
              ))}
            </div>
          </section>
        ))}
      </Wrap>
    </>
  );
}
