export interface ExperiencePost {
  heatmapKey: string;
  title: string;
  subtitle?: string;
  url: string;
  orgUrl?: string;
  date: string;
}

export interface ExperienceEntry {
  heatmapKey: string;
  type: string;
  title?: string;
  organization?: string;
  orgUrl?: string;
  period?: string;
  location?: string;
  description?: string[];
  posts?: ExperiencePost[];
  icon: 'briefcase' | 'graduation-cap' | 'users' | 'presentation';
  color: string;
}

export interface EducationEntry {
  degree: string;
  institution: string;
  period: string;
  location: string;
  highlights: string[];
}
