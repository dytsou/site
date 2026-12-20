import type { ComponentType } from 'react';

export type IconComponent = ComponentType<{ className?: string }>;

export interface IconConfig {
  Icon: IconComponent;
  bgClass: string;
  iconClass: string;
  matchers: {
    title?: string[];
    tech?: string[];
  };
}
