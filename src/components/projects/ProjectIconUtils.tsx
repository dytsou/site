import type { Project } from '../../types/projects';
import './ProjectIconUtils.css';
import { defaultIconConfig, techIconConfigs } from './icons/tech';
import { titleIconConfigs } from './icons/title';
import type { IconComponent, IconConfig } from './icons/types';

// Title mappings first, so specific titles win over generic technologies.
const iconConfigs: IconConfig[] = [...titleIconConfigs, ...techIconConfigs];

function matchesConfig(
  config: IconConfig,
  title: string,
  tech: Set<string>
): boolean {
  const { title: titleMatchers = [], tech: techMatchers = [] } =
    config.matchers;
  const titleMatch = titleMatchers.some((matcher) => title.includes(matcher));
  const techMatch = techMatchers.some((matcher) => tech.has(matcher));
  return titleMatch || techMatch;
}

export function getProjectIconAndColors(project: Project): {
  Icon: IconComponent;
  bgClass: string;
  iconClass: string;
} {
  const tech = new Set(
    [...(project.technologies ?? []), ...(project.tags ?? [])].map((t) =>
      t.toLowerCase()
    )
  );
  const title = (project.title || '').toLowerCase();
  const config =
    iconConfigs.find((candidate) => matchesConfig(candidate, title, tech)) ??
    defaultIconConfig;

  return {
    Icon: config.Icon,
    bgClass: config.bgClass,
    iconClass: config.iconClass,
  };
}
