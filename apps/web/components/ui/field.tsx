/**
 * Lightweight field primitives for shadcn-style forms.
 *
 * Usage pattern (pair with react-hook-form):
 *   <FieldGroup>
 *     <Field>
 *       <FieldLabel htmlFor="email">Email</FieldLabel>
 *       <Input id="email" {...register('email')} />
 *       {errors.email && <FieldDescription className="text-destructive">{errors.email.message}</FieldDescription>}
 *     </Field>
 *   </FieldGroup>
 */
import * as React from 'react';
import { cn } from '@/lib/utils';

const FieldGroup = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('flex flex-col gap-4', className)} {...props} />
  ),
);
FieldGroup.displayName = 'FieldGroup';

const Field = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('flex flex-col gap-1.5', className)} {...props} />
  ),
);
Field.displayName = 'Field';

const FieldLabel = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn('text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70', className)}
    {...props}
  />
));
FieldLabel.displayName = 'FieldLabel';

const FieldDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn('text-sm text-muted-foreground', className)} {...props} />
));
FieldDescription.displayName = 'FieldDescription';

export { FieldGroup, Field, FieldLabel, FieldDescription };
