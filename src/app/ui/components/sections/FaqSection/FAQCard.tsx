import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ColorScheme } from "@/types/BizInfo";

interface FAQCardProps {
  question: string;
  answer: string;
  colorScheme: ColorScheme;
  open: boolean;
  toggle: () => void;
}

export default function FAQCard({
  question,
  answer,
  colorScheme,
  open,
  toggle,       
}: FAQCardProps) {

  const safeId = question
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return (
    <div className="w-full">

      <h3
        id={`faq-question-${safeId}`}
        onClick={toggle}
        className={`
          w-full flex justify-between items-center px-4 py-2 text-left
          transition-colors duration-200 cursor-pointer
          ${open ? "rounded-t-xl" : "default-radius"} btn-border-remove
        `}
        style={{
          backgroundColor: open
            ? `${colorScheme.primaryBg}`
            : `${colorScheme.cardBg}`,
        }}
        aria-expanded={open}
        aria-controls={`faq-answer-${safeId}`}
        tabIndex={0}
        role="button"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggle();
          }
        }}
        itemProp="name"
        aria-label={`Question: ${question} – ${open ? "expanded" : "collapsed"}`}
      >
        <span className="text-base font-semibold py-2 pr-4"
        style={{
          color: open ? colorScheme.onPrimaryMidTone : colorScheme.onCard
        }}
        >
          {question}
        </span>

        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.25 }}
          className={`w-8 h-8 flex items-center justify-center rounded-full border border-gray-300 flex-shrink-0`}
          style={{
            backgroundColor: open
              ? `${colorScheme.primaryLight}`
              : `${colorScheme.background}`,
            color: open
              ? `${colorScheme.background}`
              : `${colorScheme.primaryLight}`,
          }}
          aria-hidden="true"
        >
          <span className="text-sm">{open ? "−" : "+"}</span>
        </motion.div>
      </h3>


      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
            id={`faq-answer-${safeId}`}
            itemProp="acceptedAnswer"
            itemScope
            itemType="https://schema.org/Answer"
          >
            <div
              className="px-4 py-4 text-gray-600 p-2 text-[15px] leading-relaxed"
              itemProp="text"
            >
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}