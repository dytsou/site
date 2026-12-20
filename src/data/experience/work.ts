import type { ExperienceEntry } from './types';

export const workExperiences: ExperienceEntry[] = [
  {
    type: 'work',
    title: 'Software Engineer Intern',
    organization: 'LINE Taiwan Limited',
    heatmapKey: 'line',
    orgUrl: 'https://www.line.me/',
    period: 'Mar. 2026 – Present',
    location: 'Taipei, Taiwan',
    description: [
      'Protected LINE Login authorization codes from premature consumption by adding merchant-configurable callback exclusions to product metadata crawling.',
      'Automated LINE Giftshop banner cropping using image analysis, Redis caching, and object storage, with fallbacks to original images when processing fails.',
      "Migrated Commerce Tab's Beta CI from Jenkins to GitHub Actions, with reusable workflows for Java 21 builds, automated tests, static analysis, and container images.",
      'Added Brave distributed tracing to Native and Flex content providers, preserving parent trace context and recording module-level latency and asynchronous failures.',
      'Contributed to Commerce Tab personalization, implementing 2 REST APIs and birthday and voting digest cards with asynchronous aggregation, batch reads, and graceful fallbacks.',
      'Selected as a LINE Graduation Sharing Session panel speaker, sharing software engineering challenges with 120+ aspiring developers.',
    ],
    posts: [
      {
        title: 'Graduation Sharing Session at LINE Taiwan Limited | LinkedIn',
        subtitle: 'Sharing my journey at the LINE Graduation Sharing Session.',
        url: 'https://tsou.me/LINE-graduation-post',
        heatmapKey: 'line.graduation',
        orgUrl: 'https://www.line.me',
        date: 'Jun 2026',
      },
      {
        title: 'From Audience to Stage | LinkedIn',
        subtitle:
          'From sitting in the audience two years ago to stepping onto the stage today.',
        url: 'https://tsou.me/LINE-company-visitation-speaker-post',
        heatmapKey: 'line.speaker',
        orgUrl: 'https://www.line.me',
        date: 'Jul 2026',
      },
    ],
    icon: 'briefcase',
    color: 'green',
  },
];
