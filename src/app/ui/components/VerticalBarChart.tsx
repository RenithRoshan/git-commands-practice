import { useState } from 'react';
import { AnalyticsTotals } from "@/app/api/biz/[bizId]/analytics/route";
import { ColorScheme } from "@/types/BizInfo";

interface VerticalBarChartProps {
  totals?: AnalyticsTotals;
  colorScheme: ColorScheme;
}

export const VerticalBarChart = ({ totals, colorScheme }: VerticalBarChartProps) => {
  const [hovered, setHovered] = useState<{ label: string; value: number; x: number; y: number } | null>(null);

  const data = [
    { label: 'Services', value: totals?.servicecc || 0 },
    { label: 'Images', value: totals?.imagecc || 0 },
    { label: 'Reels', value: totals?.reelscc || 0 },
    { label: 'Offers', value: totals?.offercc || 0 },
    { label: 'Groups', value: totals?.groupcc || 0 },
    { label: 'Reviews', value: totals?.reviewcc || 0 },
  ];

  const maxValue = Math.max(...data.map(item => item.value));
  const yAxisSteps = 5;
  const stepValue = Math.ceil(maxValue / yAxisSteps / 100) * 100;
  const yAxisMax = stepValue * yAxisSteps;
  const yAxisLabels = Array.from({ length: yAxisSteps + 1 }, (_, i) => yAxisMax - (i * stepValue));

  return (
    <div className="bg-white rounded-lg">
      <div className="relative">
        <div className="flex gap-2">
          {/* Y-Axis Labels */}
          <div className="flex flex-col justify-between h-80 py-2">
            {yAxisLabels.map((label, idx) => (
              <div key={idx} className="text-xs text-black text-right pr-2 w-12">
                {label.toLocaleString()}
              </div>
            ))}
          </div>

          {/* Chart Area */}
          <div className="flex-1 relative">
            {/* Grid Lines */}
            <div className="absolute inset-0 flex flex-col justify-between py-2">
              {yAxisLabels.map((_, idx) => (
                <div key={idx} className="border-t border-slate-200" />
              ))}
            </div>

            {/* Bars */}
            <div className="relative h-80 border-l flex items-end justify-around gap-4 px-4">
              {data.map((item, idx) => {
                const barHeight = yAxisMax > 0 ? (item.value / yAxisMax) * 100 : 0;
                return (
                  <div
                    key={idx}
                    className="w-12 rounded-t transition-all duration-500 cursor-pointer hover:opacity-90"
                    style={{ height: `${barHeight}%`, backgroundColor: colorScheme.primary }}
                    onMouseEnter={(e) => setHovered({ label: item.label, value: item.value, x: e.clientX, y: e.clientY })}
                    onMouseMove={(e) => setHovered(prev => prev ? { ...prev, x: e.clientX, y: e.clientY } : null)}
                    onMouseLeave={() => setHovered(null)}
                  />
                );
              })}
            </div>

            {/* Tooltip */}
            {hovered && (
              <Tooltip label={hovered.label} value={hovered.value} x={hovered.x} y={hovered.y} />
            )}

            <div className="border-t border-slate-300 mb-2" />
          </div>
        </div>

        {/* X-Axis Labels */}
        <div className="flex ml-[60px]">
          <div className="flex-1 flex justify-around gap-4 px-4 mt-2">
            {data.map((item, idx) => (
              <div key={idx} className="flex-1 text-center">
                <span className="text-sm font-medium text-slate-700">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const Tooltip = ({ label, value, x, y }: { label: string; value: number; x: number; y: number }) => (
  <div
    className="fixed z-50 bg-white shadow-lg border rounded-md px-3 py-2 text-sm pointer-events-none"
    style={{ top: y + 12, left: x + 12 }}
  >
    <div className="text-base font-medium">{label}</div>
    <div className="text-base font-medium text-black">{value.toLocaleString()}</div>
  </div>
);
