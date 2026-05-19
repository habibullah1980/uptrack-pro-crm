'use client';

import React, { useState, useEffect } from 'react';
import { getLocalMembers, saveLocalMembers, getLocalProfile, type Member } from '@/lib/localStorageDb';

const roleColors: Record<string, string> = {
  'Super Admin': 'text-rose-400 bg-rose-400/10 border-rose-400/20',
  Admin: 'text-secondary bg-secondary/10 border-secondary/20',
  'Sales Head': 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  'Team Lead': 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  'Team Lead Upwork': 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  'Team Sales': 'text-surface-tint bg-surface-tint/10 border-surface-tint/20',
  'Senior Bidder': 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  Bidder: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  'Sales Member': 'text-surface-tint bg-surface-tint/10 border-surface-tint/20',
  Other: 'text-on-surface-variant bg-on-surface-variant/10 border-on-surface-variant/20',
};

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState('Sales Member');

  // Custom Delete Confirm state
  const [deleteMemberId, setDeleteMemberId] = useState<string | null>(null);

  // Form states for new member modal
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState('Sales Member');
  const [newTarget, setNewTarget] = useState(100000);

  // Load members from LocalStorage on mount
  const [currentUserPerms, setCurrentUserPerms] = useState<{addMember: boolean, addSales: boolean}>({addMember: false, addSales: false});
  const [isManagement, setIsManagement] = useState(false);

  useEffect(() => {
    const loadedMembers = getLocalMembers();
    setMembers(loadedMembers);
    const profile = getLocalProfile();
    setCurrentUserRole(profile.role);

    const mng = ['Super Admin', 'Admin', 'Team Lead', 'Team Lead Upwork', 'Sales Head'].includes(profile.role);
    setIsManagement(mng);

    const profileDB = loadedMembers.find(m => m.name === profile.name);
    if (profileDB) setCurrentUserPerms(profileDB.permissions);
  }, []);

  const canAddMember = isManagement || currentUserPerms.addMember;

  // Update members and sync to LocalStorage
  const updateMembersState = (updated: Member[]) => {
    setMembers(updated);
    saveLocalMembers(updated);
  };

  const togglePermission = (memberId: string, perm: keyof Member['permissions']) => {
    if (!isManagement) return;
    const updated = members.map(m =>
      m.id === memberId
        ? { ...m, permissions: { ...m.permissions, [perm]: !m.permissions[perm] } }
        : m
    );
    updateMembersState(updated);
  };

  const toggleStatus = (memberId: string) => {
    if (!isManagement) return;
    const updated = members.map(m =>
      m.id === memberId
        ? { ...m, status: (m.status === 'Active' ? 'Inactive' : 'Active') as 'Active' | 'Inactive' }
        : m
    );
    updateMembersState(updated);
  };

  const confirmDeleteMember = () => {
    if (deleteMemberId && isManagement) {
      const updated = members.filter(m => m.id !== deleteMemberId);
      updateMembersState(updated);
      setDeleteMemberId(null);
    }
  };

  const handleRoleChange = (memberId: string, role: string) => {
    if (!isManagement) return;
    const updated = members.map(m =>
      m.id === memberId ? { ...m, role } : m
    );
    updateMembersState(updated);
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName || !newEmail) return;

    const initials = newFullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

    const newMember: Member = {
      id: 'member-' + Math.random().toString(36).substr(2, 9),
      name: newFullName,
      email: newEmail,
      role: newRole,
      avatar: initials || 'U',
      status: 'Active',
      achieved: 0,
      target: Number(newTarget),
      permissions: {
        export: newRole !== 'Sales Member',
        editSales: true,
        viewAll: newRole !== 'Sales Member',
        addMember: ['Super Admin', 'Admin', 'Team Lead', 'Team Lead Upwork', 'Sales Head'].includes(newRole),
        addSales: true,
      }
    };

    updateMembersState([...members, newMember]);
    setShowAddModal(false);

    // Reset fields
    setNewFullName('');
    setNewEmail('');
    setNewRole('Sales Member');
    setNewTarget(100000);
  };

  return (
    <div className="space-y-8 page-enter">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-[32px] font-bold text-primary leading-[1.2] tracking-[-0.02em]">Team Management</h2>
          <p className="text-body-lg text-on-surface-variant mt-1">Manage roles, permissions, and targets for your team.</p>
        </div>
        {canAddMember && (
          <button
            onClick={() => setShowAddModal(true)}
            className="glow-button flex items-center gap-2 bg-gradient-to-r from-surface-tint to-primary-container text-on-primary px-6 py-2.5 rounded-lg font-medium text-body-md hover:opacity-90 transition-all"
          >
            <span className="material-symbols-outlined text-sm">person_add</span>
            Add Member
          </button>
        )}
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Members', value: members.length, icon: 'group', color: 'text-surface-tint', bg: 'bg-surface-tint/10' },
          { label: 'Active', value: members.filter(m => m.status === 'Active').length, icon: 'verified', color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
          { label: 'Admins', value: members.filter(m => m.role === 'Admin' || m.role === 'Super Admin').length, icon: 'admin_panel_settings', color: 'text-secondary', bg: 'bg-secondary/10' },
          { label: 'At Risk', value: members.filter(m => m.target > 0 && (m.achieved / m.target) * 100 < 70).length, icon: 'warning', color: 'text-rose-400', bg: 'bg-rose-400/10' },
        ].map(k => (
          <div key={k.label} className="glass-card p-5 rounded-xl flex items-center gap-4 animate-fade-in">
            <div className={`p-2.5 ${k.bg} rounded-lg`}>
              <span className={`material-symbols-outlined ${k.color}`}>{k.icon}</span>
            </div>
            <div>
              <p className="text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">{k.label}</p>
              <p className="text-headline-md font-bold text-on-surface">{k.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Team Table */}
      <div className="glass-card rounded-xl overflow-hidden">
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <h4 className="text-headline-md font-bold text-on-surface">Team Members</h4>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-surface-container-lowest/30">
                <th className="px-6 py-4 text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Member</th>
                <th className="px-6 py-4 text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Role</th>
                <th className="px-6 py-4 text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Target Progress</th>
                <th className="px-6 py-4 text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Permissions</th>
                <th className="px-6 py-4 text-label-sm font-medium text-on-surface-variant uppercase tracking-wider">Status</th>
                {isManagement && <th className="px-6 py-4 text-label-sm font-medium text-on-surface-variant uppercase tracking-wider text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {members.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-on-surface-variant text-body-md">
                    No team members found. Click "Add Member" to build your sales force.
                  </td>
                </tr>
              ) : (
                members.map(m => {
                  const pct = m.target > 0 ? Math.round((m.achieved / m.target) * 100) : 0;
                  return (
                    <tr key={m.id} className="hover:bg-white/5 transition-colors group table-row-hover">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-surface-tint/30 to-secondary/30 flex items-center justify-center text-on-surface font-bold text-xs border border-white/10">
                            {m.avatar}
                          </div>
                          <div>
                            <p className="text-body-md font-bold text-on-surface">{m.name}</p>
                            <p className="text-label-sm text-on-surface-variant">{m.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {editingId === m.id ? (
                          <select
                            defaultValue={m.role}
                            className="bg-surface-container-lowest border border-surface-tint/30 rounded px-2 py-1 text-body-md text-on-surface focus:outline-none focus:border-surface-tint"
                            onChange={e => handleRoleChange(m.id, e.target.value)}
                          >
                            <option value="Super Admin">Super Admin</option>
                            <option value="Admin">Admin</option>
                            <option value="Sales Head">Sales Head</option>
                            <option value="Team Lead">Team Lead</option>
                            <option value="Team Lead Upwork">Team Lead Upwork</option>
                            <option value="Team Sales">Team Sales</option>
                            <option value="Senior Bidder">Senior Bidder</option>
                            <option value="Bidder">Bidder</option>
                            <option value="Sales Member">Sales Member</option>
                            <option value="Other">Other</option>
                          </select>
                        ) : (
                          <span className={`text-label-sm font-medium px-2 py-1 rounded border ${roleColors[m.role] ?? roleColors['Sales Member']}`}>
                            {m.role}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3 w-40">
                          <div className="flex-1 h-1.5 bg-surface-variant rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${pct >= 70 ? 'bg-surface-tint' : 'bg-rose-400'}`}
                              style={{ width: `${Math.min(pct, 100)}%` }}
                            />
                          </div>
                          <span className="text-label-sm font-medium text-on-surface">{pct}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-1 flex-wrap w-40">
                          {(['export', 'editSales', 'viewAll', 'addMember', 'addSales'] as const).map(perm => (
                            <button
                              key={perm}
                              onClick={() => togglePermission(m.id, perm)}
                              disabled={!isManagement}
                              title={perm === 'addMember' ? 'Add Members' : perm === 'addSales' ? 'Add Sales' : perm === 'export' ? 'Can Export' : perm === 'editSales' ? 'Can Edit Sales' : 'View All Team'}
                              className={`w-7 h-7 rounded-md border transition-all text-[10px] font-bold ${!isManagement ? 'cursor-not-allowed opacity-80' : ''} ${
                                m.permissions[perm]
                                  ? 'bg-surface-tint/20 border-surface-tint/40 text-surface-tint'
                                  : 'bg-surface-variant/30 border-white/10 text-on-surface-variant/40'
                              }`}
                            >
                              {perm === 'export' ? 'EX' : perm === 'editSales' ? 'ES' : perm === 'addMember' ? 'AM' : perm === 'addSales' ? 'AS' : 'VA'}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => toggleStatus(m.id)}
                          disabled={!isManagement}
                          className={`relative w-11 h-6 rounded-full transition-all duration-200 ${!isManagement ? 'cursor-not-allowed' : ''} ${m.status === 'Active' ? 'bg-surface-tint shadow-[0_0_8px_rgba(0,219,231,0.4)]' : 'bg-surface-variant'}`}
                        >
                          <span className={`absolute top-1 w-4 h-4 rounded-full bg-on-primary transition-all duration-200 ${m.status === 'Active' ? 'left-6' : 'left-1'}`} />
                        </button>
                      </td>
                      {isManagement && (
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setEditingId(editingId === m.id ? null : m.id)}
                              className={`p-1.5 rounded-lg transition-all ${editingId === m.id ? 'bg-surface-tint/20 text-surface-tint' : 'text-on-surface-variant hover:text-surface-tint hover:bg-surface-tint/10'}`}
                            >
                              <span className="material-symbols-outlined text-sm">{editingId === m.id ? 'check' : 'edit'}</span>
                            </button>
                            <button
                              onClick={() => setDeleteMemberId(m.id)}
                              className="p-1.5 rounded-lg text-on-surface-variant hover:text-rose-400 hover:bg-rose-400/10 transition-all"
                            >
                              <span className="material-symbols-outlined text-sm">delete</span>
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <form onSubmit={handleAddMember} className="glass-card rounded-xl w-full max-w-md shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-surface-tint/40 to-transparent" />
            <div className="p-6 border-b border-white/5 flex justify-between items-center">
              <h3 className="text-headline-md font-bold text-on-surface">Add Team Member</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-on-surface-variant hover:text-on-surface transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-label-sm font-medium text-on-surface-variant uppercase">Full Name</label>
                <input 
                  type="text" 
                  value={newFullName}
                  onChange={e => setNewFullName(e.target.value)}
                  placeholder="John Doe" 
                  className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-3 text-body-md focus:outline-none focus:border-surface-tint focus:ring-1 focus:ring-surface-tint transition-all" 
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-label-sm font-medium text-on-surface-variant uppercase">Email Address</label>
                <input 
                  type="email" 
                  value={newEmail}
                  onChange={e => setNewEmail(e.target.value)}
                  placeholder="john@company.com" 
                  className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-3 text-body-md focus:outline-none focus:border-surface-tint focus:ring-1 focus:ring-surface-tint transition-all" 
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-label-sm font-medium text-on-surface-variant uppercase">Role</label>
                <select 
                  value={newRole}
                  onChange={e => setNewRole(e.target.value)}
                  className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-3 text-body-md focus:outline-none focus:border-surface-tint transition-all appearance-none"
                >
                  <option value="Super Admin">Super Admin</option>
                  <option value="Admin">Admin</option>
                  <option value="Sales Head">Sales Head</option>
                  <option value="Team Lead">Team Lead</option>
                  <option value="Team Lead Upwork">Team Lead Upwork</option>
                  <option value="Team Sales">Team Sales</option>
                  <option value="Senior Bidder">Senior Bidder</option>
                  <option value="Bidder">Bidder</option>
                  <option value="Sales Member">Sales Member</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-label-sm font-medium text-on-surface-variant uppercase">Monthly Target ($)</label>
                <input 
                  type="number" 
                  value={newTarget}
                  onChange={e => setNewTarget(Number(e.target.value))}
                  placeholder="100000" 
                  className="w-full bg-surface-container-lowest/50 border border-white/10 rounded-lg px-4 py-3 text-body-md focus:outline-none focus:border-surface-tint focus:ring-1 focus:ring-surface-tint transition-all" 
                />
              </div>
            </div>
            <div className="p-6 border-t border-white/5 flex justify-end gap-3 bg-surface-container-lowest/20">
              <button type="button" onClick={() => setShowAddModal(false)} className="px-5 py-2.5 rounded-lg border border-white/10 text-on-surface-variant hover:text-on-surface hover:bg-white/5 transition-all font-medium text-body-md">
                Cancel
              </button>
              <button type="submit" className="glow-button px-6 py-2.5 bg-gradient-to-r from-surface-tint to-primary-container text-on-primary rounded-lg font-medium text-body-md hover:opacity-90 transition-all flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">person_add</span>
                Add Member
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Safe Custom Member Delete Confirmation Modal */}
      {deleteMemberId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="glass-card rounded-xl w-full max-w-md shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-rose-400/40 to-transparent" />
            <div className="p-6 border-b border-white/5 flex justify-between items-center">
              <h3 className="text-headline-md font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-rose-400">warning</span>
                Remove Team Member
              </h3>
              <button type="button" onClick={() => setDeleteMemberId(null)} className="text-on-surface-variant hover:text-on-surface transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="p-6">
              <p className="text-body-md text-on-surface-variant leading-relaxed">
                Are you sure you want to permanently remove this member from the sales team? This will instantly revoke all their platform access privileges and export permissions.
              </p>
            </div>

            <div className="p-6 border-t border-white/5 flex justify-end gap-3 bg-surface-container-lowest/20">
              <button 
                type="button" 
                onClick={() => setDeleteMemberId(null)} 
                className="px-5 py-2.5 rounded-lg border border-white/10 text-on-surface-variant hover:text-on-surface hover:bg-white/5 transition-all font-medium text-body-md"
              >
                Cancel
              </button>
              <button 
                type="button" 
                onClick={confirmDeleteMember}
                className="px-6 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-lg font-medium text-body-md transition-all shadow-[0_0_15px_rgba(244,63,94,0.3)]"
              >
                Remove Member
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
