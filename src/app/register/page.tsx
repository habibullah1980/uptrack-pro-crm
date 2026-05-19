'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getLocalMembers, saveLocalMembers, saveLocalProfile, type Member } from '@/lib/localStorageDb';
import { createClient } from '@/lib/supabase/client';

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Clear errors when typing
  useEffect(() => {
    if (error) setError(null);
  }, [fullName, email, password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    setError(null);

    // Check if Supabase is configured
    const hasSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL && 
                        process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://placeholder.supabase.co' && 
                        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && 
                        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== 'placeholder_anon_key';

    if (hasSupabase) {
      try {
        const supabase = createClient();
        const { data, error: sbError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            }
          }
        });

        if (sbError) {
          setError(sbError.message);
          setLoading(false);
          return;
        }

        // Successfully registered via Supabase
        setSuccess(true);
        setTimeout(() => {
          router.push('/login');
        }, 1500);
        return;
      } catch (e: any) {
        console.error('Supabase sign-up error, falling back to local storage:', e);
      }
    }

    // Local Storage Mock Registration Fallback
    setTimeout(() => {
      if (password.length < 4) {
        setError('Password must be at least 4 characters long.');
        setLoading(false);
        return;
      }

      // Check if email already registered
      const members = getLocalMembers();
      const exists = members.some(m => m.email.toLowerCase() === email.toLowerCase());

      if (exists) {
        setError('An account with this email address already exists.');
        setLoading(false);
        return;
      }

      // Create initial letters for avatar
      const initials = fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

      // Create new sales member
      const newMember: Member = {
        id: 'member-' + Math.random().toString(36).substr(2, 9),
        name: fullName,
        email: email,
        role: 'Sales Member',
        avatar: initials || 'U',
        status: 'Active',
        achieved: 0,
        target: 100000,
        permissions: { 
          export: false, 
          editSales: true, 
          viewAll: false,
          addMember: false,
          addSales: true 
        }
      };

      // Add to local members ledger
      saveLocalMembers([...members, newMember]);

      // Set active user profile settings
      saveLocalProfile({
        name: fullName,
        email: email,
        role: 'Sales Member',
        phone: '+1 (555) 000-1234',
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${fullName}`
      });

      // Set authenticated session cookie
      document.cookie = 'uptrack_session=true; path=/; max-age=86400; SameSite=Lax';

      setSuccess(true);
      setTimeout(() => {
        router.push('/dashboard');
      }, 1000);
    }, 1000);
  };

  return (
    <div className="abstract-bg flex items-center justify-center min-h-screen p-4 md:p-12 relative z-0">
      <main className="w-full max-w-md">
        <div className="glass-card rounded-xl p-8 md:p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-secondary/40 to-transparent"></div>

          <div className="flex flex-col items-center mb-8">
            <div className="mb-4">
              <span className="material-symbols-outlined text-primary-fixed-dim text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>insights</span>
            </div>
            <h1 className="text-[32px] font-bold text-primary tracking-tight">Create Account</h1>
            <p className="text-label-sm font-medium text-on-surface-variant mt-2 uppercase">Join UpTrack Pro</p>
          </div>

          {/* Form error/success alerts */}
          {error && (
            <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-body-md flex items-center gap-2.5 animate-fade-in">
              <span className="material-symbols-outlined text-sm">error</span>
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-body-md flex items-center gap-2.5 animate-fade-in">
              <span className="material-symbols-outlined text-sm">verified_user</span>
              <span>Account successfully registered! Setting up workspace...</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-label-sm font-medium text-on-surface-variant block ml-1 uppercase" htmlFor="fullName">Full Name</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">person</span>
                <input 
                  className="w-full bg-surface-container-lowest border border-white/10 rounded-lg py-4 pl-12 pr-4 text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-2 focus:ring-secondary focus:border-transparent transition-all duration-200 text-body-md" 
                  id="fullName" 
                  placeholder="John Doe" 
                  type="text" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-label-sm font-medium text-on-surface-variant block ml-1 uppercase" htmlFor="email">Email Address</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">mail</span>
                <input 
                  className="w-full bg-surface-container-lowest border border-white/10 rounded-lg py-4 pl-12 pr-4 text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-2 focus:ring-secondary focus:border-transparent transition-all duration-200 text-body-md" 
                  id="email" 
                  placeholder="name@company.com" 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-label-sm font-medium text-on-surface-variant block ml-1 uppercase" htmlFor="password">Password</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">lock</span>
                <input 
                  className="w-full bg-surface-container-lowest border border-white/10 rounded-lg py-4 pl-12 pr-4 text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-2 focus:ring-secondary focus:border-transparent transition-all duration-200 text-body-md" 
                  id="password" 
                  placeholder="••••••••" 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button 
              className="w-full bg-gradient-to-r from-secondary-container to-secondary text-white font-medium text-body-lg py-4 rounded-lg flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all duration-150 shadow-[0_0_20px_rgba(112,0,255,0.3)] hover:shadow-[0_0_35px_rgba(112,0,255,0.5)] disabled:opacity-50 disabled:cursor-not-allowed" 
              type="submit"
              disabled={loading || success}
            >
              {loading ? (
                <span>Creating account...</span>
              ) : (
                <>
                  <span>Create Account</span>
                  <span className="material-symbols-outlined">arrow_forward</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-white/5 text-center">
            <p className="text-body-md text-on-surface-variant">
              Already have an account?
              <Link className="text-surface-tint font-medium hover:underline ml-1" href="/login">Sign in</Link>
            </p>
          </div>
        </div>
      </main>

      <div className="fixed inset-0 -z-10 pointer-events-none">
        <img alt="Futuristic data background" className="w-full h-full object-cover opacity-20 mix-blend-screen" src="https://lh3.googleusercontent.com/aida-public/AB6AXuB55xWumMAePwVvzif3ToNxBZxHhonIwNsHmGzogiknDi8EsVDymQCxgOmgGSOxkLuNDAGKiQJZ2yeGQriUVLGV_J17SjQnbbsTf3QVoVyPG20D_aPTfstkuomP5OdygBvE6B3emIwSDohGz8tmeKB5uhyFd6bodJAnVwM7FKZLvB0_cL5Ps4z0eWNu9lnNuO0_ytX0sZltNuP_EJl_8e3cxxKR_Apia3ff4dkfSH6zTvKsR79Np609oqxO8RB0UjN7Q-4IfaX9Vro" />
      </div>
    </div>
  );
}
