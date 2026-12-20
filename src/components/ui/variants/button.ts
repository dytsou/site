import { cva } from 'class-variance-authority';

// The class names below are the project's existing button styles (Button.css); the variants
// are shadcn's cva pattern, so Astro sections and React components share one definition.
export const buttonVariants = cva('btn-base', {
  variants: {
    variant: {
      default: 'btn-primary',
      secondary: 'btn-secondary',
      outline: 'btn-outline',
    },
    size: {
      sm: 'btn-sm',
      default: 'btn-md',
      lg: 'btn-lg',
    },
    withIcon: {
      true: 'btn-with-icon',
      false: '',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
    withIcon: false,
  },
});

export const iconButtonVariants = cva('icon-btn-base', {
  variants: {
    variant: {
      primary: 'icon-btn-primary',
      secondary: 'icon-btn-secondary',
      tertiary: 'icon-btn-tertiary',
      outline: 'icon-btn-outline',
      ghost: 'icon-btn-ghost',
    },
    size: {
      sm: 'icon-btn-sm',
      md: 'icon-btn-md',
      lg: 'icon-btn-lg',
    },
  },
  defaultVariants: {
    variant: 'primary',
    size: 'md',
  },
});
