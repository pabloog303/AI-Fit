import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export type ProgressPoint = {
  week: string;
  weight: number;
};

type ProgressChartCardProps = {
  title: string;
  subtitle: string;
  data: ProgressPoint[];
};

export const ProgressChartCard = ({ title, subtitle, data }: ProgressChartCardProps) => {
  return (
    <section className="rounded-[28px] border border-cyan-300/14 bg-[#0a1222]/78 p-6 shadow-[0_20px_70px_rgba(0,0,0,0.24),0_0_32px_rgba(91,240,255,0.05)] backdrop-blur-xl">
      <div className="flex flex-col gap-2 border-b border-cyan-300/12 pb-5">
        <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/80">Weight tracking</p>
        <h3 className="font-display text-2xl font-semibold text-white">{title}</h3>
        <p className="text-sm leading-6 text-slate-300">{subtitle}</p>
      </div>

      <div className="mt-6 h-[320px] rounded-3xl border border-cyan-300/12 bg-[#08101f] p-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 12, right: 12, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="weightFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00f0ff" stopOpacity={0.32} />
                <stop offset="55%" stopColor="#7a00ff" stopOpacity={0.16} />
                <stop offset="100%" stopColor="#00f0ff" stopOpacity={0.03} />
              </linearGradient>
            </defs>

            <CartesianGrid stroke="rgba(91,240,255,0.10)" strokeDasharray="4 4" vertical={false} />
            <XAxis
              dataKey="week"
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#94a3b8', fontSize: 12 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              domain={['dataMin - 1', 'dataMax + 1']}
            />
            <Tooltip
              cursor={{ stroke: 'rgba(0,240,255,0.3)', strokeWidth: 1 }}
              contentStyle={{
                backgroundColor: '#08101f',
                border: '1px solid rgba(91,240,255,0.16)',
                borderRadius: '18px',
                color: '#eef5ff',
                boxShadow: '0 0 24px rgba(91,240,255,0.08)',
              }}
              labelStyle={{ color: '#94a3b8' }}
            />
            <Area
              type="monotone"
              dataKey="weight"
              stroke="#00f0ff"
              strokeWidth={3}
              fill="url(#weightFill)"
              animationDuration={950}
              animationEasing="ease-out"
              activeDot={{ r: 5, fill: '#ff007a', stroke: '#08101f', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};