'use client';

import { useState, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

/** Password input with a built-in visibility toggle button when filled. */
export function PasswordInput({ className, onChange, value, defaultValue, ...props }: PasswordInputProps) {
  const [show, setShow] = useState(false);
  const [hasValue, setHasValue] = useState(() => String(value ?? defaultValue ?? '').length > 0);
  const isFilled = value !== undefined ? String(value).length > 0 : hasValue;

  return (
    <div className="relative">
      <input
        {...props}
        value={value}
        defaultValue={defaultValue}
        type={show ? 'text' : 'password'}
        onChange={(e) => {
          const nextFilled = e.target.value.length > 0;
          setHasValue(nextFilled);
          if (!nextFilled) setShow(false);
          onChange?.(e);
        }}
        className={cn('input', isFilled && 'pr-10', className)}
      />
      {isFilled && (
        <button
          type="button"
          onClick={() => setShow((prev) => !prev)}
          aria-label={show ? 'Hide password' : 'Show password'}
          aria-pressed={show}
          title={show ? 'Hide password' : 'Show password'}
          className="absolute inset-y-0 right-0 flex items-center px-3 text-muted transition-colors hover:text-ink focus:outline-none"
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      )}
    </div>
  );
}
