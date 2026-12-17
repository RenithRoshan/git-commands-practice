"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { useState, useEffect } from "react";

const StarRow = ({ rating, size = 14 }) => (
  <div className="flex items-center gap-1">
    {Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        size={size}
        strokeWidth={1.4}
        className={
          i < rating
            ? "text-amber-400 fill-amber-400"
            : "text-gray-300 fill-gray-100"
        }
      />
    ))}
  </div>
);

function ConfettiParticle({ delay, x, color }) {
  return (
    <div
      style={{
        position: "absolute",
        top: "0px",
        left: `${x}%`,
        width: "8px",
        height: "8px",
        backgroundColor: color,
        borderRadius: Math.random() > 0.5 ? "50%" : "0",
        animation: `confettiFall 4s ease-in ${delay}s forwards`,
        opacity: 0,
      }}
    />
  );
}

export function ReviewSuccessDialog({ reviewData, onClose }) {
  const [visible, setVisible] = useState(false);
  const [pointsAnimated, setPointsAnimated] = useState(0);

  const confettiColors = [
    "#FFD700",
    "#FF6B6B",
    "#4ECDC4",
    "#45B7D1",
    "#96CEB4",
    "#FFEAA7",
    "#DDA0DD",
  ];
  const confettiItems = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    delay: Math.random() * 1.5,
    x: Math.random() * 100,
    color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
  }));

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!visible) return;
    let start = 0;
    const end = reviewData.pointsEarned ?? 0;
    const duration = 1500;
    const stepTime = Math.floor(duration / end);
    const counter = setInterval(() => {
      start += 1;
      setPointsAnimated(start);
      if (start >= end) clearInterval(counter);
    }, stepTime);
    return () => clearInterval(counter);
  }, [visible]);

  return (
    <div className="fixed inset-0 z-[1000] bg-black/30 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        className={`relative bg-white w-full max-w-md rounded-2xl shadow-xl px-8 pt-10 pb-8 text-center overflow-hidden transition-all duration-500
      ${visible ? "scale-100 translate-y-0 opacity-100" : "scale-95 translate-y-4 opacity-0"}`}
      >
        {/* Confetti */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {confettiItems.map((p) => (
            <ConfettiParticle
              key={p.id}
              delay={p.delay}
              x={p.x}
              color={p.color}
            />
          ))}
        </div>

        {/* Title */}
        <h2 className="text-2xl font-semibold text-gray-900 mb-1">
          Review Submitted!
        </h2>

        <p className="text-sm text-gray-500 mb-4">
          Thank you for sharing your experience with us
        </p>

        {/* Stars */}
        <div className="flex justify-center gap-1 mb-6">
          <StarRow rating={reviewData.rating} size={26} />
        </div>

        {/* Points Card */}
        <div
          className={`bg-green-50 border border-green-200 rounded-xl py-4 mb-6 transition-all duration-500
        ${visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}
          style={{ transitionDelay: "400ms" }}
        >
          <div className="text-[11px] font-semibold tracking-wider uppercase text-green-600 mb-1">
            Points Earned
          </div>

          <div className="text-2xl font-bold text-green-700">
            +{pointsAnimated}
            <span className="text-sm text-gray-500 ml-1 font-medium">Pts</span>
          </div>
        </div>

        {/* Continue Button */}
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={onClose}
          className="w-full py-3 rounded-xl bg-primary text-white font-medium hover:bg-primary-base transition-colors duration-200 btn-border-remove"
        >
          Continue
        </motion.button>
      </div>
    </div>
  );
}
