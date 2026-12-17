'use client';
import { useState } from "react";
import FQAItem from "./FQAItem";
import { BizInfo, ColorScheme, QnaProps } from "@/types/BizInfo";
import { storeUserAction } from "@/lib/utils/utils";
import { UserActionCode } from "@/types/UserAction";

export default function FQASClient({ 
  bizId, 
  qna, 
  colorScheme,
}: { 
  bizId: number
  qna: QnaProps[]; 
  colorScheme: ColorScheme 
}) {
  const [showMe, setShowMe] = useState<number | null>(null);

  const toggle = (index: number) => {
    storeUserAction(bizId, UserActionCode.FAQ_CC);
    setShowMe(showMe === index ? null : index);
  };

  return (
    <div 
      className="space-y-3"
      role="list"
      aria-label="Frequently Asked Questions"
    >
      {qna.map((qnaItem, index) => (
        <div 
          key={index}
          role="listitem"
          aria-expanded={showMe === index}
        >
          <FQAItem
            open={index === showMe}
            toggle={() => toggle(index)}
            question={qnaItem.question}
            answer={qnaItem.answer}
            colorScheme={colorScheme}
            index={index}
          />
        </div>
      ))}
    </div>
  );
}