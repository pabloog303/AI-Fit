import { useMemo, useState } from 'react';

export type WeeklyTrainingDay = {
  day: string;
  shortLabel: string;
  workout: string;
  focus: string;
  status: 'done' | 'upcoming' | 'rest';
  time: string;
};

type WeeklyCalendarProps = {
  days: WeeklyTrainingDay[];
  onSelectDay?: (day: WeeklyTrainingDay) => void;
};

const statusStyles: Record<WeeklyTrainingDay['status'], string> = {
  done: 'border-cyan-300/24 bg-cyan-400/10 text-cyan-100',
  upcoming: 'border-fuchsia-400/24 bg-fuchsia-500/10 text-fuchsia-100',
  rest: 'border-yellow-300/20 bg-yellow-300/8 text-yellow-100',
};

const statusLabels: Record<WeeklyTrainingDay['status'], string> = {
  done: 'Completado',
  upcoming: 'Programado',
  rest: 'Recuperación',
};

export const WeeklyCalendar = ({ days, onSelectDay }: WeeklyCalendarProps) => {
  const [selectedDay, setSelectedDay] = useState(days[0]?.day ?? '');

  const activeDay = useMemo(
    () => days.find((item) => item.day === selectedDay) ?? days[0],
    [days, selectedDay],
  );

  const handleSelectDay = (day: WeeklyTrainingDay) => {
    setSelectedDay(day.day);
    onSelectDay?.(day);
  };

  if (!activeDay) {
    return null;
  }

  return (
    <section className="rounded-[28px] border border-cyan-300/14 bg-[#0a1222]/78 p-6 shadow-[0_20px_70px_rgba(0,0,0,0.24),0_0_32px_rgba(91,240,255,0.05)] backdrop-blur-xl">
      <div className="flex flex-col gap-2 border-b border-cyan-300/12 pb-5">
        <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/80">Weekly calendar</p>
        <h3 className="font-display text-2xl font-semibold text-white">Calendario semanal</h3>
        <p className="text-sm leading-6 text-slate-300">
          Selecciona un día para revisar el entrenamiento programado y mantener una visión clara de tu microciclo.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        {days.map((item) => {
          const isSelected = item.day === activeDay.day;

          return (
            <button
              key={item.day}
              type="button"
              onClick={() => handleSelectDay(item)}
              className={[
                'group rounded-3xl border px-4 py-4 text-left transition duration-300',
                isSelected
                  ? 'border-cyan-300/26 bg-cyan-400/10 shadow-[0_10px_30px_rgba(91,240,255,0.14)]'
                  : 'border-cyan-300/10 bg-[#0d1628] hover:-translate-y-0.5 hover:border-fuchsia-400/16 hover:bg-fuchsia-500/[0.05]',
              ].join(' ')}
            >
              <p className="text-xs uppercase tracking-[0.25em] text-slate-500">{item.shortLabel}</p>
              <h4 className="font-display mt-3 text-base font-semibold text-white">{item.day}</h4>
              <p className="mt-2 text-sm text-slate-300">{item.workout}</p>
            </button>
          );
        })}
      </div>

      <div className="mt-6 rounded-3xl border border-fuchsia-400/12 bg-[#120d20] p-5 transition duration-300 shadow-[0_0_28px_rgba(217,70,239,0.05)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm text-slate-400">Día seleccionado</p>
            <h4 className="font-display mt-2 text-2xl font-semibold text-white">{activeDay.day}</h4>
            <p className="mt-2 text-sm leading-6 text-slate-300">{activeDay.focus}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <span className={['rounded-full border px-3 py-1 text-xs uppercase tracking-[0.2em]', statusStyles[activeDay.status]].join(' ')}>
              {statusLabels[activeDay.status]}
            </span>
            <span className="rounded-full border border-cyan-300/14 px-3 py-1 text-xs uppercase tracking-[0.2em] text-cyan-100">
              {activeDay.time}
            </span>
          </div>
        </div>

        <div className="mt-5 rounded-3xl border border-cyan-300/10 bg-cyan-400/[0.04] p-5">
          <p className="text-sm text-slate-400">Entrenamiento</p>
          <p className="font-display mt-2 text-xl font-semibold text-white">{activeDay.workout}</p>
        </div>
      </div>
    </section>
  );
};