'use client';

import React, { useState, useEffect } from 'react';
import { getLocalNotifications, saveLocalNotifications, type NotificationItem } from '@/lib/localStorageDb';

export default function NotificationsPage() {
  const [list, setList] = useState<NotificationItem[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const hydrateNotifications = () => {
    setList(getLocalNotifications());
  };

  useEffect(() => {
    hydrateNotifications();

    window.addEventListener('notifications-update', hydrateNotifications);
    return () => {
      window.removeEventListener('notifications-update', hydrateNotifications);
    };
  }, []);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const markAsRead = (id: number) => {
    const updated = list.map(n => n.id === id ? { ...n, unread: false } : n);
    setList(updated);
    saveLocalNotifications(updated);
    triggerToast('Marked alert as read!');
  };

  const markAllAsRead = () => {
    const updated = list.map(n => ({ ...n, unread: false }));
    setList(updated);
    saveLocalNotifications(updated);
    triggerToast('Marked all alerts as read!');
  };

  const unreadCount = list.filter(n => n.unread).length;

  return (
    <div className="space-y-8 page-enter max-w-3xl mx-auto relative">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed top-8 right-8 z-50 bg-gradient-to-tr from-surface-tint to-primary text-on-primary px-6 py-4 rounded-xl shadow-[0_0_25px_rgba(0,219,231,0.45)] flex items-center gap-3 font-medium animate-fade-in border border-white/20">
          <span className="material-symbols-outlined text-sm">notifications_active</span>
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-[32px] font-bold text-primary leading-[1.2] tracking-[-0.02em]">Notifications</h2>
          <p className="text-body-lg text-on-surface-variant mt-1">{unreadCount} unread alerts</p>
        </div>
        {unreadCount > 0 && (
          <button 
            onClick={markAllAsRead}
            className="text-label-sm font-medium text-surface-tint hover:underline flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-sm">done_all</span>
            Mark all as read
          </button>
        )}
      </div>

      {/* Unread Section */}
      {unreadCount > 0 ? (
        <div>
          <p className="text-label-sm font-medium text-on-surface-variant uppercase tracking-wider mb-3">New</p>
          <div className="glass-card rounded-xl divide-y divide-white/5 overflow-hidden">
            {list.filter(n => n.unread).map(n => (
              <div 
                key={n.id} 
                onClick={() => markAsRead(n.id)}
                className="flex items-start gap-4 p-5 hover:bg-white/5 transition-colors cursor-pointer relative"
                title="Click to mark as read"
              >
                {/* Unread indicator */}
                <span className="absolute right-4 top-4 w-2 h-2 rounded-full bg-surface-tint shadow-[0_0_6px_rgba(0,219,231,0.8)]" />
                <div className={`w-10 h-10 rounded-full ${n.iconBg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                  <span className="material-symbols-outlined text-on-primary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>{n.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-body-md font-bold text-on-surface">{n.title}</p>
                  <p className="text-body-md text-on-surface-variant mt-0.5">{n.body}</p>
                  <p className="text-label-sm text-on-surface-variant/50 mt-1.5 uppercase">{n.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="glass-card p-6 rounded-xl text-center text-on-surface-variant text-body-md border border-surface-tint/10">
          🎉 No new alerts! You are all caught up.
        </div>
      )}

      {/* Earlier Section */}
      <div>
        <p className="text-label-sm font-medium text-on-surface-variant uppercase tracking-wider mb-3">Earlier</p>
        <div className="glass-card rounded-xl divide-y divide-white/5 overflow-hidden">
          {list.filter(n => !n.unread).map(n => (
            <div key={n.id} className="flex items-start gap-4 p-5 hover:bg-white/5 transition-colors cursor-pointer opacity-70 hover:opacity-100">
              <div className={`w-10 h-10 rounded-full ${n.iconBg}/30 border border-white/10 flex items-center justify-center flex-shrink-0 mt-0.5`}>
                <span className="material-symbols-outlined text-on-surface-variant text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>{n.icon}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-body-md font-medium text-on-surface">{n.title}</p>
                <p className="text-body-md text-on-surface-variant mt-0.5">{n.body}</p>
                <p className="text-label-sm text-on-surface-variant/50 mt-1.5 uppercase">{n.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
