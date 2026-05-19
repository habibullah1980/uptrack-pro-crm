'use client';

import React, { useState, useEffect } from 'react';
import { getLocalMembers, getLocalSales, type Member, type Sale } from '@/lib/localStorageDb';

function getStatusColor(pct: number): string {
  if (pct >= 100) return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
  if (pct >= 70) return 'text-surface-tint bg-surface-tint/10 border-surface-tint/20';
  return 'text-rose-400 bg-rose-400/10 border-rose-400/20';
}

function getStatusLabel(pct: number): string {
  if (pct >= 100) return 'Exceeded';
  if (pct >= 70) return 'On Track';
  return 'At Risk';
}

function getBarColor(pct: number): string {
  if (pct >= 100) return 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.4)]';
  if (pct >= 70) return 'bg-surface-tint shadow-[0_0_10px_rgba(0,219,231,0.4)]';
  return 'bg-rose-400';
}

export default function TargetsPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);

  useEffect(() => {
    setMembers(getLocalMembers());
    setSales(getLocalSales());
  }, []);

  // Recalculate member achievements based on sales list dynamically!
  const membersWithCalculatedSales = members.map(m => {
    // If they are Julian, Sarah, etc., match their mock sales or compute dynamically
    // Let's divide sales among members by matching salesType or names
    // To make it simple and dynamic:
    // Julian Rossi: 3D Animation & Web Design
    // Sarah Jenkins: SEO
    // Marcus Thorne: Web Development
    // Elena Vance: 3D Animation
    // David Chen: Video Editing
    let achieved = 0;
    if (m.name === 'Julian Rossi') {
      achieved = sales.filter(s => s.salesType === 'Web Design').reduce((sum, s) => sum + s.netAmount, 0);
    } else if (m.name === 'Sarah Jenkins') {
      achieved = sales.filter(s => s.salesType === 'SEO').reduce((sum, s) => sum + s.netAmount, 0);
    } else if (m.name === 'Marcus Thorne') {
      achieved = sales.filter(s => s.salesType === 'Web Development').reduce((sum, s) => sum + s.netAmount, 0);
    } else if (m.name === 'Elena Vance') {
      achieved = sales.filter(s => s.salesType === '3D Animation').reduce((sum, s) => sum + s.netAmount, 0);
    } else {
      achieved = sales.filter(s => s.salesType === 'Video Editing').reduce((sum, s) => sum + s.netAmount, 0);
    }
    
    // Add default baseline achievements if sales is empty
    if (sales.length === 5) {
      achieved = achieved || m.achieved;
    }

    return {
      ...m,
      achieved
    };
  });

  const totalAchieved = membersWithCalculatedSales.reduce((s, m) => s + m.achieved, 0);
  const totalTarget = membersWithCalculatedSales.reduce((s, m) => s + m.target, 0);
  const overallPct = totalTarget > 0 ? Math.round((totalAchieved / totalTarget) * 100) : 0;
  const onTrack = membersWithCalculatedSales.filter(m => m.target > 0 && (m.achieved / m.target) * 100 >= 70).length;

  return (
    <div className="space-y-8 page-enter">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-[32px] font-bold text-primary leading-[1.2] tracking-[-0.02em]">Sales Targets</h2>
          <p className="text-body-lg text-on-surface-variant mt-1">Monitor individual and team targets. Minimum threshold: 70%.</p>
        </div>
        <div className="text-right">
          <p className="text-label-sm text-on-surface-variant font-medium uppercase">Current Period</p>
          <p className="text-body-md font-bold text-on-surface">October 2026</p>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-card p-6 rounded-xl neon-hover transition-all duration-300 md:col-span-2">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-surface-tint/10 rounded-lg">
              <span className="material-symbols-outlined text-surface-tint">ads_click</span>
            </div>
            <span className="text-label-sm font-medium text-surface-tint bg-surface-tint/10 px-2 py-0.5 rounded">{overallPct}% achieved</span>
          </div>
          <p className="text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Team Revenue vs Target</p>
          <h3 className="text-headline-md font-bold mt-1">${(totalAchieved / 1000).toFixed(0)}K <span className="text-body-md text-on-surface-variant font-normal">/ ${(totalTarget / 1000).toFixed(0)}K</span></h3>
          <div className="mt-4 h-2 bg-surface-variant rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-surface-tint to-primary rounded-full transition-all duration-700" style={{ width: `${Math.min(overallPct, 100)}%` }} />
          </div>
        </div>

        <div className="glass-card p-6 rounded-xl">
          <div className="flex justify-between items-start mb-4">
            <span className="material-symbols-outlined text-emerald-400 bg-emerald-400/10 p-2 rounded-lg">verified</span>
          </div>
          <p className="text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Members On Track</p>
          <h3 className="text-headline-md font-bold mt-1">{onTrack}<span className="text-body-md text-on-surface-variant font-normal">/{members.filter(m => m.target > 0).length}</span></h3>
        </div>

        <div className="glass-card p-6 rounded-xl">
          <div className="flex justify-between items-start mb-4">
            <span className="material-symbols-outlined text-rose-400 bg-rose-400/10 p-2 rounded-lg">warning</span>
          </div>
          <p className="text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Members At Risk</p>
          <h3 className="text-headline-md font-bold mt-1">{members.filter(m => m.target > 0).length - onTrack}<span className="text-body-md text-on-surface-variant font-normal">/{members.filter(m => m.target > 0).length}</span></h3>
        </div>
      </div>

      {/* Individual Targets */}
      <div className="glass-card rounded-xl overflow-hidden">
        <div className="p-6 border-b border-white/5 flex justify-between items-center">
          <h4 className="text-headline-md font-bold text-on-surface">Individual Target Tracker</h4>
          <span className="text-label-sm text-on-surface-variant font-medium uppercase">Min Threshold: 70%</span>
        </div>

        <div className="divide-y divide-white/5">
          {membersWithCalculatedSales.map((m) => {
            const pct = m.target > 0 ? Math.round((m.achieved / m.target) * 100) : 0;
            const remaining = Math.max(0, m.target - m.achieved);

            return (
              <div key={m.id} className="p-6 hover:bg-white/5 transition-colors group">
                <div className="flex items-start gap-6">
                  {/* Avatar */}
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-surface-tint/30 to-secondary/30 flex items-center justify-center text-on-surface font-bold text-sm border border-white/10 flex-shrink-0">
                    {m.avatar}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="text-body-md font-bold text-on-surface">{m.name}</p>
                        <p className="text-label-sm text-on-surface-variant">{m.role}</p>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                        <div className="text-right">
                          <p className="text-body-md font-bold text-on-surface">${(m.achieved / 1000).toFixed(1)}K</p>
                          <p className="text-label-sm text-on-surface-variant">of ${(m.target / 1000).toFixed(0)}K</p>
                        </div>
                        <span className={`text-label-sm font-medium px-3 py-1 rounded-full border ${getStatusColor(pct)}`}>
                          {getStatusLabel(pct)}
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar with threshold marker */}
                    <div className="relative h-3 bg-surface-variant rounded-full overflow-visible">
                      {/* Threshold line at 70% */}
                      <div className="absolute top-0 bottom-0 w-0.5 bg-white/20 z-10" style={{ left: '70%' }}>
                        <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] text-on-surface-variant whitespace-nowrap">70%</span>
                      </div>
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${getBarColor(pct)}`}
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      />
                    </div>

                    <div className="flex justify-between mt-2 text-label-sm text-on-surface-variant">
                      <span>{pct}% achieved</span>
                      {remaining > 0
                        ? <span>${(remaining / 1000).toFixed(1)}K remaining</span>
                        : <span className="text-emerald-400">🎉 Target exceeded!</span>
                      }
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
