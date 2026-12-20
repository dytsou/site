import type { VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';
import { badgeVariants } from './variants/badge';
import './Button.css';

interface BadgeProps
  extends ComponentProps<'span'>, VariantProps<typeof badgeVariants> {}

/** shadcn Badge styled as the project's technology tag. */
export function Badge({ className, variant, ...props }: Readonly<BadgeProps>) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}
