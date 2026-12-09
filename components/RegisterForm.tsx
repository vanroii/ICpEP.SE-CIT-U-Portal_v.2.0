'use client';
import { useEffect, useRef, useState } from 'react';
import { GraduationCap, UserCheck } from 'lucide-react';
import { registerAction } from '@/lib/actions';
import { Field } from '@/components/ui';
import { H, InfoBox } from '@/components/AuthBits';
import { PasswordInput } from '@/components/PasswordInput';
import { cn } from '@/lib/utils';

export function RegisterForm({ error }: { error?: string }) {
  const [accountType, setAccountType] = useState<'student' | 'faculty'>('student');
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
          <input name="contact" placeholder="+63 9XX XXX XXXX" className="input" />
        </Field>
      </div>

      {accountType === 'student' ? (
        <>
          <H>Academic information</H>
          <div className="space-y-3.5">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Student number">
                <input name="student_number" required placeholder="12-3456-789" className="input" />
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
            placeholder="At least 8 characters"
          />
        </Field>
        <Field label="Confirm password">
          <PasswordInput
            name="confirm"
            required
            minLength={8}
            placeholder="Repeat password"
          />
        </Field>
        <label className="flex items-center gap-2.5 text-xs">
          <input type="checkbox" name="terms" required className="h-4 w-4 accent-brand" /> I
          agree to the portal terms and data privacy notice
        </label>
        <button
          type="submit"
          disabled={!canSubmit}
          className="btn-primary h-[46px] w-full text-[13px]"
        >
          Create Account
        </button>
      </div>
    </form>
  );
}
