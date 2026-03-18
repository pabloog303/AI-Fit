import type { ReactNode } from 'react';

type SectionHeaderProps = {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
};

export const SectionHeader = ({ eyebrow, title, description, actions }: SectionHeaderProps) => (
  <div className="flex flex-col gap-4 border-b border-cyan-300/12 pb-6 lg:flex-row lg:items-end lg:justify-between">
    <div>
      <p className="text-xs uppercase tracking-[0.35em] text-cyan-300/80">{eyebrow}</p>
      <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-white [text-shadow:0_0_24px_rgba(91,240,255,0.22)]">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">{description}</p>
    </div>
    {actions ? <div className="flex items-center gap-3">{actions}</div> : null}
  </div>
);
