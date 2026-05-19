'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getLocalSales, getLocalProfile, type Sale } from '@/lib/localStorageDb';

export default function DashboardPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [profileName, setProfileName] = useState('Alex');
  const [profileRole, setProfileRole] = useState('Sales Member');
  const [timeframe, setTimeframe] = useState<'Daily' | 'Weekly'>('Weekly');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Load dynamic profile name and role
    const prof = getLocalProfile();
    const firstName = prof.name.split(' ')[0] || 'Alex';
    setProfileName(firstName);
    setProfileRole(prof.role);
    
    const adminStatus = ['Super Admin', 'Admin', 'Sales Head', 'Team Lead', 'Team Lead Upwork'].includes(prof.role);
    setIsAdmin(adminStatus);
    
    const allSales = getLocalSales();
    if (adminStatus) {
      setSales(allSales);
    } else {
      setSales(allSales.filter(s => s.salerName === prof.name));
    }

    const handleProfileUpdate = () => {
      const updatedProf = getLocalProfile();
      const updatedFirstName = updatedProf.name.split(' ')[0] || 'Alex';
      setProfileName(updatedFirstName);
      setProfileRole(updatedProf.role);
      
      const newAdminStatus = ['Super Admin', 'Admin', 'Sales Head', 'Team Lead', 'Team Lead Upwork'].includes(updatedProf.role);
      setIsAdmin(newAdminStatus);
      
      const updatedSales = getLocalSales();
      if (newAdminStatus) {
        setSales(updatedSales);
      } else {
        setSales(updatedSales.filter(s => s.salerName === updatedProf.name));
      }
    };

    window.addEventListener('profile-update', handleProfileUpdate);
    return () => {
      window.removeEventListener('profile-update', handleProfileUpdate);
    };
  }, []);

  // Compute live KPIs based on local sales database
  const netEarnings = sales.reduce((sum, s) => sum + s.netAmount, 0);
  const grossEarnings = sales.reduce((sum, s) => sum + s.grossAmount, 0);
  const totalDeals = sales.length;
  
  const pendingSales = sales.filter(s => s.projectStatus === 'Pending');
  const pendingValue = pendingSales.reduce((sum, s) => sum + s.netAmount, 0);

  // Target config
  const monthlyTarget = 100000;
  const targetPct = Math.round((netEarnings / monthlyTarget) * 100) || 0;
  const strokeDashoffset = Math.max(0, 527 - (527 * Math.min(targetPct, 100)) / 100);

  // Get recent 4 deals
  const recentDeals = sales.slice(0, 4);

  // Dynamically compute daily or weekly performance trends from localStorage sales!
  const getTrendsData = () => {
    if (timeframe === 'Daily') {
      // Group by weekday (simulate a natural weekly flow based on actual sales + defaults)
      const daySums: Record<string, number> = { Mon: 1200, Tue: 2500, Wed: 1800, Thu: 4100, Fri: 3400, Sat: 900, Sun: 500 };
      
      // Parse active sales to add real-time weight
      sales.forEach((s, idx) => {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const dayName = days[idx % 7];
        if (daySums[dayName] !== undefined) {
          daySums[dayName] += s.netAmount * 0.1; // Add weight
        }
      });

      const maxVal = Math.max(...Object.values(daySums));
      return Object.keys(daySums).map(day => {
        const val = daySums[day];
        const pct = maxVal > 0 ? Math.round((val / maxVal) * 100) : 0;
        return {
          label: day,
          height: `${Math.max(pct, 15)}%`,
          val: `$${(val / 1000).toFixed(1)}k`,
          active: day === 'Thu',
        };
      });
    } else {
      // Group by Week of Month (Week 1, Week 2, Week 3, Week 4)
      const weekSums = { 'Week 1': 15000, 'Week 2': 28000, 'Week 3': 32000, 'Week 4': 18000 };
      
      // Distribute actual storage sales among weeks
      sales.forEach((s, idx) => {
        const weekKey = `Week ${(idx % 4) + 1}` as keyof typeof weekSums;
        weekSums[weekKey] += s.netAmount;
      });

      const maxVal = Math.max(...Object.values(weekSums));
      return Object.keys(weekSums).map(wk => {
        const val = weekSums[wk as keyof typeof weekSums];
        const pct = maxVal > 0 ? Math.round((val / maxVal) * 100) : 0;
        return {
          label: wk,
          height: `${Math.max(pct, 15)}%`,
          val: `$${(val / 1000).toFixed(1)}k`,
          active: wk === 'Week 3',
        };
      });
    }
  };

  const trends = getTrendsData();

  return (
    <div className="space-y-8 page-enter">
      {/* Welcome Header */}
      <header>
        <p className="text-label-sm font-medium text-primary tracking-widest uppercase mb-1">
          {isAdmin ? 'Company Overview' : 'Personal Performance'}
        </p>
        <h2 className="text-[32px] font-bold text-on-surface leading-[1.2] tracking-[-0.02em] animate-fade-in flex items-center gap-3">
          Welcome back, {profileName}.
          <span className="text-label-sm font-medium px-3 py-1 rounded-full bg-surface-variant text-on-surface-variant border border-outline-variant">
            {profileRole}
          </span>
        </h2>
      </header>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Net Earnings */}
        <div className="glass-card p-6 rounded-xl hover:shadow-[0_0_20px_rgba(0,219,231,0.15)] transition-all duration-300 neon-hover">
          <div className="flex justify-between items-start mb-4">
            <span className="material-symbols-outlined text-primary bg-primary/10 p-2 rounded-lg">account_balance_wallet</span>
            <span className="text-label-sm font-medium text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded">+12.5%</span>
          </div>
          <p className="text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Net Earnings</p>
          <h3 className="text-headline-md font-bold text-on-surface mt-1">
            ${netEarnings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h3>
        </div>

        {/* Gross Earnings */}
        <div className="glass-card p-6 rounded-xl hover:shadow-[0_0_20px_rgba(0,219,231,0.15)] transition-all duration-300 neon-hover">
          <div className="flex justify-between items-start mb-4">
            <span className="material-symbols-outlined text-secondary bg-secondary/10 p-2 rounded-lg">payments</span>
            <span className="text-label-sm font-medium text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded">+8.2%</span>
          </div>
          <p className="text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Gross Earnings</p>
          <h3 className="text-headline-md font-bold text-on-surface mt-1">
            ${grossEarnings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h3>
        </div>

        {/* Closed Deals */}
        <div className="glass-card p-6 rounded-xl hover:shadow-[0_0_20px_rgba(0,219,231,0.15)] transition-all duration-300 neon-hover">
          <div className="flex justify-between items-start mb-4">
            <span className="material-symbols-outlined text-primary-container bg-primary-container/10 p-2 rounded-lg">handshake</span>
            <span className="text-label-sm font-medium text-primary-container bg-primary-container/10 px-2 py-1 rounded">{totalDeals} Total</span>
          </div>
          <p className="text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Closed Deals</p>
          <h3 className="text-headline-md font-bold text-on-surface mt-1">
            {sales.filter(s => s.projectStatus === 'Completed').length} <span className="text-body-md text-on-surface-variant font-normal">completed</span>
          </h3>
        </div>

        {/* Pending Projects */}
        <div className="glass-card p-6 rounded-xl hover:shadow-[0_0_20px_rgba(0,219,231,0.15)] transition-all duration-300 neon-hover">
          <div className="flex justify-between items-start mb-4">
            <span className="material-symbols-outlined text-secondary-fixed bg-secondary-fixed/10 p-2 rounded-lg">hourglass_empty</span>
            <span className="text-label-sm font-medium text-secondary-fixed bg-secondary-fixed/10 px-2 py-1 rounded">{pendingSales.length} Active</span>
          </div>
          <p className="text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Pending Projects</p>
          <h3 className="text-headline-md font-bold text-on-surface mt-1">
            ${pendingValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-body-md text-on-surface-variant font-normal">est.</span>
          </h3>
        </div>
      </div>

      {/* Analytics Bento Grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Monthly Target Progress Ring */}
        <div className="col-span-12 lg:col-span-4 glass-card p-8 rounded-xl flex flex-col items-center justify-center text-center relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
          
          <h4 className="text-headline-md font-bold text-on-surface mb-8">
            {isAdmin ? 'Company Monthly Target' : 'Personal Target'}
          </h4>
          <div className="relative w-48 h-48 flex items-center justify-center mb-6">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 192 192">
              <circle className="text-surface-variant/30" cx="96" cy="96" fill="transparent" r="84" stroke="currentColor" strokeWidth="12" />
              <circle
                className="text-primary transition-all duration-1000"
                cx="96" cy="96"
                fill="transparent"
                r="84"
                stroke="currentColor"
                strokeDasharray="527"
                strokeDashoffset={strokeDashoffset}
                strokeWidth="12"
                style={{ filter: 'drop-shadow(0 0 8px rgba(0, 219, 231, 0.4))' }}
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-[52px] font-bold text-primary leading-none">{targetPct}%</span>
              <span className="text-label-sm font-medium text-on-surface-variant mt-1 uppercase tracking-wider">Achieved</span>
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-body-md text-on-surface font-medium">
              ${netEarnings.toLocaleString(undefined, { maximumFractionDigits: 0 })} / ${monthlyTarget.toLocaleString()}
            </p>
            <p className="text-body-md text-on-surface-variant">8 days remaining in period</p>
          </div>
        </div>

        {/* Performance Trends Bar Chart */}
        <div className="col-span-12 lg:col-span-8 glass-card p-8 rounded-xl">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h4 className="text-headline-md font-bold text-on-surface">Performance Trends</h4>
              <p className="text-body-md text-on-surface-variant mt-1">Weekly progress vs. previous period</p>
            </div>
            <div className="flex gap-2 bg-surface-container/50 border border-white/10 p-1 rounded-lg">
              <button 
                onClick={() => setTimeframe('Daily')}
                className={`px-4 py-1.5 rounded-lg text-label-sm font-medium transition-all ${
                  timeframe === 'Daily'
                    ? 'bg-primary/20 text-primary border border-primary/20'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Daily
              </button>
              <button 
                onClick={() => setTimeframe('Weekly')}
                className={`px-4 py-1.5 rounded-lg text-label-sm font-medium transition-all ${
                  timeframe === 'Weekly'
                    ? 'bg-primary/20 text-primary border border-primary/20'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Weekly
              </button>
            </div>
          </div>

          {/* Dynamic Bar Chart */}
          <div className="flex items-end justify-between h-48 w-full gap-3 pb-2 border-b border-white/5 mb-4">
            {trends.map(({ label, height, val, active }) => (
              <div key={label} className="flex-1 flex flex-col items-center gap-3 animate-fade-in">
                <div
                  className={`w-full rounded-t relative group transition-all duration-500 ${
                    active
                      ? 'bg-primary/40 hover:bg-primary/60 border-t-2 border-primary shadow-[0_0_12px_rgba(0,219,231,0.25)]'
                      : 'bg-primary/10 hover:bg-primary/30'
                  }`}
                  style={{ height }}
                >
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-surface-container-high px-2 py-1 rounded text-[10px] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 border border-white/5">
                    {val}
                  </div>
                </div>
                <span className={`text-[11px] font-medium uppercase ${active ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Deals Table */}
      <section className="glass-card rounded-xl overflow-hidden shadow-sm border border-outline-variant">
        <div className="px-8 py-6 flex justify-between items-center border-b border-outline-variant/30 bg-surface-container-lowest/50">
          <h4 className="text-headline-md font-bold text-on-surface">
            {isAdmin ? 'Latest Company Deals' : 'My Recent Deals'}
          </h4>
          <Link href="/sales" className="text-label-sm font-medium text-primary flex items-center gap-1 hover:underline">
            View All Deals <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-surface-container-low/30">
                <th className="px-8 py-4 text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Client / Project</th>
                <th className="px-8 py-4 text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Value</th>
                <th className="px-8 py-4 text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Status</th>
                <th className="px-8 py-4 text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {recentDeals.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-8 py-6 text-center text-on-surface-variant text-body-md">
                    No deals yet. Click the "+" button below to log your first sale!
                  </td>
                </tr>
              ) : (
                recentDeals.map((deal) => (
                  <tr key={deal.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-8 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">
                          {deal.clientName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-body-md font-medium text-on-surface">{deal.clientName}</p>
                          <p className="text-[12px] text-on-surface-variant">{deal.projectName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-4 text-body-md font-medium text-on-surface">
                      ${deal.netAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="px-8 py-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${
                        deal.projectStatus === 'Completed' ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' :
                        deal.projectStatus === 'Approved' ? 'text-secondary bg-secondary/10 border-secondary/20' :
                        deal.projectStatus === 'Pending' ? 'text-surface-tint bg-surface-tint/10 border-surface-tint/20' :
                        'text-rose-400 bg-rose-400/10 border-rose-400/20'
                      }`}>
                        {deal.projectStatus}
                      </span>
                    </td>
                    <td className="px-8 py-4 text-body-md text-on-surface-variant">{deal.date}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Floating Action Button */}
      <Link
        href="/sales/add"
        className="fixed bottom-8 right-8 bg-gradient-to-tr from-primary-container to-surface-tint text-on-primary flex items-center gap-3 px-6 py-4 rounded-full shadow-[0_0_20px_rgba(0,219,231,0.3)] hover:scale-105 transition-all duration-300 font-bold active:scale-95 z-50 animate-bounce"
      >
        <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>add_circle</span>
        <span className="text-body-md uppercase tracking-widest">New Sale Entry</span>
      </Link>
    </div>
  );
}
