import {
  forwardRef,
  type InputHTMLAttributes,
  type TextareaHTMLAttributes,
  type SelectHTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helper?: string;
  error?: string;
  leftAddon?: ReactNode;
  rightAddon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, helper, error, leftAddon, rightAddon, id, ...props }, ref) => {
    const inputId = id ?? (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-[13px] font-medium text-primary leading-none"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftAddon && (
            <div className="pointer-events-none absolute left-3 flex items-center text-secondary">
              {leftAddon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full h-10 rounded-lg border bg-surface text-[13.5px] text-primary placeholder:text-secondary/70',
              'transition-colors duration-150 focus-ring',
              error
                ? 'border-status-error focus-visible:ring-status-error/30 focus-visible:border-status-error'
                : 'border-subtle hover:border-secondary/40',
              leftAddon ? 'pl-9' : 'px-3.5',
              rightAddon ? 'pr-9' : 'pr-3.5',
              'disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-muted/60',
              className
            )}
            {...props}
          />
          {rightAddon && (
            <div className="absolute right-3 flex items-center text-secondary">{rightAddon}</div>
          )}
        </div>
        {error ? (
          <p className="text-[12px] text-status-error leading-snug">{error}</p>
        ) : helper ? (
          <p className="text-[12px] text-secondary leading-snug">{helper}</p>
        ) : null}
      </div>
    );
  }
);
Input.displayName = 'Input';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helper?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, helper, error, id, ...props }, ref) => {
    const textareaId =
      id ?? (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-[13px] font-medium text-primary leading-none"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          className={cn(
            'w-full min-h-[84px] rounded-lg border bg-surface px-3.5 py-2.5 text-[13.5px] text-primary placeholder:text-secondary/70',
            'transition-colors duration-150 focus-ring resize-y',
            error
              ? 'border-status-error focus-visible:ring-status-error/30 focus-visible:border-status-error'
              : 'border-subtle hover:border-secondary/40',
            className
          )}
          {...props}
        />
        {error ? (
          <p className="text-[12px] text-status-error leading-snug">{error}</p>
        ) : helper ? (
          <p className="text-[12px] text-secondary leading-snug">{helper}</p>
        ) : null}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helper?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, helper, error, id, children, ...props }, ref) => {
    const selectId = id ?? (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-[13px] font-medium text-primary leading-none"
          >
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={cn(
            'w-full h-10 rounded-lg border bg-surface px-3 text-[13.5px] text-primary',
            'transition-colors duration-150 focus-ring cursor-pointer',
            error ? 'border-status-error' : 'border-subtle hover:border-secondary/40',
            className
          )}
          {...props}
        >
          {children}
        </select>
        {error ? (
          <p className="text-[12px] text-status-error leading-snug">{error}</p>
        ) : helper ? (
          <p className="text-[12px] text-secondary leading-snug">{helper}</p>
        ) : null}
      </div>
    );
  }
);
Select.displayName = 'Select';
