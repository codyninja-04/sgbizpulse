'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });

    if (error) {
      setError(error.message);
      setSubmitting(false);
      return;
    }
    setSent(true);
    setSubmitting(false);
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <Link href="/" className="mb-8 font-mono text-lg font-bold tracking-tight">
        SGBizPulse
      </Link>

      {sent ? (
        <div className="rounded-2xl border border-edge bg-surface p-6">
          <h1 className="text-xl font-semibold">Check your email</h1>
          <p className="mt-2 text-sm text-slate-400">
            We sent a magic link to <strong className="text-slate-200">{email}</strong>. Tap it on
            this device to sign in, you can close this tab.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-edge bg-surface p-6">
          <h1 className="text-xl font-semibold">Sign in</h1>
          <p className="mt-1 text-sm text-slate-400">
            We will email you a magic link, no password to remember.
          </p>

          <label htmlFor="email" className="mb-1.5 mt-5 block text-sm font-medium text-slate-300">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="w-full rounded-xl border border-edge bg-ink px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-opportunity"
          />

          {error && <p className="mt-3 text-sm text-signal-high">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 w-full rounded-full bg-opportunity px-4 py-3 text-sm font-medium text-ink hover:bg-cyan-300 disabled:opacity-60"
          >
            {submitting ? 'Sending...' : 'Send magic link'}
          </button>

          <p className="mt-4 text-center text-sm text-slate-500">
            New here?{' '}
            <Link href="/signup" className="text-slate-300 underline-offset-2 hover:underline">
              Create an account
            </Link>
          </p>
        </form>
      )}
    </main>
  );
}
