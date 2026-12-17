'use client';

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface MotionSectionProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export default function MotionSection({
  children,
  delay = 0,
  className = "",
}: MotionSectionProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.6,
        ease: "easeOut",
        delay,
      }}
      viewport={{ once: true, amount: 0.2 }}
      className={`m-0 p-0 ${className}`}
    >
      {children}
    </motion.section>
  );
}
