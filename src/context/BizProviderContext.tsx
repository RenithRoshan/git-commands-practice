'use client';

import { BizInfo } from '@/types/BizInfo';
import { createContext, useContext, useState, Dispatch, SetStateAction } from 'react';

type BizContextType = {
  bizInfo: BizInfo | null;
  setBizData: Dispatch<SetStateAction<BizInfo | null>>;
};

const BizContext = createContext<BizContextType | null>(null);

export const BizProviderContext = ({ children }: { children: React.ReactNode }) => {
  const [bizInfo, setBizData] = useState<BizInfo | null>(null);

  return (
    <BizContext.Provider value={{ bizInfo, setBizData }}>
      {children}
    </BizContext.Provider>
  );
};

export const useBizData = () => {
  const ctx = useContext(BizContext);
  if (!ctx) throw new Error('useBiz must be used inside BizProvider');
  return ctx;
};