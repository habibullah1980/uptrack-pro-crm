'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getLocalProfile, getLocalMembers } from '@/lib/localStorageDb';

const navItems = [
  { href: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
  { href: '/sales', icon: 'payments', label: 'Sales' },
  { href: '/sales/add', icon: 'add_circle', label: 'Add New Sale' },
  { href: '/analytics', icon: 'leaderboard', label: 'Analytics' },
  { href: '/team', icon: 'group', label: 'Team Members' },
  { href: '/targets', icon: 'ads_click', label: 'Targets' },
  { href: '/reports', icon: 'assessment', label: 'Reports' },
  { href: '/chat', icon: 'forum', label: 'Team Chat' },
  { href: '/ai', icon: 'smart_toy', label: 'AI Assistant' },
];

const bottomItems = [
  { href: '/notifications', icon: 'notifications', label: 'Notifications' },
  { href: '/settings', icon: 'settings', label: 'Settings' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [hasAddSalesAccess, setHasAddSalesAccess] = useState(true);

  useEffect(() => {
    // Check permission dynamically
    const profile = getLocalProfile();
    const isManagement = ['Super Admin', 'Admin', 'Team Lead', 'Team Lead Upwork', 'Sales Head'].includes(profile.role);
    const members = getLocalMembers();
    const userDB = members.find(m => m.name === profile.name);
    
    // By default management has access, or if the explicit permission is true
    if (isManagement) {
      setHasAddSalesAccess(true);
    } else if (userDB) {
      setHasAddSalesAccess(userDB.permissions.addSales ?? true); // Default to true if not defined yet
    }
    
    // Listen for cross-component permission updates
    const handleProfileUpdate = () => {
      const upProfile = getLocalProfile();
      const upMng = ['Super Admin', 'Admin', 'Team Lead', 'Team Lead Upwork', 'Sales Head'].includes(upProfile.role);
      const upUserDB = getLocalMembers().find(m => m.name === upProfile.name);
      setHasAddSalesAccess(upMng ? true : (upUserDB?.permissions.addSales ?? true));
    };
    
    window.addEventListener('profile-update', handleProfileUpdate);
    return () => window.removeEventListener('profile-update', handleProfileUpdate);
  }, []);

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    // Clear mock session cookie
    document.cookie = "uptrack_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
    
    // Clear Supabase session if initialized
    const hasSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL && 
                        process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://placeholder.supabase.co' &&
                        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
                        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== 'placeholder_anon_key';
    if (hasSupabase) {
      try {
        const { createClient } = require('@/lib/supabase/client');
        const supabase = createClient();
        supabase.auth.signOut();
      } catch (err) {
        console.error('Supabase sign-out error:', err);
      }
    }
    
    router.push('/login');
  };

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-surface-container-low/60 backdrop-blur-xl border-r border-white/10 shadow-2xl z-50 flex flex-col py-6 px-4">
      {/* Brand */}
      <div className="mb-10 px-2 flex items-center gap-3">
        <div className="w-8 h-8 bg-gradient-to-tr from-surface-tint to-primary rounded-lg flex items-center justify-center">
          <span className="material-symbols-outlined text-on-primary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>insights</span>
        </div>
        <div>
          <h1 className="text-[20px] font-bold tracking-tight text-primary leading-tight">UpTrack Pro</h1>
          <p className="text-[11px] font-medium text-on-surface-variant/60 uppercase tracking-widest">Sales Intelligence</p>
        </div>
      </div>

      {/* Main Nav */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto">
        {navItems.filter(item => {
          if (item.href === '/sales/add' && !hasAddSalesAccess) return false;
          return true;
        }).map(({ href, icon, label }) => {
          const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group relative ${
                isActive
                  ? 'bg-primary/10 text-primary border-l-2 border-primary'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-white/5'
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary rounded-r-full" />
              )}
              <span
                className="material-symbols-outlined text-[20px]"
                style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                {icon}
              </span>
              <span className="text-[14px] font-medium">{label}</span>
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-surface-tint shadow-[0_0_6px_rgba(0,219,231,0.8)]" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Nav */}
      <div className="pt-4 space-y-0.5 border-t border-white/5 mt-4">
        {bottomItems.map(({ href, icon, label }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-white/5'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">{icon}</span>
              <span className="text-[14px] font-medium">{label}</span>
            </Link>
          );
        })}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-error/80 hover:text-error hover:bg-error/5 transition-all duration-200 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">logout</span>
          <span className="text-[14px] font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}
