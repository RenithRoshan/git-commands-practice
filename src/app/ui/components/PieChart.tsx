import { useState } from 'react';

interface PieChartProps {
  calls: number;
  whatsapp: number;
  enquiries: number;
  bookings: number;
}

export const PieChart = ({ calls, whatsapp, enquiries, bookings }: PieChartProps) => {
  const [hovered, setHovered] = useState<{
    label: string;
    value: number;
    percentage: number;
    x: number;
    y: number;
  } | null>(null);

  const totalLeads = calls + whatsapp + enquiries + bookings;

  const segments = [
    { label: "Bookings", value: bookings, color: "#a5b4fc" }, // indigo-300
    { label: "Enquiries", value: enquiries, color: "#fcd34d" }, // amber-300
    { label: "WhatsApp", value: whatsapp, color: "#86efac" }, // green-300
    { label: "Calls", value: calls, color: "#a5b4fc" }, // indigo-300
  ];

  let offset = 0;

  return (
    <div className="relative w-full max-w-sm">
      <svg viewBox="0 0 400 400" className="w-full">
        {totalLeads === 0 ? (
          <text x="200" y="200" textAnchor="middle" className="text-sm fill-slate-400">
            No data
          </text>
        ) : (
          segments.map((seg, idx) => {
            const percent = (seg.value / totalLeads) * 100;
            const dashArray = `${percent * 7.54} 754`;
            const circle = (
              <circle
                key={idx}
                cx="200"
                cy="200"
                r="120"
                fill="none"
                stroke={seg.color}
                strokeWidth="80"
                strokeDasharray={dashArray}
                strokeDashoffset={`-${offset}`}
                transform="rotate(-90 200 200)"
                className="cursor-pointer"
                onMouseEnter={(e) =>
                  setHovered({
                    label: seg.label,
                    value: seg.value,
                    percentage: percent,
                    x: e.clientX,
                    y: e.clientY,
                  })
                }
                onMouseMove={(e) =>
                  setHovered((prev) => prev && { ...prev, x: e.clientX, y: e.clientY })
                }
                onMouseLeave={() => setHovered(null)}
              />
            );
            offset += percent * 7.54;
            return circle;
          })
        )}
      </svg>

      {/* Tooltip */}
      {hovered && (
        <div
          className="fixed z-50 bg-white shadow-lg border rounded-md px-3 py-2 text-sm pointer-events-none"
          style={{ top: hovered.y + 12, left: hovered.x + 12 }}
        >
          <div className="text-base font-medium">{hovered.label}</div>
          <div className="text-base font-medium text-black">
            {hovered.value.toLocaleString()}
          </div>
          <div className="font-semibold text-black">
            {hovered.percentage.toFixed(1)}%
          </div>
        </div>
      )}
    </div>
  );
};