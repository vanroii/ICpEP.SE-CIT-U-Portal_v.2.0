'use client';
import { useEffect, useRef, useState } from 'react';
import { GraduationCap, UserCheck } from 'lucide-react';
import { registerAction } from '@/lib/actions';
import { Field } from '@/components/ui';
import { H, InfoBox } from '@/components/AuthBits';
import { PasswordInput } from '@/components/PasswordInput';
import { cn } from '@/lib/utils';

function formatContactNumber(raw: string): string {
  const trimmed = raw.trimStart();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return hasPlus ? '+' : '';

  if (hasPlus) {
    if (digits === '6') return '+6';
    if (digits.startsWith('63')) {
      const rest = digits.slice(2, 12);
      const parts = ['+63'];
      if (rest.length > 0) parts.push(rest.slice(0, 3));
      if (rest.length > 3) parts.push(rest.slice(3, 6));
      if (rest.length > 6) parts.push(rest.slice(6, 10));
      return parts.join(' ');
    }
    return `+${digits.slice(0, 12)}`;
  }

  if (digits.startsWith('63') && digits.length >= 3) {
    const rest = digits.slice(2, 12);
    const parts = ['+63', rest.slice(0, 3)];
    if (rest.length > 3) parts.push(rest.slice(3, 6));
    if (rest.length > 6) parts.push(rest.slice(6, 10));
    return parts.join(' ');
  }

  if (digits.startsWith('0')) {
    const d = digits.slice(0, 11);
    const parts = [d.slice(0, 4)];
    if (d.length > 4) parts.push(d.slice(4, 7));
    if (d.length > 7) parts.push(d.slice(7, 11));
    return parts.join(' ');
  }

  const d = digits.slice(0, 10);
  const parts = [d.slice(0, 3)];
  if (d.length > 3) parts.push(d.slice(3, 6));
  if (d.length > 6) parts.push(d.slice(6, 10));
  return parts.join(' ');
}

function formatStudentNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 9);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 2)}-${digits.slice(2)}`;
  return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6)}`;
}

export function RegisterForm({ error }: { error?: string }) {
  const [accountType, setAccountType] = useState<'student' | 'faculty'>('student');
  const [contact, setContact] = useState('');
  const [studentNumber, setStudentNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [canSubmit, setCanSubmit] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const updateValidity = () => {
    setCanSubmit(Boolean(formRef.current?.checkValidity()));
  };

  useEffect(() => {
    updateValidity();
  }, [accountType]);

  return (
    <form
      ref={formRef}
      action={registerAction}
      onInput={updateValidity}
      onChange={updateValidity}
    >
      <input type="hidden" name="account_type" value={accountType} />
      <input type="hidden" name="program" value="Computer Engineering" />
      {error && (
        <div className="mb-3">
          <InfoBox error>{error}</InfoBox>
        </div>
      )}

      <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl border border-line bg-surface2 p-1">
        <button
          type="button"
          onClick={() => setAccountType('student')}
          className={cn(
            'flex items-center justify-center gap-2 rounded-lg py-2 text-[13px] font-semibold transition',
            accountType === 'student'
              ? 'bg-surface text-ink shadow-sm'
              : 'text-muted hover:text-ink'
          )}
        >
          <GraduationCap size={16} />
          Student
        </button>
        <button
          type="button"
          onClick={() => setAccountType('faculty')}
          className={cn(
            'flex items-center justify-center gap-2 rounded-lg py-2 text-[13px] font-semibold transition',
            accountType === 'faculty'
              ? 'bg-surface text-ink shadow-sm'
              : 'text-muted hover:text-ink'
          )}
        >
          <UserCheck size={16} />
          Faculty
        </button>
      </div>

      <H>Personal information</H>
      <div className="space-y-3.5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="First name">
            <input name="first_name" required placeholder="Enter first name" className="input" />
          </Field>
          <Field label="Last name">
            <input name="last_name" required placeholder="Enter last name" className="input" />
          </Field>
        </div>
        <Field label="Email">
          <input name="email" type="email" required placeholder="name@cit.edu" className="input" />
        </Field>
        <Field label="Contact number">
          <input
            name="contact"
            value={contact}
            onChange={(e) => setContact(formatContactNumber(e.target.value))}
            placeholder="+63 9XX XXX XXXX"
            className="input"
          />
        </Field>
      </div>

      {accountType === 'student' ? (
        <>
          <H>Academic information</H>
          <div className="space-y-3.5">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Student number">
                <input
                  name="student_number"
                  required
                  value={studentNumber}
                  onChange={(e) => setStudentNumber(formatStudentNumber(e.target.value))}
                  placeholder="12-3456-789"
                  className="input"
                />
              </Field>
              <Field label="Year level">
                <select name="year_level" required defaultValue="" className="input">
                  <option value="" disabled>
                    Select
                  </option>
                  <option>1st year</option>
                  <option>2nd year</option>
                  <option>3rd year</option>
                  <option>4th year</option>
                  <option>5th year</option>
                </select>
              </Field>
            </div>
          </div>

          <H>ICpEP membership</H>
          <div className="flex items-center gap-6 text-[13px]">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="membership"
                value="member"
                defaultChecked
                className="h-4 w-4 accent-brand"
              />
              Member
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="membership"
                value="non_member"
                className="h-4 w-4 accent-brand"
              />
              Non-Member
            </label>
          </div>
        </>
      ) : (
        <>
          <H>Faculty information</H>
          <div className="space-y-3.5">
            <Field label="Faculty / Employee ID">
              <input
                name="student_number"
                placeholder="e.g. 1234"
                className="input"
              />
            </Field>
          </div>
        </>
      )}

      <H>Account security</H>
      <div className="space-y-3.5">
        <Field label="Password">
          <PasswordInput
            name="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
          />
          {password.length > 0 && password.length < 8 && (
            <p className="mt-1.5 text-xs text-amber-500">
              Password must be at least 8 characters ({password.length}/8).
            </p>
          )}
        </Field>
        <Field label="Confirm password">
          <PasswordInput
            name="confirm"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat password"
          />
          {confirmPassword.length > 0 && confirmPassword !== password && (
            <p className="mt-1.5 text-xs text-amber-500">
              Passwords do not match.
            </p>
          )}
        </Field>
        <label className="flex items-center gap-2.5 text-xs">
          <input type="checkbox" name="terms" required className="h-4 w-4 accent-brand" /> I
          agree to the portal terms and data privacy notice
        </label>
        <button
          type="submit"
          className="btn-primary h-[46px] w-full text-[13px]"
        >
          Create Account
        </button>
      </div>
    </form>
  );
}
