import type { ExperienceEntry } from './types';

export const leadershipExperiences: ExperienceEntry[] = [
  {
    type: 'leadership',
    title: 'Vice President',
    organization: 'NYCU Software Development Club',
    heatmapKey: 'sdc',
    orgUrl: 'https://www.sdc.nycu.club',
    period: 'Oct. 2023 – Jul. 2026',
    location: 'Hsinchu, Taiwan',
    description: [
      'Helped lead 18 programmes for 163 members across 42 departments.',
      "Overseeing operations for the club's SDC Core System backend (programme/event management, member tracking, team matching, forms).",
      'Organising technical workshops and mentoring student developers.',
    ],
    posts: [
      {
        title: 'From Behind-the-Scenes to Driving the Community | LinkedIn',
        subtitle:
          'Reflecting on my journey as a member of the Administration Committee of NYCU Software Development Club',
        url: 'https://tsou.me/SDC-post',
        heatmapKey: 'sdc.post',
        orgUrl: 'https://www.sdc.nycu.club',
        date: 'Aug 2025',
      },
    ],
    icon: 'users',
    color: 'blue',
  },
  {
    type: 'leadership',
    title: 'Agenda Committee',
    organization: "SITCON, Students' Information Technology Conference",
    heatmapKey: 'sitcon',
    orgUrl: 'https://sitcon.org/2025',
    period: 'Oct. 2024 – Mar. 2025',
    location: 'Taiwan',
    description: [
      'Curated and coordinated 28 conference sessions (2,180+ rehearsal minutes) for 1,400+ participants.',
      'Reviewed speaker proposals and worked with speakers through rehearsal and delivery.',
    ],
    posts: [
      {
        title: 'A Journey from Participation to Creation | LinkedIn',
        subtitle:
          'My experience curating conference sessions as an Agenda Committee member',
        url: 'https://tsou.me/SITCON-post',
        heatmapKey: 'sitcon.post',
        orgUrl: 'https://sitcon.org/2025',
        date: 'May 2025',
      },
    ],
    icon: 'users',
    color: 'cyan',
  },
];
