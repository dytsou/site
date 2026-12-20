import type { Project } from '../../types/projects';

export const PROJECTS_CONTENTS: Project[] = [
  {
    id: 'dytsou/sodets',
    title: 'SODETS',
    description:
      'Synthesises observability traces into executable error reproductions with LLMs (course project; QA).',
    technologies: ['Go', 'JavaScript', 'Python', 'Shell'],
    tags: ['observability', 'llm', 'qa', 'testing'],
    github_url: 'https://github.com/dytsou/sodets',
    featured: false,
  },
  {
    id: 'NYCU-SDC/core-system-backend',
    title: 'SDC Core System',
    description:
      'Club operations backend (REST APIs, auth, Docker CI/CD, PostgreSQL); top contributor with 752 commits on the public backend.',
    technologies: ['Go', 'Shell', 'Makefile', 'Dockerfile'],
    tags: ['erp', 'golang-system', 'rest-api', 'docker', 'postgresql'],
    github_url: 'https://github.com/NYCU-SDC/core-system-backend',
    featured: true,
  },
  {
    id: 'kore-ji/koreji-frontend',
    title: 'Koreji',
    description:
      "Koreji helps you efficiently collect and accumulate spare time. Easily transform time spent commuting, waiting, or in between tasks into tangible steps forward—whether that's work, learning, or personal projects.",
    technologies: ['TypeScript', 'JavaScript'],
    tags: ['time-management', 'productivity', 'mobile-app'],
    github_url: 'https://github.com/kore-ji/koreji-frontend',
    featured: true,
  },
  {
    id: 'dytsou/ProxiMeeting',
    title: 'ProxiMeeting',
    description:
      'A macOS menu bar app that shows your next meeting at a glance.',
    technologies: ['Swift', 'Shell', 'Makefile'],
    tags: [
      'calendar',
      'google-meet',
      'mac',
      'macos',
      'meeting',
      'menu-bar-app',
      'microsoft-teams',
      'webex',
      'whereby',
      'zoom',
    ],
    github_url: 'https://github.com/dytsou/ProxiMeeting',
    featured: true,
  },
  {
    id: 'dytsou/when2meet-to-gcal',
    title: 'when2meet-to-gcal',
    description:
      'Chrome extension on when2meet: To see the best continuous full-attendance windows and open a prefilled Google Calendar event.',
    technologies: ['JavaScript'],
    tags: [],
    github_url: 'https://github.com/dytsou/when2meet-to-gcal',
    featured: true,
  },
  {
    id: 'dytsou/vaehor',
    title: 'Vaehor',
    description:
      'Self-hosted Google Drive explorer & media streaming platform with video player, 2FA, multi-language support, and modern UI. Built with vinext & TypeScript.',
    technologies: ['TypeScript', 'CSS', 'JavaScript', 'Shell'],
    tags: ['google-drive', 'media-streaming', 'nextjs', 'self-hosted'],
    github_url: 'https://github.com/dytsou/vaehor',
    featured: true,
  },
  {
    id: 'dytsou/wordcloud',
    title: 'Wordcloud',
    description:
      'wordcloud.download, a local-first word-cloud generator for individual creators',
    technologies: ['TypeScript', 'CSS', 'JavaScript', 'HTML'],
    tags: [],
    github_url: 'https://github.com/dytsou/wordcloud',
    featured: true,
  },
  {
    id: 'dytsou/immerslides',
    title: 'Immerslides',
    description:
      'React presentations with immersive code and flow walkthroughs using AI agents',
    technologies: ['TypeScript', 'CSS', 'JavaScript', 'HTML'],
    tags: ['immersive', 'npm-package', 'react', 'slides'],
    github_url: 'https://github.com/dytsou/immerslides',
    featured: true,
  },
  {
    id: 'dytsou/pattern',
    title: 'Pattern',
    description:
      'Personal Access Token (PAT) auth for Cloudflare Workers: path × method allowlists, hierarchical issuance, and exact jti revocation.',
    technologies: ['TypeScript', 'JavaScript'],
    tags: [
      'agent-skills',
      'authorization',
      'cloudflare-workers',
      'delegation',
      'hono',
      'pat',
      'personal-access-token',
    ],
    github_url: 'https://github.com/dytsou/pattern',
    featured: true,
  },
  {
    id: 'dytsou/fastAPI-docs-pages',
    title: 'FastAPI Docs Pages',
    description:
      'Publish static OpenAPI Swagger / Redocly UI to GitHub Pages (main + PR previews)',
    technologies: ['Shell'],
    tags: [
      'cicd',
      'fastapi',
      'github-actions',
      'github-pages',
      'redocly',
      'swagger-api',
    ],
    github_url: 'https://github.com/dytsou/fastAPI-docs-pages',
    featured: true,
  },
  {
    id: 'MCHackathon2025/CAIender-frontend',
    title: 'CAIender',
    description:
      'The project, called CAIendar, is designed as an AI Calendar × Life Designer to enhance workplace experience by providing personalized scheduling and activity recommendations',
    technologies: ['JavaScript', 'CSS', 'HTML'],
    tags: ['ai', 'helper', 'hackathon'],
    github_url: 'https://github.com/MCHackathon2025/CAIender-frontend',
    featured: false,
  },
  {
    id: 'dytsou/github-readme-stats',
    title: 'GitHub README Stats',
    description:
      'Dynamically generated stats for GitHub READMEs with Cloudflare worker',
    technologies: ['JavaScript', 'TypeScript', 'Shell'],
    tags: [
      'cloudflare-workers',
      'github-readme-stats',
      'profile',
      'readme',
      'readme-profile-badge',
    ],
    github_url: 'https://github.com/dytsou/github-readme-stats',
    featured: false,
  },
  {
    id: 'dytsou/shorten-url',
    title: 'Shorten URL',
    description: 'A modern, fast URL shortener built with Cloudflare Workers',
    technologies: ['TypeScript', 'HTML'],
    tags: ['cloudflare-workers', 'shorten-urls'],
    github_url: 'https://github.com/dytsou/shorten-url',
    featured: false,
  },
  {
    id: 'dytsou/raycast-rsync-extension',
    title: 'Raycast Rsync Extension',
    description:
      'Transfer files between local and remote servers using rsync with SSH config integration',
    technologies: ['TypeScript', 'JavaScript'],
    tags: ['raycast-extension', 'rsync', 'transfer-files'],
    github_url: 'https://github.com/dytsou/raycast-rsync-extension',
    featured: false,
  },
  {
    id: 'dytsou/resume',
    title: 'Resume Builder',
    description:
      'A specialized web application that converts LaTeX resume documents to clean, professional HTML and deploys them to Cloudflare Pages.',
    technologies: ['JavaScript', 'TeX', 'CSS', 'HTML'],
    tags: ['html-converter', 'mathjax', 'node-js', 'resume-builder'],
    github_url: 'https://github.com/dytsou/resume',
    featured: false,
  },
  {
    id: 'dytsou/intern-corner-scheduler',
    title: 'Intern Corner Scheduler',
    description:
      'A web interface using OR-Tools CP-SAT to generate round-table seating across rounds with fixed hosts, balanced tables, and pair-wise constraints.',
    technologies: ['JavaScript', 'Python', 'CSS', 'Makefile'],
    tags: ['round-table', 'scheduler'],
    github_url: 'https://github.com/dytsou/intern-corner-scheduler',
    featured: false,
  },
] as Project[];
