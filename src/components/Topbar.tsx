'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  getLocalProfile, 
  getLocalNotifications, 
  saveLocalNotifications, 
  getLocalSales, 
  getLocalMembers,
  type NotificationItem,
  type Sale,
  type Member
} from '@/lib/localStorageDb';

export default function Topbar() {
  const [profileName, setProfileName] = useState('Alex Sterling');
  const [profileRole, setProfileRole] = useState('Super Admin');
  const [profileAvatar, setProfileAvatar] = useState('https://lh3.googleusercontent.com/aida-public/AB6AXuDkiRcLO-zGn1YPQwtWa07vVp4ft9UTn8uuPRukucQ99--7bY3eIbEE_j6zkFKWm0DGfrglybT2SGzlEqt_rfhodsIOaoWGIuGLZ1r7w_6elXUJtt7-0uCX5v4kIM4tf1BVRv85pJrlv8nZt6i1WdbAIMQrxu_tRQh2_sxXzkood6KDy43M0AUkOMCttWYQqA6n4cwHrYfOu2EfPhpN7s1dT2bvzQ0bjsQnFzIB789r_qSVvxDvRcd4uRfJTymKUtPzbezHZ0B1Bwc');

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Array<{ id: string | number; title: string; subtitle: string; type: 'Sale' | 'Member'; link: string; value?: string }>>([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

  // Notification state
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Theme state
  const [isDark, setIsDark] = useState(true);

  const hydrateProfile = () => {
    const prof = getLocalProfile();
    setProfileName(prof.name);
    setProfileRole(prof.role);
    setProfileAvatar(prof.avatar);
  };

  const hydrateNotifications = () => {
    setNotifications(getLocalNotifications());
  };

  useEffect(() => {
    hydrateProfile();
    hydrateNotifications();
    
    // Check initial theme
    setIsDark(document.documentElement.classList.contains('dark'));

    window.addEventListener('profile-update', hydrateProfile);
    window.addEventListener('notifications-update', hydrateNotifications);

    // Click outside handlers
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearchDropdown(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('profile-update', hydrateProfile);
      window.removeEventListener('notifications-update', hydrateNotifications);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleTheme = () => {
    const html = document.documentElement;
    if (html.classList.contains('dark')) {
      html.classList.remove('dark');
      localStorage.theme = 'light';
      setIsDark(false);
    } else {
      html.classList.add('dark');
      localStorage.theme = 'dark';
      setIsDark(true);
    }
  };

  // Handle live search
  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (!val.trim()) {
      setSearchResults([]);
      setShowSearchDropdown(false);
      return;
    }

    const query = val.toLowerCase();
    const matches: typeof searchResults = [];

    // Query sales
    const sales = getLocalSales();
    const matchingSales = sales.filter(s => 
      s.clientName.toLowerCase().includes(query) || 
      s.projectName.toLowerCase().includes(query) ||
      s.salesType.toLowerCase().includes(query)
    );
    matchingSales.slice(0, 4).forEach(s => {
      matches.push({
        id: `sale-${s.id}`,
        title: s.projectName,
        subtitle: `Client: ${s.clientName} (${s.salesType})`,
        type: 'Sale',
        link: '/sales',
        value: `$${s.netAmount.toLocaleString()}`
      });
    });

    // Query team members
    const members = getLocalMembers();
    const matchingMembers = members.filter(m => 
      m.name.toLowerCase().includes(query) || 
      m.role.toLowerCase().includes(query) ||
      m.email.toLowerCase().includes(query)
    );
    matchingMembers.slice(0, 3).forEach(m => {
      matches.push({
        id: `member-${m.id}`,
        title: m.name,
        subtitle: `${m.role} • ${m.email}`,
        type: 'Member',
        link: '/team'
      });
    });

    setSearchResults(matches);
    setShowSearchDropdown(true);
  };

  // Notification actions
  const markAsRead = (id: number) => {
    const updated = notifications.map(n => n.id === id ? { ...n, unread: false } : n);
    setNotifications(updated);
    saveLocalNotifications(updated);
  };

  const markAllAsRead = () => {
    const updated = notifications.map(n => ({ ...n, unread: false }));
    setNotifications(updated);
    saveLocalNotifications(updated);
  };

  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <header className="fixed top-0 right-0 w-[calc(100%-16rem)] h-16 bg-background/80 backdrop-blur-md border-b border-white/5 flex justify-between items-center px-8 z-40 shadow-sm transition-colors duration-300">
      
      {/* Dynamic Search Box */}
      <div ref={searchRef} className="flex items-center gap-4 flex-1 max-w-xl relative">
        <div className="relative w-full">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-xl">search</span>
          <input 
            className="w-full bg-surface-container-lowest/50 border border-outline-variant rounded-full py-2 pl-10 pr-4 text-body-md focus:outline-none focus:border-surface-tint focus:ring-1 focus:ring-surface-tint transition-all" 
            placeholder="Search transactions, clients, or members..." 
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            onFocus={() => searchQuery.trim() && setShowSearchDropdown(true)}
          />
        </div>

        {/* Glassmorphic Search Results Dropdown */}
        {showSearchDropdown && (
          <div className="absolute top-14 left-0 w-full glass-card rounded-xl shadow-2xl border border-outline-variant overflow-hidden z-50 animate-fade-in divide-y divide-outline-variant max-h-96 overflow-y-auto">
            <div className="px-4 py-2.5 bg-surface-container-low/40 text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">
              Search Results ({searchResults.length})
            </div>
            {searchResults.length === 0 ? (
              <div className="p-4 text-center text-body-md text-on-surface-variant">
                No matching sales, clients, or members found.
              </div>
            ) : (
              searchResults.map((res) => (
                <Link 
                  key={res.id}
                  href={res.link} 
                  onClick={() => setShowSearchDropdown(false)}
                  className="flex items-center justify-between p-4 hover:bg-surface-variant transition-all group"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-body-md font-bold text-on-surface group-hover:text-primary transition-colors flex items-center gap-2">
                      {res.title}
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        res.type === 'Sale' ? 'bg-surface-tint/20 text-surface-tint' : 'bg-secondary/20 text-secondary'
                      }`}>
                        {res.type}
                      </span>
                    </p>
                    <p className="text-label-sm text-on-surface-variant mt-0.5">{res.subtitle}</p>
                  </div>
                  {res.value && (
                    <span className="text-body-md font-bold text-surface-tint">{res.value}</span>
                  )}
                </Link>
              ))
            )}
          </div>
        )}
      </div>
      
      <div className="flex items-center gap-6">
        {/* Quick Export Tools */}
        <div className="flex gap-2">
          <Link href="/reports" className="bg-surface-container-low text-on-surface-variant hover:text-primary px-4 py-1.5 rounded-lg border border-outline-variant text-label-sm font-medium transition-all flex items-center gap-2 shadow-sm">
            <span className="material-symbols-outlined text-sm">analytics</span> Reports
          </Link>
        </div>
        
        <div className="h-8 w-px bg-outline-variant mx-1"></div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="relative p-2 rounded-full hover:bg-surface-variant transition-colors text-on-surface-variant hover:text-on-surface flex items-center group"
          aria-label="Toggle theme"
        >
          <span className="material-symbols-outlined text-2xl group-hover:scale-110 transition-transform">
            {isDark ? 'light_mode' : 'dark_mode'}
          </span>
        </button>

        {/* Dynamic Notification Bell with Dropdown */}
        <div ref={notifRef} className="relative">
          <button 
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            className="relative p-2 rounded-full hover:bg-surface-variant transition-colors text-on-surface-variant hover:text-on-surface flex items-center group"
            aria-label="Toggle notifications"
          >
            <span className="material-symbols-outlined text-2xl group-hover:scale-110 transition-transform">notifications</span>
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-500 text-white font-bold text-[10px] flex items-center justify-center animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.6)]">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Glassmorphic Notifications Panel */}
          {showNotifDropdown && (
            <div className="absolute right-0 top-12 w-80 glass-card rounded-xl shadow-2xl border border-white/10 overflow-hidden z-50 animate-fade-in">
              <div className="px-4 py-3 border-b border-white/5 flex justify-between items-center bg-surface-container-low/40">
                <span className="text-body-md font-bold text-on-surface flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm">notifications</span> Notifications
                </span>
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllAsRead} 
                    className="text-[11px] font-bold text-surface-tint hover:underline flex items-center gap-0.5"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="divide-y divide-white/5 max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-body-md text-on-surface-variant">
                    No notifications yet.
                  </div>
                ) : (
                  notifications.slice(0, 3).map((notif) => (
                    <div 
                      key={notif.id}
                      onClick={() => notif.unread && markAsRead(notif.id)}
                      className={`p-4 hover:bg-white/5 transition-colors cursor-pointer relative flex items-start gap-3 ${notif.unread ? 'bg-surface-tint/5' : 'opacity-70'}`}
                    >
                      {notif.unread && (
                        <span className="absolute top-4 right-4 w-1.5 h-1.5 rounded-full bg-surface-tint" />
                      )}
                      <div className={`w-8 h-8 rounded-full ${notif.iconBg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                        <span className="material-symbols-outlined text-on-primary text-[14px]">{notif.icon}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-body-sm font-bold text-on-surface truncate leading-normal">{notif.title}</p>
                        <p className="text-label-sm text-on-surface-variant mt-0.5 line-clamp-2 leading-relaxed">{notif.body}</p>
                        <p className="text-[10px] text-on-surface-variant/40 mt-1 uppercase tracking-wider">{notif.time}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="p-2.5 border-t border-white/5 text-center bg-surface-container-low/20">
                <Link 
                  href="/notifications" 
                  onClick={() => setShowNotifDropdown(false)}
                  className="text-label-sm font-bold text-surface-tint hover:underline flex items-center justify-center gap-1"
                >
                  View all notifications <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </Link>
              </div>
            </div>
          )}
        </div>
        
        <div className="h-8 w-px bg-white/10 mx-1"></div>
        
        {/* Dynamic User Profile Quick Menu */}
        <Link href="/settings" className="flex items-center gap-3 cursor-pointer group">
          <div className="text-right">
            <p className="text-body-md font-bold text-on-surface leading-tight group-hover:text-primary transition-colors">{profileName}</p>
            <p className="text-label-sm text-on-surface-variant opacity-60 leading-none mt-0.5">{profileRole}</p>
          </div>
          <div className="w-10 h-10 rounded-full border-2 border-surface-tint/30 p-0.5 overflow-hidden group-hover:border-primary transition-all duration-300">
            <img 
              alt="User Avatar" 
              className="w-full h-full object-cover rounded-full" 
              src={profileAvatar}
            />
          </div>
        </Link>
      </div>
    </header>
  );
}
