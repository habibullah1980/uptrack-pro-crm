'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  getLocalSales, 
  deleteLocalSale, 
  updateLocalSale, 
  updateLocalSaleStatus, 
  getLocalMembers,
  getLocalProfile,
  type Sale, 
  type ProjectStatus 
} from '@/lib/localStorageDb';

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [salerFilter, setSalerFilter] = useState('');
  
  // Current user info
  const [isAdmin, setIsAdmin] = useState(false);
  const [teamMembers, setTeamMembers] = useState<{name: string, role: string}[]>([]);

  // Custom Confirmation Modal state
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Custom Edit Modal state
  const [editingSale, setEditingSale] = useState<Sale | null>(null);
  
  // Edit Form Fields state
  const [editClient, setEditClient] = useState('');
  const [editProject, setEditProject] = useState('');
  const [editType, setEditType] = useState('');
  const [editGross, setEditGross] = useState(0);
  const [editStatus, setEditStatus] = useState<ProjectStatus>('Pending');
  const [editNotes, setEditNotes] = useState('');
  const [editDeductionPct, setEditDeductionPct] = useState(10);
  const [editNet, setEditNet] = useState(0);
  const [editSaler, setEditSaler] = useState('');

  // Hydrate state and Targets
  const [myTarget, setMyTarget] = useState(0);
  const [myAchieved, setMyAchieved] = useState(0);
  const [companyTarget, setCompanyTarget] = useState(0);
  const [companyAchieved, setCompanyAchieved] = useState(0);

  useEffect(() => {
    const loadedSales = getLocalSales();
    setSales(loadedSales);
    
    // Compute targets dynamically
    const members = getLocalMembers();
    const profile = getLocalProfile();
    
    setTeamMembers(members.map(m => ({ name: m.name, role: m.role })));
    setIsAdmin(['Super Admin', 'Admin', 'Sales Head', 'Team Lead', 'Team Lead Upwork'].includes(profile.role));
    
    // Fallback if individual is not found in members DB by name
    const myProfileDB = members.find(m => m.name === profile.name);
    setMyTarget(myProfileDB ? myProfileDB.target : 100000);
    
    // Dynamic Achieved calculation based on actual sales records
    const mySalesAmount = loadedSales.filter(s => s.salerName === profile.name).reduce((sum, s) => sum + s.netAmount, 0);
    setMyAchieved(mySalesAmount);

    const totalTarget = members.reduce((sum, m) => sum + m.target, 0);
    const totalAchieved = loadedSales.reduce((sum, s) => sum + s.netAmount, 0);
    
    setCompanyTarget(totalTarget || 500000);
    setCompanyAchieved(totalAchieved || 0);
  }, []);

  // Update deduction and net whenever Gross or Type changes in the edit modal
  useEffect(() => {
    let percentage = 0;
    const type15 = ['3D Animation', '2D Animation', 'Video Editing'];
    const type10 = ['Web Design', 'Web Development', 'SEO', 'Graphic Design'];

    if (type15.includes(editType)) {
      percentage = 15;
    } else if (type10.includes(editType)) {
      percentage = 10;
    }

    setEditDeductionPct(percentage);
    const deductionVal = (Number(editGross || 0) * percentage) / 100;
    setEditNet(Number(editGross || 0) - deductionVal);
  }, [editType, editGross]);

  const confirmDelete = () => {
    if (deleteId) {
      const updated = deleteLocalSale(deleteId);
      setSales(updated);
      setDeleteId(null);
    }
  };

  const handleEditClick = (sale: Sale) => {
    setEditingSale(sale);
    setEditClient(sale.clientName);
    setEditProject(sale.projectName);
    setEditType(sale.salesType);
    setEditGross(sale.grossAmount);
    setEditStatus(sale.projectStatus);
    setEditNotes(sale.notes || '');
    setEditDeductionPct(sale.deductionPercentage);
    setEditNet(sale.netAmount);
    setEditSaler(sale.salerName || '');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSale) return;

    const deductionAmount = (Number(editGross || 0) * editDeductionPct) / 100;

    const updatedSale: Sale = {
      ...editingSale,
      clientName: editClient,
      projectName: editProject,
      salesType: editType,
      grossAmount: Number(editGross),
      deductionPercentage: editDeductionPct,
      deductionAmount: deductionAmount,
      netAmount: Number(editGross) - deductionAmount,
      projectStatus: editStatus,
      notes: editNotes,
      salerName: editSaler,
    };

    const updatedList = updateLocalSale(updatedSale);
    setSales(updatedList);
    setEditingSale(null);
  };

  const handleStatusChange = (id: string, status: ProjectStatus) => {
    const updated = updateLocalSaleStatus(id, status);
    setSales(updated);
  };

  // Filter sales
  const filteredSales = sales.filter(s => {
    const matchesSearch = 
      s.clientName.toLowerCase().includes(search.toLowerCase()) || 
      s.projectName.toLowerCase().includes(search.toLowerCase()) ||
      s.salesType.toLowerCase().includes(search.toLowerCase());
    
    const matchesStatus = statusFilter ? s.projectStatus === statusFilter : true;
    const matchesSaler = salerFilter ? s.salerName === salerFilter : true;
    
    return matchesSearch && matchesStatus && matchesSaler;
  });

  return (
    <div className="space-y-8 page-enter">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-[32px] font-bold text-primary leading-[1.2] tracking-[-0.02em]">Sales Ledger</h2>
          <p className="text-body-lg text-on-surface-variant mt-2">Comprehensive view of all transactions.</p>
        </div>
        <Link href="/sales/add" className="glow-button flex items-center gap-2 bg-gradient-to-r from-surface-tint to-primary-container text-on-primary px-6 py-2.5 rounded-lg text-body-md font-medium transition-all">
          <span className="material-symbols-outlined text-sm">add</span>
          New Sale
        </Link>
      </div>

      {/* Targets Overview Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Individual Target */}
        <div className="glass-card p-6 rounded-xl flex items-center gap-6 animate-fade-in">
          <div className="relative w-24 h-24 flex-shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle className="text-surface-variant/40" cx="50" cy="50" fill="transparent" r="42" stroke="currentColor" strokeWidth="8" />
              <circle
                className="text-surface-tint transition-all duration-1000"
                cx="50" cy="50" fill="transparent" r="42" stroke="currentColor" strokeWidth="8"
                strokeDasharray="264"
                strokeDashoffset={Math.max(0, 264 - (264 * Math.min((myTarget ? myAchieved / myTarget : 0) * 100, 100)) / 100)}
                style={{ filter: 'drop-shadow(0 0 4px var(--surface-tint))' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-body-md font-bold text-on-surface">{Math.round((myTarget ? myAchieved / myTarget : 0) * 100)}%</span>
            </div>
          </div>
          <div>
            <h4 className="text-label-sm font-medium text-surface-tint uppercase tracking-widest mb-1">My Performance</h4>
            <div className="flex items-baseline gap-2">
              <span className="text-[28px] font-bold text-on-surface">${myAchieved.toLocaleString()}</span>
              <span className="text-body-md text-on-surface-variant">/ ${myTarget.toLocaleString()}</span>
            </div>
            <p className="text-label-sm text-on-surface-variant mt-1">Pending to hit target: <span className="font-bold text-on-surface">${Math.max(0, myTarget - myAchieved).toLocaleString()}</span></p>
          </div>
        </div>

        {/* Company Target */}
        <div className="glass-card p-6 rounded-xl flex items-center gap-6 animate-fade-in" style={{ animationDelay: '100ms' }}>
          <div className="relative w-24 h-24 flex-shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle className="text-surface-variant/40" cx="50" cy="50" fill="transparent" r="42" stroke="currentColor" strokeWidth="8" />
              <circle
                className="text-emerald-400 transition-all duration-1000"
                cx="50" cy="50" fill="transparent" r="42" stroke="currentColor" strokeWidth="8"
                strokeDasharray="264"
                strokeDashoffset={Math.max(0, 264 - (264 * Math.min((companyTarget ? companyAchieved / companyTarget : 0) * 100, 100)) / 100)}
                style={{ filter: 'drop-shadow(0 0 4px #34d399)' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-body-md font-bold text-on-surface">{Math.round((companyTarget ? companyAchieved / companyTarget : 0) * 100)}%</span>
            </div>
          </div>
          <div>
            <h4 className="text-label-sm font-medium text-emerald-400 uppercase tracking-widest mb-1">Company Target</h4>
            <div className="flex items-baseline gap-2">
              <span className="text-[28px] font-bold text-on-surface">${companyAchieved.toLocaleString()}</span>
              <span className="text-body-md text-on-surface-variant">/ ${companyTarget.toLocaleString()}</span>
            </div>
            <p className="text-label-sm text-on-surface-variant mt-1">Pending to hit target: <span className="font-bold text-on-surface">${Math.max(0, companyTarget - companyAchieved).toLocaleString()}</span></p>
          </div>
        </div>
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-surface-container-lowest/30">
          <div className="flex gap-4 w-full md:w-auto">
            <input 
              type="text" 
              placeholder="Search by client or project..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-surface-variant/30 border border-white/10 rounded-lg px-4 py-2 text-body-md min-w-[300px] focus:outline-none focus:border-surface-tint focus:ring-1 focus:ring-surface-tint transition-all"
            />
            <select 
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="bg-surface-variant/30 border border-white/10 rounded-lg px-4 py-2 text-body-md focus:outline-none focus:border-surface-tint transition-all"
            >
              <option value="">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="Approved">Approved</option>
              <option value="Pending">Pending</option>
              <option value="Cancelled">Cancelled</option>
            </select>
            <select 
              value={salerFilter}
              onChange={e => setSalerFilter(e.target.value)}
              className="bg-surface-variant/30 border border-white/10 rounded-lg px-4 py-2 text-body-md focus:outline-none focus:border-surface-tint transition-all max-w-[200px]"
            >
              <option value="">All Salers</option>
              {teamMembers.map(m => (
                <option key={m.name} value={m.name}>{m.name}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse table-fixed min-w-[1000px]">
            <thead>
              <tr className="bg-surface-container-lowest/50">
                <th className="px-4 py-3 text-xs font-medium text-on-surface-variant uppercase tracking-wider w-[11%]">Date</th>
                <th className="px-4 py-3 text-xs font-medium text-on-surface-variant uppercase tracking-wider w-[14%]">Saler</th>
                <th className="px-4 py-3 text-xs font-medium text-on-surface-variant uppercase tracking-wider w-[17%]">Client & Project</th>
                <th className="px-4 py-3 text-xs font-medium text-on-surface-variant uppercase tracking-wider w-[13%]">Sales Type</th>
                <th className="px-4 py-3 text-xs font-medium text-on-surface-variant uppercase tracking-wider w-[12%]">Gross Amount</th>
                <th className="px-4 py-3 text-xs font-medium text-on-surface-variant uppercase tracking-wider w-[12%]">Net Revenue</th>
                <th className="px-4 py-3 text-xs font-medium text-on-surface-variant uppercase tracking-wider w-[11%]">Status</th>
                <th className="px-4 py-3 text-xs font-medium text-on-surface-variant uppercase tracking-wider text-right w-[10%]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-6 text-center text-on-surface-variant text-sm">
                    No sales found. Try clearing filters or click "New Sale" to add a new transaction.
                  </td>
                </tr>
              ) : (
                filteredSales.map(sale => (
                  <tr key={sale.id} className="group transition-all hover:bg-white/5 table-row-hover">
                    <td className="px-4 py-3 text-[13px] text-on-surface-variant truncate">{sale.date}</td>
                    <td className="px-4 py-3 text-[13px] font-medium text-on-surface truncate">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[9px] font-bold border border-primary/20 shrink-0">
                          {(sale.salerName || 'U').slice(0, 2).toUpperCase()}
                        </div>
                        <span className="truncate">{sale.salerName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 overflow-hidden">
                      <p className="text-[13px] font-bold text-on-surface truncate">{sale.clientName}</p>
                      <p className="text-xs text-on-surface-variant truncate">{sale.projectName}</p>
                    </td>
                    <td className="px-4 py-3 text-[13px] text-on-surface truncate">{sale.salesType}</td>
                    <td className="px-4 py-3 text-[13px] text-on-surface-variant truncate">${sale.grossAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td className="px-4 py-3 text-[13px] font-bold text-surface-tint truncate">${sale.netAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td className="px-4 py-3">
                      <select 
                        value={sale.projectStatus}
                        onChange={e => handleStatusChange(sale.id, e.target.value as ProjectStatus)}
                        className={`text-xs font-medium px-2 py-1 rounded bg-transparent border rounded-md focus:outline-none cursor-pointer ${
                          sale.projectStatus === 'Completed' ? 'text-emerald-400 border-emerald-400/20 bg-emerald-400/5' :
                          sale.projectStatus === 'Approved' ? 'text-secondary border-secondary/20 bg-secondary/5' :
                          sale.projectStatus === 'Pending' ? 'text-surface-tint border-surface-tint/20 bg-surface-tint/5' :
                          'text-rose-400 border-rose-400/20 bg-rose-400/5'
                        }`}
                      >
                        <option value="Pending" className="bg-background text-on-background">Pending</option>
                        <option value="Approved" className="bg-background text-on-background">Approved</option>
                        <option value="Completed" className="bg-background text-on-background">Completed</option>
                        <option value="Cancelled" className="bg-background text-on-background">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleEditClick(sale)}
                          className="text-on-surface-variant hover:text-primary p-1.5 rounded hover:bg-primary/10 transition-colors"
                          title="Edit Sale"
                        >
                          <span className="material-symbols-outlined text-sm">edit</span>
                        </button>
                        <button 
                          onClick={() => setDeleteId(sale.id)}
                          className="text-on-surface-variant hover:text-rose-400 p-1.5 rounded hover:bg-rose-400/10 transition-colors"
                          title="Delete Sale"
                        >
                          <span className="material-symbols-outlined text-sm">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 border-t border-white/5 flex justify-between items-center text-on-surface-variant text-label-sm">
          <span>Showing {filteredSales.length} of {sales.length} entries</span>
          <div className="flex gap-2">
            <button className="px-3 py-1 rounded bg-white/5 hover:bg-white/10 transition-colors disabled:opacity-50" disabled>Prev</button>
            <button className="px-3 py-1 rounded bg-surface-tint/20 text-surface-tint font-medium">1</button>
            <button className="px-3 py-1 rounded bg-white/5 hover:bg-white/10 transition-colors" disabled>Next</button>
          </div>
        </div>
      </div>

      {/* Elegant Edit Sale Modal */}
      {editingSale && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveEdit} className="glass-card rounded-xl w-full max-w-2xl shadow-2xl relative overflow-hidden page-enter">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-surface-tint/40 to-transparent" />
            <div className="p-6 border-b border-white/5 flex justify-between items-center">
              <h3 className="text-headline-md font-bold text-on-surface">Update Sales Record</h3>
              <button type="button" onClick={() => setEditingSale(null)} className="text-on-surface-variant hover:text-on-surface transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-label-sm font-medium text-on-surface-variant uppercase">Client Name</label>
                  <input 
                    type="text" 
                    value={editClient}
                    onChange={e => setEditClient(e.target.value)}
                    className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-2.5 text-body-md focus:outline-none focus:border-surface-tint focus:ring-1 focus:ring-surface-tint transition-all"
                    required
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-label-sm font-medium text-on-surface-variant uppercase">Project Name</label>
                  <input 
                    type="text" 
                    value={editProject}
                    onChange={e => setEditProject(e.target.value)}
                    className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-2.5 text-body-md focus:outline-none focus:border-surface-tint focus:ring-1 focus:ring-surface-tint transition-all"
                    required
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-label-sm font-medium text-on-surface-variant uppercase">Saler / Earned By</label>
                  {isAdmin ? (
                    <select 
                      value={editSaler}
                      onChange={e => setEditSaler(e.target.value)}
                      className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-2.5 text-body-md focus:outline-none focus:border-surface-tint transition-all"
                    >
                      {teamMembers.map(m => (
                        <option key={m.name} value={m.name}>{m.name}</option>
                      ))}
                    </select>
                  ) : (
                    <input 
                      type="text" 
                      value={editSaler}
                      disabled
                      className="w-full bg-surface-variant/50 border border-white/5 rounded-lg px-4 py-2.5 text-body-md text-on-surface-variant opacity-70 cursor-not-allowed"
                    />
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-label-sm font-medium text-on-surface-variant uppercase">Sales Type</label>
                  <select 
                    value={editType}
                    onChange={e => setEditType(e.target.value)}
                    className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-2.5 text-body-md focus:outline-none focus:border-surface-tint transition-all"
                  >
                    <option value="3D Animation">3D Animation</option>
                    <option value="2D Animation">2D Animation</option>
                    <option value="Web Design">Web Design</option>
                    <option value="Web Development">Web Development</option>
                    <option value="SEO">SEO</option>
                    <option value="Video Editing">Video Editing</option>
                    <option value="Graphic Design">Graphic Design</option>
                    <option value="Others">Others</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-label-sm font-medium text-on-surface-variant uppercase">Project Status</label>
                  <select 
                    value={editStatus}
                    onChange={e => setEditStatus(e.target.value as ProjectStatus)}
                    className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-2.5 text-body-md focus:outline-none focus:border-surface-tint transition-all"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-label-sm font-medium text-on-surface-variant uppercase">Gross Amount ($)</label>
                  <input 
                    type="number" 
                    value={editGross}
                    onChange={e => setEditGross(Number(e.target.value))}
                    className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-2.5 text-body-md focus:outline-none focus:border-surface-tint focus:ring-1 focus:ring-surface-tint transition-all"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-label-sm font-medium text-on-surface-variant uppercase">Deduction (%)</label>
                  <input 
                    type="number" 
                    value={editDeductionPct}
                    disabled
                    className="w-full bg-surface-variant/50 border border-white/5 rounded-lg px-4 py-2.5 text-body-md text-on-surface-variant opacity-70 cursor-not-allowed"
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-label-sm font-medium text-surface-tint uppercase">Calculated Net Amount ($)</label>
                  <input 
                    type="number" 
                    value={editNet}
                    disabled
                    className="w-full bg-surface-tint/10 border border-surface-tint/30 rounded-lg py-3 px-4 text-[20px] font-bold text-surface-tint cursor-not-allowed"
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-label-sm font-medium text-on-surface-variant uppercase">Notes</label>
                  <textarea 
                    value={editNotes}
                    onChange={e => setEditNotes(e.target.value)}
                    rows={3}
                    className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-2.5 text-body-md focus:outline-none focus:border-surface-tint focus:ring-1 focus:ring-surface-tint transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-white/5 flex justify-end gap-3 bg-surface-container-lowest/20">
              <button 
                type="button" 
                onClick={() => setEditingSale(null)} 
                className="px-5 py-2.5 rounded-lg border border-white/10 text-on-surface-variant hover:text-on-surface hover:bg-white/5 transition-all font-medium text-body-md"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="glow-button px-6 py-2.5 bg-gradient-to-r from-surface-tint to-primary-container text-on-primary rounded-lg font-medium text-body-md hover:opacity-90 transition-all flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-sm">save</span>
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Elegant Custom Confirmation Delete Modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card rounded-xl w-full max-w-md shadow-2xl relative overflow-hidden page-enter">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-rose-400/40 to-transparent" />
            <div className="p-6 border-b border-white/5 flex justify-between items-center">
              <h3 className="text-headline-md font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-rose-400">warning</span>
                Confirm Deletion
              </h3>
              <button type="button" onClick={() => setDeleteId(null)} className="text-on-surface-variant hover:text-on-surface transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="p-6">
              <p className="text-body-md text-on-surface-variant leading-relaxed">
                Are you sure you want to permanently delete this sale transaction from the ledger? This action cannot be undone and will immediately recalculate your dashboard analytics.
              </p>
            </div>

            <div className="p-6 border-t border-white/5 flex justify-end gap-3 bg-surface-container-lowest/20">
              <button 
                type="button" 
                onClick={() => setDeleteId(null)} 
                className="px-5 py-2.5 rounded-lg border border-white/10 text-on-surface-variant hover:text-on-surface hover:bg-white/5 transition-all font-medium text-body-md"
              >
                Cancel
              </button>
              <button 
                type="button" 
                onClick={confirmDelete}
                className="px-6 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-lg font-medium text-body-md transition-all shadow-[0_0_15px_rgba(244,63,94,0.3)]"
              >
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
