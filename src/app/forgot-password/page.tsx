'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // Clear errors when typing
  useEffect(() => {
    if (error) setError(null);
  }, [email]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address.');
      return;
    }

    setLoading(true);
    setError(null);

    // Simulate sending password reset email
    setTimeout(() => {
      setSuccess(true);
      setLoading(false);
      
      // Redirect back to sign-in page after a small delay
      setTimeout(() => {
        router.push('/login');
      }, 2500);
    }, 1500);
  };

  return (
    <div className="abstract-bg flex items-center justify-center min-h-screen p-4 md:p-12 relative z-0">
      <main className="w-full max-w-md">
        <div className="glass-card rounded-xl p-8 md:p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-surface-tint/40 to-transparent"></div>

          <div className="flex flex-col items-center mb-8">
            <div className="mb-4 w-16 h-16 bg-surface-tint/10 rounded-full flex items-center justify-center">
              <span className="material-symbols-outlined text-surface-tint text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>lock_reset</span>
            </div>
            <h1 className="text-[32px] font-bold text-primary tracking-tight">Reset Password</h1>
            <p className="text-body-md text-on-surface-variant mt-2 text-center">Enter your email and we&apos;ll send you a reset link.</p>
          </div>

          {/* Error and Success alerts */}
          {error && (
            <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-body-md flex items-center gap-2.5 animate-fade-in">
              <span className="material-symbols-outlined text-sm">error</span>
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-body-md flex items-center gap-2.5 animate-fade-in">
              <span className="material-symbols-outlined text-sm">mark_email_read</span>
              <span>Reset link sent! Please check your email inbox.</span>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-label-sm font-medium text-on-surface-variant block ml-1 uppercase" htmlFor="email">Email Address</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">mail</span>
                <input 
                  className="w-full bg-surface-container-lowest border border-white/10 rounded-lg py-4 pl-12 pr-4 text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-2 focus:ring-surface-tint focus:border-transparent transition-all duration-200 text-body-md" 
                  id="email" 
                  placeholder="name@company.com" 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <button 
              className="glow-button w-full bg-gradient-to-r from-surface-tint to-on-primary-container text-on-primary font-medium text-body-lg py-4 rounded-lg flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all duration-150 disabled:opacity-50" 
              type="submit"
              disabled={loading || success}
            >
              {loading ? (
                <span>Sending link...</span>
              ) : (
                <>
                  <span>Send Reset Link</span>
                  <span className="material-symbols-outlined">send</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-white/5 text-center">
            <Link className="text-surface-tint text-body-md font-medium hover:underline flex items-center justify-center gap-1" href="/login">
              <span className="material-symbols-outlined text-sm">arrow_back</span>
              Back to Sign In
            </Link>
          </div>
        </div>
      </main>

      <div className="fixed inset-0 -z-10 pointer-events-none">
        <img alt="Futuristic data background" className="w-full h-full object-cover opacity-20 mix-blend-screen" src="https://lh3.googleusercontent.com/aida-public/AB6AXuB55xWumMAePwVvzif3ToNxBZxHhonIwNsHmGzogiknDi8EsVDymQCxgOmgGSOxkLuNDAGKiQJZ2yeGQriUVLGV_J17SjQnbbsTf3QVoVyPG20D_aPTfstkuomP5OdygBvE6B3emIwSDohGz8tmeKB5uhyFd6bodJAnVwM7FKZLvB0_cL5Ps4z0eWNu9lnNuO0_ytX0sZltNuP_EJl_8e3cxxKR_Apia3ff4dkfSH6zTvKsR79Np609oqxO8RB0UjN7Q-4IfaX9Vro" />
      </div>
    </div>
  );
}
