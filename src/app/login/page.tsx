'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getLocalMembers, saveLocalProfile, getLocalProfile } from '@/lib/localStorageDb';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Clear errors when typing
  useEffect(() => {
    if (error) setError(null);
  }, [email, password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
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
        const { data, error: sbError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (sbError) {
          setError(sbError.message);
          setLoading(false);
          return;
        }

        // Successfully logged in via Supabase
        setSuccess(true);
        setTimeout(() => {
          router.push('/dashboard');
        }, 800);
        return;
      } catch (e: any) {
        console.error('Supabase sign-in error, falling back to local storage:', e);
      }
    }

    // Local Storage Mock Authentication Fallback
    setTimeout(() => {
      // 1. Simple validation (accept password of 6+ chars or any for demo)
      if (password.length < 4) {
        setError('Password must be at least 4 characters long.');
        setLoading(false);
        return;
      }

      // 2. Set Session Cookie (so middleware allows access)
      const maxAge = remember ? 30 * 24 * 60 * 60 : 24 * 60 * 60; // 30 days or 1 day
      document.cookie = `uptrack_session=true; path=/; max-age=${maxAge}; SameSite=Lax`;

      // 3. Find matching member to personalize profile
      const members = getLocalMembers();
      const matchedMember = members.find(m => m.email.toLowerCase() === email.toLowerCase());

      if (matchedMember) {
        saveLocalProfile({
          name: matchedMember.name,
          email: matchedMember.email,
          role: matchedMember.role,
          phone: '+1 (555) 000-1234',
          avatar: matchedMember.avatar.length <= 2 
            ? `https://api.dicebear.com/7.x/initials/svg?seed=${matchedMember.name}` 
            : matchedMember.avatar
        });
      } else {
        // Dynamic new user profile or forced Habib override
        const isHabib = email.toLowerCase().includes('habib');
        const isSuperAdmin = isHabib || email.toLowerCase().includes('superadmin');
        const isAdmin = email.toLowerCase().includes('admin');
        
        const finalRole = isSuperAdmin ? 'Super Admin' : isAdmin ? 'Admin' : 'Sales Member';
        const namePart = email.split('@')[0].split(/[\._-]/).map(n => n.charAt(0).toUpperCase() + n.slice(1)).join(' ');
        
        saveLocalProfile({
          name: isHabib ? 'Habib' : (namePart || 'Alex Sterling'),
          email: email,
          role: finalRole,
          phone: '+1 (555) 000-1234',
          avatar: isHabib ? 'HA' : `https://api.dicebear.com/7.x/initials/svg?seed=${email}`
        });

        // Also push to members list if they are Habib so they appear on the Team page!
        if (isHabib) {
          const newMember = {
            id: 'admin-habib', name: 'Habib', email: email, role: 'Super Admin', avatar: 'HA', status: 'Active', achieved: 0, target: 0, permissions: { export: true, editSales: true, viewAll: true, addMember: true, addSales: true }
          };
          localStorage.setItem('uptrack_members', JSON.stringify([...members, newMember]));
        }
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/dashboard');
      }, 800);
    }, 1000);
  };

  return (
    <div className="abstract-bg flex items-center justify-center min-h-screen p-margin-mobile md:p-margin-desktop relative z-0">
      <main className="w-full max-w-md">
        <div className="glass-card rounded-xl p-8 md:p-10 shadow-2xl relative overflow-hidden">
          {/* Light leak effect */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-surface-tint/40 to-transparent"></div>
          
          {/* Branding */}
          <div className="flex flex-col items-center mb-8">
            <div className="mb-4">
              <span className="material-symbols-outlined text-primary-fixed-dim text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>insights</span>
            </div>
            <h1 className="text-headline-lg font-bold text-primary tracking-tight">UpTrack Pro</h1>
            <p className="text-label-sm font-medium text-on-surface-variant mt-2 uppercase">Sales Intelligence Suite</p>
          </div>

          {/* Toast/Notification feedback */}
          {error && (
            <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-body-md flex items-center gap-2.5 animate-fade-in">
              <span className="material-symbols-outlined text-sm">error</span>
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-body-md flex items-center gap-2.5 animate-fade-in">
              <span className="material-symbols-outlined text-sm">verified</span>
              <span>Signing you in... Welcome back!</span>
            </div>
          )}
          
          {/* Form */}
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Email Field */}
            <div className="space-y-2">
              <label className="text-label-sm font-medium text-on-surface-variant block ml-1 uppercase" htmlFor="email">Email Address</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-body-lg">mail</span>
                <input 
                  className="w-full bg-surface-container-lowest border border-white/10 rounded-lg py-4 pl-12 pr-4 text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-2 focus:ring-surface-tint focus:border-transparent transition-all duration-200 text-body-md" 
                  id="email" 
                  name="email" 
                  placeholder="name@company.com" 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            
            {/* Password Field */}
            <div className="space-y-2">
              <label className="text-label-sm font-medium text-on-surface-variant block ml-1 uppercase" htmlFor="password">Password</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-body-lg">lock</span>
                <input 
                  className="w-full bg-surface-container-lowest border border-white/10 rounded-lg py-4 pl-12 pr-4 text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-2 focus:ring-surface-tint focus:border-transparent transition-all duration-200 text-body-md" 
                  id="password" 
                  name="password" 
                  placeholder="••••••••" 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>
            
            {/* Actions */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <input 
                  className="w-4 h-4 rounded border-white/10 bg-surface-container-lowest text-surface-tint focus:ring-offset-background focus:ring-surface-tint" 
                  id="remember" 
                  name="remember" 
                  type="checkbox" 
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <label className="text-body-md text-on-surface-variant cursor-pointer" htmlFor="remember">Remember me</label>
              </div>
              <Link className="text-label-sm font-medium text-surface-tint hover:text-primary transition-colors duration-200" href="/forgot-password">
                Forgot password?
              </Link>
            </div>
            
            {/* Submit Button */}
            <button 
              className="glow-button w-full bg-gradient-to-r from-surface-tint to-on-primary-container text-on-primary font-medium text-body-lg py-4 rounded-lg flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed" 
              type="submit"
              disabled={loading || success}
            >
              {loading ? (
                <span>Verifying credentials...</span>
              ) : (
                <>
                  <span>Sign In</span>
                  <span className="material-symbols-outlined">arrow_forward</span>
                </>
              )}
            </button>
          </form>
          
          {/* Footer */}
          <div className="mt-8 pt-8 border-t border-white/5 text-center">
            <p className="text-body-md text-on-surface-variant">
              New to UpTrack? 
              <Link className="text-secondary font-medium hover:underline ml-1" href="/register">
                Create an account
              </Link>
            </p>
          </div>
        </div>
        
        {/* Decorative Elements */}
        <div className="mt-8 flex justify-center gap-6 opacity-40">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">shield</span>
            <span className="text-label-sm font-medium">Enterprise Secure</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">bolt</span>
            <span className="text-label-sm font-medium">Fast Sync</span>
          </div>
        </div>
      </main>
      
      {/* Background Images for Ambience */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <img 
          alt="Futuristic data background" 
          className="w-full h-full object-cover opacity-20 mix-blend-screen" 
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuB55xWumMAePwVvzif3ToNxBZxHhonIwNsHmGzogiknDi8EsVDymQCxgOmgGSOxkLuNDAGKiQJZ2yeGQriUVLGV_J17SjQnbbsTf3QVoVyPG20D_aPTfstkuomP5OdygBvE6B3emIwSDohGz8tmeKB5uhyFd6bodJAnVwM7FKZLvB0_cL5Ps4z0eWNu9lnNuO0_ytX0sZltNuP_EJl_8e3cxxKR_Apia3ff4dkfSH6zTvKsR79Np609oqxO8RB0UjN7Q-4IfaX9Vro"
        />
      </div>
    </div>
  );
}
