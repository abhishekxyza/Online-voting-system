export type VoterCategory =
  | 'domestic_resident'
  | 'service_voter'
  | 'nri'
  | 'domestic_migrant';

export type RolloutPhase = 1 | 2 | 3 | 4;

export type Candidate = {
  id: string;
  name: string;
  party: string;
  symbol: string;
  initials: string;
  manifesto: string;
  photoLabel: string;
  isNota?: boolean;
};

export type Constituency = {
  code: string;
  state: string;
  district: string;
  assembly: string;
  parliamentary: string;
};

export type Election = {
  id: string;
  title: string;
  level: 'Lok Sabha' | 'Vidhan Sabha' | 'Local Body';
  constituencyCode: string;
  constituencyLabel: string;
  startsAt: string;
  endsAt: string;
  candidates: Candidate[];
  description: string;
  rolloutPhase: RolloutPhase;
  eligibleCategories: VoterCategory[];
};

export const rolloutPhases = [
  {
    phase: 1 as const,
    title: 'Phase 1 — Sandbox & Public Hackathon',
    cohort: 'Ethical hackers, universities, technologists',
    status: 'In progress (demo)',
    summary: 'Public source review, red-team exercises, and controlled audit drills before live electoral use.',
  },
  {
    phase: 2 as const,
    title: 'Phase 2 — Service Voters & Armed Forces',
    cohort: 'Military, paramilitary, diplomats',
    status: 'Blueprint ready',
    summary: 'Replace slow postal workflows with supervised remote voting and assisted verification.',
  },
  {
    phase: 3 as const,
    title: 'Phase 3 — NRI Voters & Domestic Migrants',
    cohort: 'NRIs (Form 6A) and inter-state migrants',
    status: 'Blueprint ready',
    summary: 'Enable constituency-correct remote ballots with embassy/consulate and CSC-assisted kiosks.',
  },
  {
    phase: 4 as const,
    title: 'Phase 4 — Universal Opt-In Voting',
    cohort: 'All eligible citizens',
    status: 'Planned',
    summary: 'Nationwide optional remote voting alongside physical polling booths and EVM systems.',
  },
];

const hoursFromNow = (hours: number) => new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();

const nota: Candidate = {
  id: 'nota',
  name: 'None of the Above (NOTA)',
  party: 'Constitutional option',
  symbol: '⬜',
  initials: 'NA',
  manifesto: 'Reject all contesting candidates while exercising your right to vote.',
  photoLabel: 'NOTA',
  isNota: true,
};

function withNota(candidates: Candidate[]) {
  return [...candidates, nota];
}

export const demoConstituencies: Constituency[] = [
  { code: 'DL-NE-01', state: 'NCT of Delhi', district: 'North East Delhi', assembly: 'Seelampur', parliamentary: 'North East Delhi' },
  { code: 'KA-BLR-S', state: 'Karnataka', district: 'Bengaluru Urban', assembly: 'Jayanagar', parliamentary: 'Bangalore South' },
  { code: 'MH-MUM-N', state: 'Maharashtra', district: 'Mumbai Suburban', assembly: 'Andheri West', parliamentary: 'Mumbai North' },
];

export const demoElections: Election[] = [
  {
    id: 'ls-dl-ne-2026',
    title: 'General Election — Parliamentary Constituency',
    level: 'Lok Sabha',
    constituencyCode: 'DL-NE-01',
    constituencyLabel: 'North East Delhi, NCT of Delhi',
    startsAt: hoursFromNow(-3),
    endsAt: hoursFromNow(21),
    rolloutPhase: 4,
    eligibleCategories: ['domestic_resident', 'service_voter', 'nri', 'domestic_migrant'],
    description: 'Demo ballot for a parliamentary constituency. Only voters mapped to this constituency should access it.',
    candidates: withNota([
      { id: 'dl-a', name: 'Anita Deshmukh', party: 'Jan Pragati Party', symbol: '🌾', initials: 'AD', manifesto: 'Public transport, urban jobs, and transparent local spending.', photoLabel: 'Candidate photo placeholder' },
      { id: 'dl-b', name: 'Rafiq Ahmed', party: 'Lok Sevak Front', symbol: '🪔', initials: 'RA', manifesto: 'Healthcare access, flood resilience, and digital public services.', photoLabel: 'Candidate photo placeholder' },
      { id: 'dl-c', name: 'Meera Iyer', party: 'Independent', symbol: '⭐', initials: 'MI', manifesto: 'Community safety, education, and constituency grievance redressal.', photoLabel: 'Candidate photo placeholder' },
    ]),
  },
  {
    id: 'vs-ka-blr-2026',
    title: 'State Assembly Election',
    level: 'Vidhan Sabha',
    constituencyCode: 'KA-BLR-S',
    constituencyLabel: 'Jayanagar, Bangalore South, Karnataka',
    startsAt: hoursFromNow(-1),
    endsAt: hoursFromNow(30),
    rolloutPhase: 3,
    eligibleCategories: ['domestic_resident', 'service_voter', 'domestic_migrant'],
    description: 'Demo assembly ballot illustrating migrant and service-voter access to the correct home constituency.',
    candidates: withNota([
      { id: 'ka-a', name: 'Sahana Rao', party: 'Namma Vikas Dal', symbol: '🌳', initials: 'SR', manifesto: 'Water security, metro connectivity, and support for migrant workers.', photoLabel: 'Candidate photo placeholder' },
      { id: 'ka-b', name: 'Imran Khan', party: 'People’s Unity Forum', symbol: '📘', initials: 'IK', manifesto: 'Affordable housing, skilling, and neighborhood health clinics.', photoLabel: 'Candidate photo placeholder' },
    ]),
  },
  {
    id: 'svc-overseas-2026',
    title: 'Service & Overseas Voter Pilot Ballot',
    level: 'Lok Sabha',
    constituencyCode: 'MH-MUM-N',
    constituencyLabel: 'Mumbai North, Maharashtra',
    startsAt: hoursFromNow(-5),
    endsAt: hoursFromNow(12),
    rolloutPhase: 2,
    eligibleCategories: ['service_voter', 'nri'],
    description: 'Pilot cohort for armed forces, diplomats, and registered NRI voters mapped to their home constituency.',
    candidates: withNota([
      { id: 'mh-a', name: 'Kavita Nair', party: 'National Service Alliance', symbol: '🛡️', initials: 'KN', manifesto: 'Veteran welfare, coastal infrastructure, and secure public systems.', photoLabel: 'Candidate photo placeholder' },
      { id: 'mh-b', name: 'Arjun Kulkarni', party: 'Democratic Progress Party', symbol: '⚓', initials: 'AK', manifesto: 'Jobs, disaster preparedness, and accountable governance.', photoLabel: 'Candidate photo placeholder' },
    ]),
  },
];

export function getElectionStatus(election: Election, now = Date.now()) {
  if (now < new Date(election.startsAt).getTime()) return 'Upcoming';
  if (now >= new Date(election.endsAt).getTime()) return 'Closed';
  return 'Live';
}

export function formatLocalDate(isoDate: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(isoDate));
}

export function categoryLabel(category: VoterCategory) {
  switch (category) {
    case 'domestic_resident':
      return 'Domestic resident';
    case 'service_voter':
      return 'Service voter / Armed forces';
    case 'nri':
      return 'Non-Resident Indian (NRI/OCI)';
    case 'domestic_migrant':
      return 'Domestic migrant voter';
  }
}
