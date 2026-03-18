import type { PlanCardItem } from '../../services/generatePlanService';

type PlanCardProps = {
  title: string;
  eyebrow: string;
  items: PlanCardItem[];
  emptyMessage?: string;
};

export const PlanCard = ({ title, eyebrow, items, emptyMessage = 'Sin datos disponibles todavía.' }: PlanCardProps) => {
  return (
    <article className="rounded-[28px] border border-cyan-300/14 bg-[#0a1222]/78 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.24),0_0_32px_rgba(91,240,255,0.06)] backdrop-blur-xl">
      <div className="border-b border-cyan-300/12 pb-5">
        <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/80">{eyebrow}</p>
        <h3 className="mt-3 text-2xl font-semibold text-white">{title}</h3>
      </div>

      {items.length ? (
        <div className="mt-5 space-y-4">
          {items.map((item) => (
            <div key={`${title}-${item.title}`} className="rounded-3xl border border-fuchsia-400/12 bg-[#10182d] p-5 shadow-[0_0_24px_rgba(217,70,239,0.05)]">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h4 className="text-lg font-medium text-white">{item.title}</h4>
                  {item.subtitle ? <p className="mt-1 text-sm text-cyan-200">{item.subtitle}</p> : null}
                </div>
              </div>

              {item.details?.length ? (
                <ul className="mt-4 space-y-2 text-sm leading-6 text-slate-200">
                  {item.details.map((detail) => (
                    <li key={detail} className="rounded-2xl border border-cyan-300/10 bg-cyan-400/[0.04] px-4 py-3">
                      {detail}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-3xl border border-dashed border-cyan-300/12 bg-[#10182d] px-5 py-6 text-sm text-slate-400">
          {emptyMessage}
        </div>
      )}
    </article>
  );
};