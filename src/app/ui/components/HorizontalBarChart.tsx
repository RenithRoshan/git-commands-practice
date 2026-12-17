import { useState } from 'react';
import { AnalyticsTotals } from "@/app/api/biz/[bizId]/analytics/route";
import { ColorScheme } from "@/types/BizInfo";

interface HorizontalBarChartProps {
  totals?: AnalyticsTotals;
  colorScheme: ColorScheme;
}

export const HorizontalBarChart = ({ totals, colorScheme }: HorizontalBarChartProps) => {
  const [hovered, setHovered] = useState<{ label: string; value: number; x: number; y: number } | null>(null);

  const data = [
    { label: 'Search', value: totals?.matched || 0, opacity: 0.4 },
    { label: 'Views', value: totals?.visit || 0, opacity: 0.6 },
    { label: 'Enquiries', value: totals?.enqSubmit || 0, opacity: 0.8 },
    { label: 'Bookings', value: totals?.bookSubmit || 0, opacity: 1.0 },
  ];

  const maxValue = Math.max(...data.map(item => item.value));
  const xAxisSteps = 6;
  const stepValue = Math.ceil(maxValue / xAxisSteps / 100) * 100;
  const xAxisMax = stepValue * xAxisSteps;
  const xAxisLabels = Array.from({ length: xAxisSteps + 1 }, (_, i) => i * stepValue);

  return (
    <div className="w-full h-full bg-white rounded-lg">
      <div className="relative">
        <div className="flex">
          {/* Y-Axis Labels */}
          <div className="flex flex-col justify-around pr-4 py-4">
            {data.map((item, idx) => (
              <div key={idx} className="h-12 flex items-center">
                <span className="text-sm text-black">{item.label}</span>
              </div>
            ))}
          </div>

          {/* Chart Area */}
          <div className="flex-1 relative">
            {/* Grid Lines */}
            <div className="absolute inset-0 flex justify-between">
              {xAxisLabels.map((_, idx) => (
                <div key={idx} className="border-l border-slate-200 h-full" />
              ))}
            </div>

            {/* Bars */}
            <div className="relative space-y-4 py-4">
              {data.map((item, idx) => {
                const barWidth = xAxisMax > 0 ? (item.value / xAxisMax) * 100 : 0;
                return (
                  <div key={idx} className="h-12 relative">
                    <div
                      className="h-full rounded-r transition-all duration-500 cursor-pointer"
                      style={{
                        width: `${barWidth}%`,
                        backgroundColor: colorScheme.primary,
                        opacity: item.opacity
                      }}
                      onMouseEnter={(e) => setHovered({ label: item.label, value: item.value, x: e.clientX, y: e.clientY })}
                      onMouseMove={(e) => setHovered(prev => prev && { ...prev, x: e.clientX, y: e.clientY })}
                      onMouseLeave={() => setHovered(null)}
                    />
                  </div>
                );
              })}
            </div>

            {/* Tooltip */}
            {hovered && (
              <Tooltip label={hovered.label} value={hovered.value} x={hovered.x} y={hovered.y} />
            )}

            <div className="border-t border-slate-300" />
          </div>
        </div>

        {/* X-Axis Labels */}
        <div className="flex ml-[100px]">
          <div className="flex-1 flex justify-between">
            {xAxisLabels.map((label, idx) => (
              <div key={idx} className="text-xs text-black -ml-3">
                {label.toLocaleString()}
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
