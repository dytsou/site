import {
  Boxes,
  Bot,
  Cpu,
  Database,
  Globe,
  Layers,
  Rocket,
  Terminal,
} from 'lucide-react';
import type { IconConfig } from './types';

// Technology and mixed mappings, checked after the title mappings.
export const techIconConfigs: IconConfig[] = [
  {
    Icon: Terminal,
    bgClass: 'project-icon-bg-backend',
    iconClass: 'project-icon-backend',
    matchers: { tech: ['go'], title: ['backend'] },
  },
  {
    Icon: Boxes,
    bgClass: 'project-icon-bg-docker',
    iconClass: 'project-icon-docker',
    matchers: { tech: ['docker'] },
  },
  {
    Icon: Database,
    bgClass: 'project-icon-bg-database',
    iconClass: 'project-icon-database',
    matchers: { tech: ['postgresql', 'database'] },
  },
  {
    Icon: Layers,
    bgClass: 'project-icon-bg-graphql',
    iconClass: 'project-icon-graphql',
    matchers: { tech: ['graphql'] },
  },
  {
    Icon: Rocket,
    bgClass: 'project-icon-bg-flutter',
    iconClass: 'project-icon-flutter',
    matchers: { tech: ['flutter', 'dart'] },
  },
  {
    Icon: Cpu,
    bgClass: 'project-icon-bg-game',
    iconClass: 'project-icon-game',
    matchers: { tech: ['c++', 'c'], title: ['game'] },
  },
  {
    Icon: Bot,
    bgClass: 'project-icon-bg-ai',
    iconClass: 'project-icon-ai',
    matchers: { tech: ['ai', 'llm'], title: ['ai'] },
  },
];

export const defaultIconConfig: IconConfig = {
  Icon: Globe,
  bgClass: 'project-icon-bg-default',
  iconClass: 'project-icon-default',
  matchers: {},
};
