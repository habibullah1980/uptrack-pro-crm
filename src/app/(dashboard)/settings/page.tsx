'use client';

import React, { useState, useEffect, useRef } from 'react';
import { getLocalProfile, saveLocalProfile, type Profile } from '@/lib/localStorageDb';

type PreferenceKey = 'newSale' | 'targetWarning' | 'weeklyDigest' | 'newMember';

export default function SettingsPage() {
  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Hidden File Uploader reference
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Profile fields state
  const [name, setName] = useState('Alex Sterling');
  const [email, setEmail] = useState('alex@uptrack.pro');
  const [jobTitle, setJobTitle] = useState('Super Admin');
  const [phone, setPhone] = useState('+1 (555) 000-1234');
  const [avatar, setAvatar] = useState('https://lh3.googleusercontent.com/aida-public/AB6AXuDkiRcLO-zGn1YPQwtWa07vVp4ft9UTn8uuPRukucQ99--7bY3eIbEE_j6zkFKWm0DGfrglybT2SGzlEqt_rfhodsIOaoWGIuGLZ1r7w_6elXUJtt7-0uCX5v4kIM4tf1BVRv85pJrlv8nZt6i1WdbAIMQrxu_tRQh2_sxXzkood6KDy43M0AUkOMCttWYQqA6n4cwHrYfOu2EfPhpN7s1dT2bvzQ0bjsQnFzIB789r_qSVvxDvRcd4uRfJTymKUtPzbezHZ0B1Bwc');

  // Password fields state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Preference switches state
  const [prefs, setPrefs] = useState<Record<PreferenceKey, boolean>>({
    newSale: true,
    targetWarning: true,
    weeklyDigest: false,
    newMember: true,
  });

  // Custom Delete Account Confirm modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Hydrate profile settings
  useEffect(() => {
    const prof = getLocalProfile();
    setName(prof.name);
    setEmail(prof.email);
    setJobTitle(prof.role);
    setPhone(prof.phone);
    setAvatar(prof.avatar);
  }, []);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveChanges = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedProfile: Profile = {
      name,
      email,
      role: jobTitle,
      phone,
      avatar
    };
    saveLocalProfile(updatedProfile);
    triggerToast('Profile information successfully saved and synced!');
  };

  const handleAvatarChangeClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    if (file.size > 2 * 1024 * 1024) {
      triggerToast('File size exceeds the 2MB limit!');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setAvatar(dataUrl);
        // Instantly save to local profile
        const updatedProfile: Profile = {
          name,
          email,
          role: jobTitle,
          phone,
          avatar: dataUrl
        };
        saveLocalProfile(updatedProfile);
        triggerToast('Avatar image successfully updated!');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      triggerToast('Please fill out both password fields!');
      return;
    }
    triggerToast('Password successfully updated and secured!');
    setCurrentPassword('');
    setNewPassword('');
  };

  const togglePref = (key: PreferenceKey) => {
    setPrefs(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
    triggerToast('Preferences successfully updated!');
  };

  const handleDeleteAccount = () => {
    triggerToast('Account deletion request initiated.');
    setShowDeleteModal(false);
  };

  // Get initials for Avatar letter backup
  const getInitials = (fullName: string) => {
    return fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'AS';
  };

  return (
    <div className="space-y-8 page-enter max-w-3xl mx-auto relative">
      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />

      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed top-8 right-8 z-50 bg-gradient-to-tr from-surface-tint to-primary text-on-primary px-6 py-4 rounded-xl shadow-[0_0_25px_rgba(0,219,231,0.45)] flex items-center gap-3 font-medium animate-fade-in border border-white/20">
          <span className="material-symbols-outlined text-sm">settings_suggest</span>
          {toastMessage}
        </div>
      )}

      <div>
        <h2 className="text-[32px] font-bold text-primary leading-[1.2] tracking-[-0.02em]">Settings</h2>
        <p className="text-body-lg text-on-surface-variant mt-1">Manage your account and platform preferences.</p>
      </div>

      {/* Profile Section */}
      <form onSubmit={handleSaveChanges} className="glass-card rounded-xl overflow-hidden">
        <div className="p-6 border-b border-white/5">
          <h4 className="text-headline-md font-bold text-on-surface">Profile Information</h4>
        </div>
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-6">
            <div className="relative w-20 h-20 rounded-full border-2 border-surface-tint/30 p-0.5 overflow-hidden flex-shrink-0">
              {avatar ? (
                <img 
                  alt="Avatar Preview" 
                  className="w-full h-full object-cover rounded-full" 
                  src={avatar}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-tr from-surface-tint/40 to-secondary/40 flex items-center justify-center font-bold text-xl text-on-surface">
                  {getInitials(name)}
                </div>
              )}
            </div>
            <div>
              <button 
                type="button" 
                onClick={handleAvatarChangeClick} 
                className="text-body-md font-medium text-surface-tint hover:underline flex items-center gap-1 group"
              >
                <span className="material-symbols-outlined text-sm group-hover:rotate-12 transition-transform">photo_camera</span>
                Change Avatar
              </button>
              <p className="text-label-sm text-on-surface-variant mt-1">JPG, PNG or GIF. Max 2MB.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-label-sm font-medium text-on-surface-variant uppercase">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-2.5 text-body-md focus:outline-none focus:border-surface-tint transition-all"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-label-sm font-medium text-on-surface-variant uppercase">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-2.5 text-body-md focus:outline-none focus:border-surface-tint transition-all"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-label-sm font-medium text-on-surface-variant uppercase">Job Title</label>
              <input
                type="text"
                value={jobTitle}
                onChange={e => setJobTitle(e.target.value)}
                className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-2.5 text-body-md focus:outline-none focus:border-surface-tint transition-all"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-label-sm font-medium text-on-surface-variant uppercase">Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-2.5 text-body-md focus:outline-none focus:border-surface-tint transition-all"
                required
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" className="glow-button flex items-center gap-2 bg-gradient-to-r from-surface-tint to-primary-container text-on-primary px-6 py-2.5 rounded-lg font-medium text-body-md hover:opacity-90 transition-all">
              <span className="material-symbols-outlined text-sm">save</span>
              Save Changes
            </button>
          </div>
        </div>
      </form>

      {/* Security Section */}
      <form onSubmit={handleUpdatePassword} className="glass-card rounded-xl overflow-hidden">
        <div className="p-6 border-b border-white/5">
          <h4 className="text-headline-md font-bold text-on-surface">Security</h4>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-label-sm font-medium text-on-surface-variant uppercase">Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-2.5 text-body-md focus:outline-none focus:border-surface-tint transition-all"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-label-sm font-medium text-on-surface-variant uppercase">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-2.5 text-body-md focus:outline-none focus:border-surface-tint transition-all"
                required
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" className="flex items-center gap-2 bg-surface-variant/40 border border-white/10 hover:border-surface-tint/40 px-6 py-2.5 rounded-lg font-medium text-body-md transition-all">
              <span className="material-symbols-outlined text-sm">lock_reset</span>
              Update Password
            </button>
          </div>
        </div>
      </form>

      {/* Notification Preferences */}
      <div className="glass-card rounded-xl overflow-hidden">
        <div className="p-6 border-b border-white/5">
          <h4 className="text-headline-md font-bold text-on-surface">Notification Preferences</h4>
        </div>
        <div className="p-6 space-y-4">
          {[
            { key: 'newSale', label: 'New Sale Alerts', desc: 'Get notified when a sale is added' },
            { key: 'targetWarning', label: 'Target Warnings', desc: 'Alert when a member falls below 70%' },
            { key: 'weeklyDigest', label: 'Weekly Digest', desc: 'Receive a weekly performance summary' },
            { key: 'newMember', label: 'New Team Members', desc: 'Notify when someone joins the team' },
          ].map(n => {
            const isVal = prefs[n.key as PreferenceKey];
            return (
              <div key={n.key} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                <div>
                  <p className="text-body-md font-medium text-on-surface">{n.label}</p>
                  <p className="text-label-sm text-on-surface-variant mt-0.5">{n.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => togglePref(n.key as PreferenceKey)}
                  className={`relative w-12 h-6 rounded-full transition-all duration-200 ${isVal ? 'bg-surface-tint shadow-[0_0_8px_rgba(0,219,231,0.4)]' : 'bg-surface-variant'}`}
                  role="switch"
                >
                  <span className={`absolute top-1 w-4 h-4 rounded-full bg-on-primary transition-all duration-200 ${isVal ? 'left-7' : 'left-1'}`} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="glass-card rounded-xl overflow-hidden border border-rose-500/20">
        <div className="p-6 border-b border-rose-500/20">
          <h4 className="text-headline-md font-bold text-rose-400">Danger Zone</h4>
        </div>
        <div className="p-6 flex items-center justify-between">
          <div>
            <p className="text-body-md font-medium text-on-surface">Delete Account</p>
            <p className="text-label-sm text-on-surface-variant mt-0.5">Permanently remove your account and all data. This cannot be undone.</p>
          </div>
          <button 
            type="button"
            onClick={() => setShowDeleteModal(true)}
            className="flex items-center gap-2 border border-rose-500/40 text-rose-400 hover:bg-rose-500/10 px-5 py-2.5 rounded-lg font-medium text-body-md transition-all"
          >
            <span className="material-symbols-outlined text-sm">delete_forever</span>
            Delete Account
          </button>
        </div>
      </div>

      {/* Custom Delete Account Confirmation Dialog */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="glass-card rounded-xl w-full max-w-md shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-rose-400/40 to-transparent" />
            <div className="p-6 border-b border-white/5 flex justify-between items-center">
              <h3 className="text-headline-md font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-rose-400">warning</span>
                Delete UpTrack Account?
              </h3>
              <button type="button" onClick={() => setShowDeleteModal(false)} className="text-on-surface-variant hover:text-on-surface transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="p-6">
              <p className="text-body-md text-on-surface-variant leading-relaxed">
                Are you absolutely sure you want to permanently delete your administrator account? This will erase all configured preferences and log you out immediately.
              </p>
            </div>

            <div className="p-6 border-t border-white/5 flex justify-end gap-3 bg-surface-container-lowest/20">
              <button 
                type="button" 
                onClick={() => setShowDeleteModal(false)} 
                className="px-5 py-2.5 rounded-lg border border-white/10 text-on-surface-variant hover:text-on-surface hover:bg-white/5 transition-all font-medium text-body-md"
              >
                Cancel
              </button>
              <button 
                type="button" 
                onClick={handleDeleteAccount}
                className="px-6 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-lg font-medium text-body-md transition-all shadow-[0_0_15px_rgba(244,63,94,0.3)]"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
