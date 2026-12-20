import { cva } from 'class-variance-authority';

export const badgeVariants = cva('tech-tag', {
  variants: {
    variant: {
      default: '',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});
