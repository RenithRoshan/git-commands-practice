import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Trophy } from 'lucide-react';

interface SummaryData {
  todayLeadsCount: number;
  totalLeads: number;
  totalPipelineValue: number;
  wonValue: number;
  statusBreakdown: Record<string, number>;
  topStylist?: { name: string; value: number } | null;
}

interface SummaryChartProps {
  data: SummaryData;
}

const COLORS = ['#3b82f6', '#eab308', '#a855f7', '#22c55e', '#ef4444'];

const SummaryChart: React.FC<SummaryChartProps> = ({ data }) => {
  const chartData = Object.entries(data.statusBreakdown).map(([name, value]) => ({
    name,
    value,
  }));

  return (
    <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 w-full animate-fade-in-up">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-slate-800">Daily Pulse</h3>
        <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
          {new Date().toLocaleDateString()}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-1">New Leads</p>
            <p className="text-3xl font-bold text-slate-900">{data.todayLeadsCount}</p>
        </div>
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-1">Pipeline</p>
            <p className="text-3xl font-bold text-slate-900">${(data.totalPipelineValue / 1000).toFixed(1)}k</p>
        </div>
      </div>

      {data.topStylist && (
        <div className="mb-6 p-4 bg-gradient-to-r from-violet-50 to-purple-50 rounded-2xl border border-violet-100 flex items-center gap-3">
          <div className="bg-white p-2 rounded-full shadow-sm text-yellow-500">
            <Trophy size={20} />
          </div>
          <div>
            <p className="text-[10px] text-violet-500 uppercase font-bold tracking-wider">Top Stylist</p>
            <p className="text-sm font-bold text-slate-800">
              {data.topStylist.name} <span className="text-slate-500 font-normal">(${data.topStylist.value.toLocaleString()})</span>
            </p>
          </div>
        </div>
      )}

      <div className="h-48 w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center">
                <p className="text-xs text-slate-400 font-medium">Total</p>
                <p className="text-2xl font-bold text-slate-800">{data.totalLeads}</p>
            </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 justify-center">
        {chartData.map((entry, index) => (
            <div key={entry.name} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                <span className="text-xs text-slate-600 font-medium">{entry.name}</span>
            </div>
        ))}
      </div>
    </div>
  );
};

export default SummaryChart;