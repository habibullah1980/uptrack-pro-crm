'use client';

import React, { useState } from 'react';

type TabType = 'Weekly' | 'Monthly' | 'Yearly';

const dataByTab: Record<TabType, {
  kpis: Array<{ label: string; value: string; change: string; up: boolean; icon: string; color: string; bg: string }>;
  velocityTitle: string;
  velocitySub: string;
  labels: string[];
  points: Array<[number, number]>;
  svgPath: string;
  targetPath: string;
  breakdown: Array<{ label: string; pct: number; color: string }>;
  leaderboard: Array<{ rank: number; name: string; type: string; revenue: string; pct: number; badge: string; color: string }>;
}> = {
  Weekly: {
    kpis: [
      { label: 'Weekly Revenue', value: '$142,800', change: '+14.2%', up: true, icon: 'payments', color: 'text-surface-tint', bg: 'bg-surface-tint/10' },
      { label: 'Avg Deal Size', value: '$11,900', change: '+2.4%', up: true, icon: 'monitoring', color: 'text-secondary', bg: 'bg-secondary/10' },
      { label: 'Win Rate', value: '68.5%', change: '+1.8%', up: true, icon: 'emoji_events', color: 'text-primary', bg: 'bg-primary/10' },
      { label: 'Sales Cycle', value: '10 days', change: '-1 day', up: true, icon: 'schedule', color: 'text-primary-container', bg: 'bg-primary-container/10' },
    ],
    velocityTitle: 'Weekly Revenue Flow',
    velocitySub: 'Daily Rolling Trend',
    labels: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
    points: [[0, 150], [166, 110], [332, 130], [498, 80], [664, 90], [830, 40], [1000, 30]],
    svgPath: 'M0,150 C100,130 150,120 166,110 C200,90 300,140 332,130 C400,120 450,90 498,80 C550,70 600,100 664,90 C700,80 800,50 830,40 C880,30 950,20 1000,30 V200 H0Z',
    targetPath: 'M0,130 C200,110 400,100 600,80 S800,60 1000,50',
    breakdown: [
      { label: 'Web Development', pct: 35, color: 'bg-secondary' },
      { label: 'Web Design', pct: 25, color: 'bg-primary' },
      { label: '3D Animation', pct: 18, color: 'bg-surface-tint' },
      { label: 'SEO', pct: 12, color: 'bg-tertiary-fixed-dim' },
      { label: 'Video Editing', pct: 10, color: 'bg-primary-container' },
    ],
    leaderboard: [
      { rank: 1, name: 'Marcus Thorne', type: 'Web Dev', revenue: '$54,000', pct: 112, badge: '🥇', color: 'text-yellow-400' },
      { rank: 2, name: 'Julian Rossi', type: '3D Animation', revenue: '$38,500', pct: 98, badge: '🥈', color: 'text-slate-300' },
      { rank: 3, name: 'Sarah Jenkins', type: 'SEO', revenue: '$28,200', pct: 85, badge: '🥉', color: 'text-amber-600' },
      { rank: 4, name: 'Elena Vance', type: 'Video Edit', revenue: '$22,100', pct: 70, badge: '4', color: 'text-on-surface-variant' },
    ],
  },
  Monthly: {
    kpis: [
      { label: 'Monthly Revenue', value: '$512,400', change: '+11.8%', up: true, icon: 'payments', color: 'text-surface-tint', bg: 'bg-surface-tint/10' },
      { label: 'Avg Deal Size', value: '$21,350', change: '+5.2%', up: true, icon: 'monitoring', color: 'text-secondary', bg: 'bg-secondary/10' },
      { label: 'Win Rate', value: '74.8%', change: '+3.6%', up: true, icon: 'emoji_events', color: 'text-primary', bg: 'bg-primary/10' },
      { label: 'Sales Cycle', value: '14 days', change: '-2 days', up: true, icon: 'schedule', color: 'text-primary-container', bg: 'bg-primary-container/10' },
    ],
    velocityTitle: 'Revenue Velocity',
    velocitySub: '6-Month Rolling Trend',
    labels: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'],
    points: [[0, 160], [200, 170], [400, 90], [600, 80], [800, 35], [1000, 20]],
    svgPath: 'M0,160 C100,140 200,170 300,120 S500,60 600,80 S800,30 1000,20 V200 H0Z',
    targetPath: 'M0,140 C200,130 400,110 600,100 S800,90 1000,80',
    breakdown: [
      { label: '3D Animation', pct: 32, color: 'bg-surface-tint' },
      { label: 'Web Development', pct: 24, color: 'bg-secondary' },
      { label: 'Web Design', pct: 18, color: 'bg-primary' },
      { label: 'Video Editing', pct: 14, color: 'bg-primary-container' },
      { label: 'SEO', pct: 12, color: 'bg-tertiary-fixed-dim' },
    ],
    leaderboard: [
      { rank: 1, name: 'Julian Rossi', type: '3D Animation', revenue: '$164,200', pct: 104, badge: '🥇', color: 'text-yellow-400' },
      { rank: 2, name: 'Sarah Jenkins', type: 'SEO', revenue: '$118,500', pct: 92, badge: '🥈', color: 'text-slate-300' },
      { rank: 3, name: 'Marcus Thorne', type: 'Web Dev', revenue: '$112,000', pct: 88, badge: '🥉', color: 'text-amber-600' },
      { rank: 4, name: 'Elena Vance', type: 'Video Edit', revenue: '$82,400', pct: 75, badge: '4', color: 'text-on-surface-variant' },
    ],
  },
  Yearly: {
    kpis: [
      { label: 'Annual Revenue', value: '$2,482,900', change: '+18.4%', up: true, icon: 'payments', color: 'text-surface-tint', bg: 'bg-surface-tint/10' },
      { label: 'Avg Deal Size', value: '$48,200', change: '+8.6%', up: true, icon: 'monitoring', color: 'text-secondary', bg: 'bg-secondary/10' },
      { label: 'Win Rate', value: '84.2%', change: '+5.8%', up: true, icon: 'emoji_events', color: 'text-primary', bg: 'bg-primary/10' },
      { label: 'Sales Cycle', value: '19 days', change: '-4 days', up: true, icon: 'schedule', color: 'text-primary-container', bg: 'bg-primary-container/10' },
    ],
    velocityTitle: 'Annual Scaling Performance',
    velocitySub: 'Full Calendar Year Trend',
    labels: ['Q1', 'Q2', 'Q3', 'Q4'],
    points: [[0, 170], [333, 120], [666, 60], [1000, 15]],
    svgPath: 'M0,170 C150,150 250,130 333,120 C450,105 550,75 666,60 C780,45 900,25 1000,15 V200 H0Z',
    targetPath: 'M0,150 C300,120 600,90 1000,60',
    breakdown: [
      { label: '3D Animation', pct: 28, color: 'bg-surface-tint' },
      { label: 'Web Development', pct: 24, color: 'bg-secondary' },
      { label: 'Web Design', pct: 18, color: 'bg-primary' },
      { label: 'Video Editing', pct: 14, color: 'bg-primary-container' },
      { label: 'SEO', pct: 10, color: 'bg-tertiary-fixed-dim' },
      { label: 'Others', pct: 6, color: 'bg-surface-variant' },
    ],
    leaderboard: [
      { rank: 1, name: 'Julian Rossi', type: '3D Animation', revenue: '$482,500', pct: 94, badge: '🥇', color: 'text-yellow-400' },
      { rank: 2, name: 'Sarah Jenkins', type: 'SEO', revenue: '$312,200', pct: 82, badge: '🥈', color: 'text-slate-300' },
      { rank: 3, name: 'Marcus Thorne', type: 'Web Dev', revenue: '$295,000', pct: 78, badge: '🥉', color: 'text-amber-600' },
      { rank: 4, name: 'Elena Vance', type: '3D Anim', revenue: '$218,400', pct: 65, badge: '4', color: 'text-on-surface-variant' },
    ],
  },
};

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState<TabType>('Monthly');

  const current = dataByTab[activeTab];

  return (
    <div className="space-y-8 page-enter">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-[32px] font-bold text-primary leading-[1.2] tracking-[-0.02em]">Global Analytics</h2>
          <p className="text-body-lg text-on-surface-variant mt-1">Real-time revenue intelligence across all channels.</p>
        </div>
        <div className="flex items-center gap-2 bg-surface-container/50 border border-white/10 p-1 rounded-lg">
          {(['Weekly', 'Monthly', 'Yearly'] as TabType[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 rounded-md text-label-sm font-medium transition-all ${
                activeTab === tab 
                  ? 'bg-surface-tint/20 text-surface-tint border border-surface-tint/30 shadow-[0_0_8px_rgba(0,219,231,0.25)]' 
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {current.kpis.map((kpi) => (
          <div key={kpi.label} className="glass-card p-6 rounded-xl neon-hover transition-all duration-300 animate-fade-in">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-2 ${kpi.bg} rounded-lg ${kpi.color}`}>
                <span className="material-symbols-outlined">{kpi.icon}</span>
              </div>
              <span className={`text-label-sm font-medium px-2 py-0.5 rounded flex items-center gap-1 ${kpi.up ? 'text-emerald-400 bg-emerald-400/10' : 'text-rose-400 bg-rose-400/10'}`}>
                {kpi.change}
                <span className="material-symbols-outlined text-xs">{kpi.up ? 'trending_up' : 'trending_down'}</span>
              </span>
            </div>
            <p className="text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">{kpi.label}</p>
            <h3 className="text-headline-md font-bold mt-1 text-on-surface">{kpi.value}</h3>
          </div>
        ))}
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Trend Line Chart */}
        <div className="glass-card p-8 rounded-xl lg:col-span-2">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h4 className="text-headline-md font-bold text-on-surface">{current.velocityTitle}</h4>
              <p className="text-label-sm text-on-surface-variant font-medium mt-1 uppercase">{current.velocitySub}</p>
            </div>
            <div className="flex gap-4 text-label-sm text-on-surface-variant">
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-surface-tint inline-block rounded"></span>Revenue</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-secondary inline-block rounded"></span>Target</span>
            </div>
          </div>
          <div className="relative h-56 w-full bg-surface-container-lowest/30 rounded-lg overflow-hidden">
            {/* Grid Lines */}
            <div className="absolute inset-0 flex flex-col justify-between py-4 px-2 pointer-events-none">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="border-t border-white/5 w-full" />
              ))}
            </div>
            {/* Chart SVG */}
            <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 1000 200">
              <defs>
                <linearGradient id="fillGrad" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#00dbe7" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#00dbe7" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Dynamic Revenue Area */}
              <path key={`area-${activeTab}`} d={current.svgPath} fill="url(#fillGrad)" className="transition-all duration-500" />
              {/* Dynamic Revenue Stroke */}
              <path key={`stroke-${activeTab}`} d={current.svgPath.split(' V200')[0]} fill="none" stroke="#00dbe7" strokeWidth="2.5" strokeLinecap="round" className="transition-all duration-500" />
              {/* Target dashed line */}
              <path key={`target-${activeTab}`} d={current.targetPath} fill="none" stroke="#d1bcff" strokeWidth="1.5" strokeDasharray="8,4" strokeLinecap="round" className="transition-all duration-500" />
              {/* Data Points */}
              {current.points.map(([x, y], i) => (
                <g key={`${activeTab}-pt-${i}`}>
                  <circle cx={x} cy={y} r="4" fill="#00dbe7" />
                  <circle cx={x} cy={y} r="8" fill="#00dbe7" fillOpacity="0.15" />
                </g>
              ))}
            </svg>
            {/* Dynamic Month Labels */}
            <div className="absolute bottom-2 left-0 right-0 flex justify-between px-4 text-label-sm text-on-surface-variant font-medium">
              {current.labels.map(m => <span key={m}>{m}</span>)}
            </div>
          </div>
        </div>

        {/* Sales Type Breakdown */}
        <div className="glass-card p-8 rounded-xl">
          <h4 className="text-headline-md font-bold text-on-surface mb-1">Sales Breakdown</h4>
          <p className="text-label-sm text-on-surface-variant font-medium mb-6 uppercase">By Service Type</p>
          <div className="space-y-4">
            {current.breakdown.map(({ label, pct, color }) => (
              <div key={label} className="animate-fade-in">
                <div className="flex justify-between text-body-md mb-1.5">
                  <span className="text-on-surface font-medium">{label}</span>
                  <span className="text-on-surface-variant font-medium">{pct}%</span>
                </div>
                <div className="h-2 bg-surface-variant rounded-full overflow-hidden">
                  <div className={`h-full ${color} rounded-full transition-all duration-750`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Comparison Bar Chart */}
        <div className="glass-card p-8 rounded-xl">
          <h4 className="text-headline-md font-bold text-on-surface mb-1">Monthly Revenue Comparison</h4>
          <p className="text-label-sm text-on-surface-variant font-medium mb-8 uppercase">2025 vs 2026</p>
          <div className="flex items-end gap-4 h-48">
            {[
              { month: 'Jan', v1: 65, v2: 78 },
              { month: 'Feb', v1: 72, v2: 85 },
              { month: 'Mar', v1: 58, v2: 70 },
              { month: 'Apr', v1: 80, v2: 92 },
              { month: 'May', v1: 68, v2: 88 },
              { month: 'Jun', v1: 90, v2: 100 },
            ].map(({ month, v1, v2 }) => (
              <div key={month} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full flex gap-1 items-end" style={{ height: '160px' }}>
                  <div className="flex-1 bg-secondary/30 hover:bg-secondary/50 transition-colors rounded-t" style={{ height: `${v1}%` }} />
                  <div className="flex-1 bg-surface-tint/50 hover:bg-surface-tint/70 transition-colors rounded-t" style={{ height: `${v2}%` }} />
                </div>
                <span className="text-label-sm text-on-surface-variant font-medium uppercase">{month}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-6 mt-4 text-label-sm">
            <span className="flex items-center gap-2"><span className="w-3 h-2 rounded bg-secondary/60 inline-block"></span>2025</span>
            <span className="flex items-center gap-2"><span className="w-3 h-2 rounded bg-surface-tint/70 inline-block"></span>2026</span>
          </div>
        </div>

        {/* Top Performers Leaderboard */}
        <div className="glass-card rounded-xl overflow-hidden">
          <div className="p-6 border-b border-white/5">
            <h4 className="text-headline-md font-bold text-on-surface">Team Leaderboard</h4>
            <p className="text-label-sm text-on-surface-variant font-medium mt-1 uppercase">{activeTab} Performance</p>
          </div>
          <div className="divide-y divide-white/5">
            {current.leaderboard.map(({ rank, name, type, revenue, pct, badge, color }) => (
              <div key={rank} className="flex items-center gap-4 px-6 py-4 hover:bg-white/5 transition-colors animate-fade-in">
                <span className={`text-xl w-8 text-center font-bold ${color}`}>{badge}</span>
                <div className="flex-1">
                  <p className="text-body-md font-bold text-on-surface">{name}</p>
                  <p className="text-label-sm text-on-surface-variant">{type}</p>
                </div>
                <div className="text-right">
                  <p className="text-body-md font-bold text-surface-tint">{revenue}</p>
                  <p className="text-label-sm text-on-surface-variant">{pct}% of target</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
