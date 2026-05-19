import React from 'react';

export default function GenericPlaceholder({ title, description }: { title: string, description: string }) {
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-[32px] font-bold text-primary leading-[1.2] tracking-[-0.02em]">{title}</h2>
          <p className="text-body-lg text-on-surface-variant mt-2">{description}</p>
        </div>
      </div>
      <div className="glass-card rounded-xl p-16 flex flex-col items-center justify-center text-center min-h-[400px]">
        <div className="w-16 h-16 bg-surface-tint/10 rounded-full flex items-center justify-center mb-6">
          <span className="material-symbols-outlined text-surface-tint text-3xl">construction</span>
        </div>
        <h3 className="text-headline-md font-bold text-on-surface mb-2">Module in Development</h3>
        <p className="text-body-md text-on-surface-variant max-w-md">This feature is currently being integrated into the new UpTrack Pro platform. Check back soon for updates.</p>
      </div>
    </div>
  );
}
