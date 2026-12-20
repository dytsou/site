import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';
import './Button.css';

const cardVariants = cva('card-base', {
  variants: {
    hover: {
      true: 'card-hover',
      false: '',
    },
    padding: {
      sm: 'card-padding-sm',
      md: 'card-padding-md',
      lg: 'card-padding-lg',
    },
  },
  defaultVariants: {
    hover: false,
    padding: 'md',
  },
});

interface CardProps
  extends ComponentProps<'div'>, VariantProps<typeof cardVariants> {}

/** shadcn Card with the project's surface, border, and padding scale. */
export function Card({
  className,
  hover,
  padding,
  ...props
}: Readonly<CardProps>) {
  return (
    <div
      data-slot="card"
      className={cn(cardVariants({ hover, padding }), className)}
      {...props}
    />
  );
}
