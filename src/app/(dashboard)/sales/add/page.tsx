'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { addLocalSale, getLocalProfile, getLocalMembers, type Member } from '@/lib/localStorageDb';

type SalesFormData = {
  clientName: string;
  projectName: string;
  salesType: string;
  grossAmount: number;
  deductionPercentage: number;
  netAmount: number;
  projectStatus: 'Pending' | 'Approved' | 'Completed' | 'Cancelled';
  notes: string;
  salerName: string;
};

export default function AddSalePage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = React.useState<{name: string, role: string}>({ name: 'Alex', role: 'Sales Member' });
  const [teamMembers, setTeamMembers] = React.useState<Member[]>([]);

  const { register, handleSubmit, watch, setValue } = useForm<SalesFormData>({
    defaultValues: {
      salesType: 'Web Development',
      projectStatus: 'Pending',
      grossAmount: 0,
      deductionPercentage: 10,
      netAmount: 0,
      salerName: '',
    }
  });

  React.useEffect(() => {
    const profile = getLocalProfile();
    setCurrentUser({ name: profile.name, role: profile.role });
    setTeamMembers(getLocalMembers());
    setValue('salerName', profile.name);
  }, [setValue]);

  const isAdmin = ['Super Admin', 'Admin', 'Sales Head', 'Team Lead', 'Team Lead Upwork'].includes(currentUser.role);

  const salesType = watch('salesType');
  const grossAmount = watch('grossAmount');

  // Business Logic: Automatically calculate deductions
  useEffect(() => {
    let percentage = 0;
    const type15 = ['3D Animation', '2D Animation', 'Video Editing'];
    const type10 = ['Web Design', 'Web Development', 'SEO', 'Graphic Design'];

    if (type15.includes(salesType)) {
      percentage = 15;
    } else if (type10.includes(salesType)) {
      percentage = 10;
    }

    setValue('deductionPercentage', percentage);

    const deductionAmount = (Number(grossAmount || 0) * percentage) / 100;
    const net = Number(grossAmount || 0) - deductionAmount;
    
    setValue('netAmount', net);
  }, [salesType, grossAmount, setValue]);

  const onSubmit = (data: SalesFormData) => {
    const percentage = data.deductionPercentage;
    const deductionAmount = (Number(data.grossAmount || 0) * percentage) / 100;
    
    addLocalSale({
      clientName: data.clientName,
      projectName: data.projectName,
      salesType: data.salesType,
      grossAmount: Number(data.grossAmount),
      deductionPercentage: percentage,
      deductionAmount: deductionAmount,
      netAmount: Number(data.grossAmount) - deductionAmount,
      projectStatus: data.projectStatus,
      notes: data.notes,
      salerName: data.salerName,
    });

    // Dynamic redirect back to ledger
    router.push('/sales');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 page-enter">
      <div>
        <h2 className="text-[32px] font-bold text-primary leading-[1.2] tracking-[-0.02em]">Add New Sale</h2>
        <p className="text-body-lg text-on-surface-variant mt-1">Record a new transaction and automatically calculate deductions.</p>
      </div>

      <div className="glass-card p-8 rounded-xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-label-sm font-medium text-on-surface-variant uppercase ml-1">Client Name</label>
              <input 
                {...register('clientName', { required: true })}
                className="w-full bg-surface-container-lowest border border-outline/50 dark:border-white/10 rounded-lg py-3 px-4 text-body-md focus:outline-none focus:border-surface-tint focus:ring-1 focus:ring-surface-tint transition-all"
                placeholder="Enter client name"
                required
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-label-sm font-medium text-on-surface-variant uppercase ml-1">Project Name</label>
              <input 
                {...register('projectName', { required: true })}
                className="w-full bg-surface-container-lowest border border-outline/50 dark:border-white/10 rounded-lg py-3 px-4 text-body-md focus:outline-none focus:border-surface-tint focus:ring-1 focus:ring-surface-tint transition-all"
                placeholder="Enter project name"
                required
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-label-sm font-medium text-on-surface-variant uppercase ml-1">Saler / Earned By</label>
              {isAdmin ? (
                <select 
                  {...register('salerName', { required: true })}
                  className="w-full bg-surface-container-lowest border border-outline/50 dark:border-white/10 rounded-lg py-3 px-4 text-body-md focus:outline-none focus:border-surface-tint focus:ring-1 focus:ring-surface-tint transition-all appearance-none"
                >
                  {teamMembers.map(m => (
                    <option key={m.id} value={m.name}>{m.name} ({m.role})</option>
                  ))}
                </select>
              ) : (
                <input 
                  type="text"
                  {...register('salerName')}
                  disabled
                  className="w-full bg-surface-variant/50 border border-white/5 rounded-lg py-3 px-4 text-body-md text-on-surface-variant opacity-70 cursor-not-allowed"
                />
              )}
            </div>

            <div className="space-y-2">
              <label className="text-label-sm font-medium text-on-surface-variant uppercase ml-1">Sales Type</label>
              <select 
                {...register('salesType')}
                className="w-full bg-surface-container-lowest border border-outline/50 dark:border-white/10 rounded-lg py-3 px-4 text-body-md focus:outline-none focus:border-surface-tint focus:ring-1 focus:ring-surface-tint transition-all appearance-none"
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

            <div className="space-y-2">
              <label className="text-label-sm font-medium text-on-surface-variant uppercase ml-1">Project Status</label>
              <select 
                {...register('projectStatus')}
                className="w-full bg-surface-container-lowest border border-outline/50 dark:border-white/10 rounded-lg py-3 px-4 text-body-md focus:outline-none focus:border-surface-tint focus:ring-1 focus:ring-surface-tint transition-all appearance-none"
              >
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-label-sm font-medium text-on-surface-variant uppercase ml-1">Gross Amount ($)</label>
              <input 
                type="number"
                {...register('grossAmount', { required: true, valueAsNumber: true })}
                className="w-full bg-surface-container-lowest border border-outline/50 dark:border-white/10 rounded-lg py-3 px-4 text-body-md focus:outline-none focus:border-surface-tint focus:ring-1 focus:ring-surface-tint transition-all"
                placeholder="0.00"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-label-sm font-medium text-on-surface-variant uppercase ml-1">Deduction Percentage (%)</label>
              <input 
                type="number"
                disabled
                {...register('deductionPercentage')}
                className="w-full bg-surface-variant/50 border border-white/5 rounded-lg py-3 px-4 text-body-md text-on-surface-variant opacity-70 cursor-not-allowed"
              />
              <p className="text-xs text-on-surface-variant/60 ml-1">Auto-calculated based on sales type</p>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-label-sm font-medium text-surface-tint uppercase ml-1">Net Amount ($)</label>
              <input 
                type="number"
                disabled
                {...register('netAmount')}
                className="w-full bg-surface-tint/10 border border-surface-tint/30 rounded-lg py-4 px-4 text-[24px] font-bold text-surface-tint cursor-not-allowed"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-label-sm font-medium text-on-surface-variant uppercase ml-1">Notes</label>
              <textarea 
                {...register('notes')}
                rows={4}
                className="w-full bg-surface-container-lowest border border-outline/50 dark:border-white/10 rounded-lg py-3 px-4 text-body-md focus:outline-none focus:border-surface-tint focus:ring-1 focus:ring-surface-tint transition-all"
                placeholder="Add any additional details here..."
              ></textarea>
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-4 border-t border-white/10">
            <button 
              type="button"
              onClick={() => router.push('/sales')}
              className="px-6 py-3 rounded-lg border border-white/10 text-on-surface-variant hover:text-on-surface hover:bg-white/5 transition-all font-medium text-body-md"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="glow-button bg-gradient-to-r from-surface-tint to-primary-container text-on-primary px-8 py-3 rounded-lg font-medium text-body-md hover:opacity-90 transition-all flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">save</span>
              Save Sale
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
