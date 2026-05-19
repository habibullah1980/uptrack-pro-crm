'use client';

import React, { useState, useEffect } from 'react';
import { getLocalSales, type Sale } from '@/lib/localStorageDb';

export default function ReportsPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [period, setPeriod] = useState('This Month');
  const [salesperson, setSalesperson] = useState('All Members');
  const [salesType, setSalesType] = useState('All Types');
  const [status, setStatus] = useState('All Statuses');

  // Generated Report state
  const [generatedReport, setGeneratedReport] = useState<{
    deals: number;
    gross: number;
    net: number;
    list: Sale[];
  } | null>(null);

  // Success toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setSales(getLocalSales());
  }, []);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleGenerateReport = () => {
    // Filter sales dynamically based on report options!
    const filtered = sales.filter(s => {
      // 1. Filter by sales type
      const matchesType = salesType === 'All Types' ? true : s.salesType === salesType;
      // 2. Filter by status
      const matchesStatus = status === 'All Statuses' ? true : s.projectStatus === status;
      // 3. Filter by salesperson (simulation using salesType categories)
      let matchesPerson = true;
      if (salesperson === 'Julian Rossi') {
        matchesPerson = s.salesType === 'Web Design';
      } else if (salesperson === 'Sarah Jenkins') {
        matchesPerson = s.salesType === 'SEO';
      } else if (salesperson === 'Marcus Thorne') {
        matchesPerson = s.salesType === 'Web Development';
      } else if (salesperson === 'Elena Vance') {
        matchesPerson = s.salesType === '3D Animation';
      }

      return matchesType && matchesStatus && matchesPerson;
    });

    const totalGross = filtered.reduce((sum, s) => sum + s.grossAmount, 0);
    const totalNet = filtered.reduce((sum, s) => sum + s.netAmount, 0);

    setGeneratedReport({
      deals: filtered.length,
      gross: totalGross,
      net: totalNet,
      list: filtered
    });

    triggerToast(`Successfully generated report with ${filtered.length} matching sales records!`);
  };

  const exportData = (format: 'PDF' | 'Excel') => {
    const listToExport = generatedReport ? generatedReport.list : sales;
    if (listToExport.length === 0) {
      triggerToast('No data available to export! Generate a report first.');
      return;
    }

    // Export Excel/CSV logic: generate a CSV downloadable blob!
    const headers = 'ID,Date,Client,Project,Sales Type,Gross,Deduction %,Deduction Amount,Net,Status\n';
    const csvContent = listToExport.map(s => 
      `"${s.id}","${s.date}","${s.clientName}","${s.projectName}","${s.salesType}",${s.grossAmount},${s.deductionPercentage},${s.deductionAmount},${s.netAmount},"${s.projectStatus}"`
    ).join('\n');

    const blob = new Blob([headers + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `uptrack_pro_report_${new Date().toISOString().slice(0, 10)}.${format === 'PDF' ? 'csv' : 'csv'}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    triggerToast(`Exported ${listToExport.length} sales records to UpTrack Pro ${format} format!`);
  };

  return (
    <div className="space-y-8 page-enter relative">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed top-8 right-8 z-50 bg-gradient-to-tr from-surface-tint to-primary text-on-primary px-6 py-4 rounded-xl shadow-[0_0_25px_rgba(0,219,231,0.45)] flex items-center gap-3 font-medium animate-fade-in border border-white/20">
          <span className="material-symbols-outlined text-sm">check_circle</span>
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-[32px] font-bold text-primary leading-[1.2] tracking-[-0.02em]">Reports</h2>
          <p className="text-body-lg text-on-surface-variant mt-1">Export and filter sales data across all time periods.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => exportData('PDF')}
            className="flex items-center gap-2 bg-surface-variant/40 border border-white/10 hover:border-rose-400/40 hover:bg-rose-400/5 px-5 py-2.5 rounded-lg text-body-md font-medium transition-all group"
          >
            <span className="material-symbols-outlined text-rose-400 text-sm">picture_as_pdf</span>
            <span className="text-on-surface group-hover:text-rose-400 transition-colors">Export PDF</span>
          </button>
          <button 
            onClick={() => exportData('Excel')}
            className="flex items-center gap-2 bg-surface-variant/40 border border-white/10 hover:border-emerald-400/40 hover:bg-emerald-400/5 px-5 py-2.5 rounded-lg text-body-md font-medium transition-all group"
          >
            <span className="material-symbols-outlined text-emerald-400 text-sm">table_view</span>
            <span className="text-on-surface group-hover:text-emerald-400 transition-colors">Export Excel</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card p-6 rounded-xl">
        <h4 className="text-body-md font-bold text-on-surface mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-surface-tint text-sm">filter_list</span>
          Report Filters
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="text-label-sm font-medium text-on-surface-variant uppercase">Period</label>
            <select 
              value={period}
              onChange={e => setPeriod(e.target.value)}
              className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-2.5 text-body-md focus:outline-none focus:border-surface-tint transition-all cursor-pointer"
            >
              <option>This Month</option>
              <option>Last Month</option>
              <option>This Quarter</option>
              <option>This Year</option>
              <option>Custom Range</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-label-sm font-medium text-on-surface-variant uppercase">Salesperson</label>
            <select 
              value={salesperson}
              onChange={e => setSalesperson(e.target.value)}
              className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-2.5 text-body-md focus:outline-none focus:border-surface-tint transition-all cursor-pointer"
            >
              <option>All Members</option>
              <option>Julian Rossi</option>
              <option>Sarah Jenkins</option>
              <option>Marcus Thorne</option>
              <option>Elena Vance</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-label-sm font-medium text-on-surface-variant uppercase">Sales Type</label>
            <select 
              value={salesType}
              onChange={e => setSalesType(e.target.value)}
              className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-2.5 text-body-md focus:outline-none focus:border-surface-tint transition-all cursor-pointer"
            >
              <option>All Types</option>
              <option>3D Animation</option>
              <option>2D Animation</option>
              <option>Web Design</option>
              <option>Web Development</option>
              <option>SEO</option>
              <option>Video Editing</option>
              <option>Graphic Design</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-label-sm font-medium text-on-surface-variant uppercase">Status</label>
            <select 
              value={status}
              onChange={e => setStatus(e.target.value)}
              className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-2.5 text-body-md focus:outline-none focus:border-surface-tint transition-all cursor-pointer"
            >
              <option>All Statuses</option>
              <option>Completed</option>
              <option>Approved</option>
              <option>Pending</option>
              <option>Cancelled</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end mt-4">
          <button 
            onClick={handleGenerateReport}
            className="glow-button flex items-center gap-2 bg-gradient-to-r from-surface-tint to-primary-container text-on-primary px-6 py-2.5 rounded-lg font-medium text-body-md hover:opacity-90 transition-all"
          >
            <span className="material-symbols-outlined text-sm">search</span>
            Generate Report
          </button>
        </div>
      </div>

      {/* Generated Report Summary View */}
      {generatedReport && (
        <div className="glass-card p-6 rounded-xl border border-surface-tint/20 animate-fade-in">
          <h4 className="text-headline-md font-bold text-primary mb-6">Generated Report Output</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-surface-container-lowest/30 p-5 rounded-lg border border-white/5">
              <p className="text-label-sm text-on-surface-variant uppercase">Filtered Transactions</p>
              <p className="text-[28px] font-bold text-on-surface mt-1">{generatedReport.deals} Deals</p>
            </div>
            <div className="bg-surface-container-lowest/30 p-5 rounded-lg border border-white/5">
              <p className="text-label-sm text-on-surface-variant uppercase">Filtered Gross Volume</p>
              <p className="text-[28px] font-bold text-on-surface mt-1">${generatedReport.gross.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="bg-surface-container-lowest/30 p-5 rounded-lg border border-white/5">
              <p className="text-label-sm text-on-surface-variant uppercase">Filtered Net Revenue</p>
              <p className="text-[28px] font-bold text-emerald-400 mt-1">${generatedReport.net.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
            </div>
          </div>
        </div>
      )}

      {/* Report Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'Weekly Report', desc: 'Oct 18 – Oct 24, 2026', icon: 'calendar_view_week', deals: 12, revenue: '$142,800', color: 'text-surface-tint', bg: 'bg-surface-tint/10' },
          { title: 'Monthly Report', desc: 'October 2026', icon: 'calendar_month', deals: 48, revenue: '$512,400', color: 'text-secondary', bg: 'bg-secondary/10' },
          { title: 'Yearly Report', desc: 'Full Year 2026', icon: 'event_available', deals: 456, revenue: '$2,482,900', color: 'text-primary', bg: 'bg-primary/10' },
        ].map((r) => (
          <div key={r.title} className="glass-card p-6 rounded-xl neon-hover transition-all duration-300 group cursor-pointer">
            <div className="flex items-start justify-between mb-6">
              <div className={`p-3 ${r.bg} rounded-xl`}>
                <span className={`material-symbols-outlined ${r.color} text-2xl`} style={{ fontVariationSettings: "'FILL' 1" }}>{r.icon}</span>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant group-hover:text-surface-tint transition-colors">open_in_new</span>
            </div>
            <h4 className="text-body-md font-bold text-on-surface mb-1">{r.title}</h4>
            <p className="text-label-sm text-on-surface-variant mb-4">{r.desc}</p>
            <div className="border-t border-white/5 pt-4 flex justify-between">
              <div>
                <p className="text-label-sm text-on-surface-variant">Deals</p>
                <p className="text-body-md font-bold text-on-surface">{r.deals}</p>
              </div>
              <div className="text-right">
                <p className="text-label-sm text-on-surface-variant">Revenue</p>
                <p className={`text-body-md font-bold ${r.color}`}>{r.revenue}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Reports Table */}
      <div className="glass-card rounded-xl overflow-hidden">
        <div className="p-6 border-b border-white/5">
          <h4 className="text-headline-md font-bold text-on-surface">Report History</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-surface-container-lowest/30">
                <th className="px-6 py-4 text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Report Name</th>
                <th className="px-6 py-4 text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Generated By</th>
                <th className="px-6 py-4 text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Format</th>
                <th className="px-6 py-4 text-label-sm font-medium text-on-surface-variant uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {[
                { name: 'Q3 2026 Sales Report', by: 'Alex Sterling', type: 'Quarterly', date: 'Oct 24, 2026', fmt: 'PDF' },
                { name: 'October Week 3 Summary', by: 'Sarah Jenkins', type: 'Weekly', date: 'Oct 21, 2026', fmt: 'Excel' },
                { name: 'Team Performance Sept', by: 'Alex Sterling', type: 'Monthly', date: 'Oct 01, 2026', fmt: 'PDF' },
                { name: '2026 Annual Projection', by: 'Alex Sterling', type: 'Yearly', date: 'Sep 28, 2026', fmt: 'Excel' },
              ].map((r) => (
                <tr key={r.name} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className={`material-symbols-outlined text-sm ${r.fmt === 'PDF' ? 'text-rose-400' : 'text-emerald-400'}`} style={{ fontVariationSettings: "'FILL' 1" }}>
                        {r.fmt === 'PDF' ? 'picture_as_pdf' : 'table_view'}
                      </span>
                      <span className="text-body-md font-medium text-on-surface">{r.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-body-md text-on-surface-variant">{r.by}</td>
                  <td className="px-6 py-4">
                    <span className="text-label-sm font-medium text-surface-tint bg-surface-tint/10 px-2 py-0.5 rounded border border-surface-tint/20">{r.type}</span>
                  </td>
                  <td className="px-6 py-4 text-body-md text-on-surface-variant">{r.date}</td>
                  <td className="px-6 py-4">
                    <span className={`text-label-sm font-medium px-2 py-0.5 rounded ${r.fmt === 'PDF' ? 'text-rose-400 bg-rose-400/10' : 'text-emerald-400 bg-emerald-400/10'}`}>{r.fmt}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => exportData(r.fmt as 'PDF' | 'Excel')}
                      className="text-on-surface-variant hover:text-surface-tint transition-colors"
                    >
                      <span className="material-symbols-outlined text-sm">download</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
