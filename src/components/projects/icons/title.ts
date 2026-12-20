import {
  ArrowRightLeft,
  BarChart3,
  Bell,
  CalendarDays,
  Calendar,
  CircleDot,
  Clock,
  Disc,
  FileText,
  HardDrive,
  Link2,
  LayoutDashboard,
  Users,
} from 'lucide-react';
import type { IconConfig } from './types';

// Title-based mappings: checked first for specificity.
export const titleIconConfigs: IconConfig[] = [
  {
    Icon: Clock,
    bgClass: 'project-icon-bg-koreji',
    iconClass: 'project-icon-koreji',
    matchers: { title: ['koreji'] },
  },
  {
    Icon: LayoutDashboard,
    bgClass: 'project-icon-bg-core-system',
    iconClass: 'project-icon-core-system',
    matchers: { title: ['core system'] },
  },
  {
    Icon: CalendarDays,
    bgClass: 'project-icon-bg-calendar',
    iconClass: 'project-icon-calendar',
    matchers: { title: ['caiender', 'caiendar'] },
  },
  {
    Icon: Calendar,
    bgClass: 'project-icon-bg-cal',
    iconClass: 'project-icon-cal',
    matchers: { title: ['proximeeting', 'nextmeeting', 'meeting'] },
  },
  {
    Icon: HardDrive,
    bgClass: 'project-icon-bg-flutter',
    iconClass: 'project-icon-flutter',
    matchers: { title: ['vaehor'] },
  },
  {
    Icon: CalendarDays,
    bgClass: 'project-icon-bg-calendar',
    iconClass: 'project-icon-calendar',
    matchers: { title: ['when2meet'] },
  },
  {
    Icon: Calendar,
    bgClass: 'project-icon-bg-cal',
    iconClass: 'project-icon-cal',
    matchers: { title: ['cal'] },
  },
  {
    Icon: Bell,
    bgClass: 'project-icon-bg-ballquest',
    iconClass: 'project-icon-ballquest',
    matchers: { title: ['notify', 'claude code'] },
  },
  {
    Icon: Link2,
    bgClass: 'project-icon-bg-shorten-url',
    iconClass: 'project-icon-shorten-url',
    matchers: { title: ['shorten url', 'shorten-url'] },
  },
  {
    Icon: FileText,
    bgClass: 'project-icon-bg-resume',
    iconClass: 'project-icon-resume',
    matchers: { title: ['resume'] },
  },
  {
    Icon: BarChart3,
    bgClass: 'project-icon-bg-github-stats',
    iconClass: 'project-icon-github-stats',
    matchers: { title: ['github readme stats', 'github-readme-stats'] },
  },
  {
    Icon: ArrowRightLeft,
    bgClass: 'project-icon-bg-rsync',
    iconClass: 'project-icon-rsync',
    matchers: { title: ['rsync', 'raycast'] },
  },
  {
    Icon: Users,
    bgClass: 'project-icon-bg-scheduler',
    iconClass: 'project-icon-scheduler',
    matchers: { title: ['scheduler', 'intern corner'] },
  },
  {
    Icon: CircleDot,
    bgClass: 'project-icon-bg-ballquest',
    iconClass: 'project-icon-ballquest',
    matchers: { title: ['ballquest'] },
  },
  {
    Icon: Disc,
    bgClass: 'project-icon-bg-reversi',
    iconClass: 'project-icon-reversi',
    matchers: { title: ['reversi'] },
  },
];
