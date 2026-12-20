import { Slot } from '@radix-ui/react-slot';
import type { VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';
import { buttonVariants } from './variants/button';
import './Button.css';

interface ButtonProps
  extends ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

/** shadcn Button: `asChild` renders the variant classes onto its child, e.g. a link. */
export function Button({
  className,
  variant,
  size,
  withIcon,
  asChild = false,
  ...props
}: Readonly<ButtonProps>) {
  const Component = asChild ? Slot : 'button';
  return (
    <Component
      data-slot="button"
      className={cn(buttonVariants({ variant, size, withIcon }), className)}
      {...props}
    />
  );
}
