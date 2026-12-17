import { BizMediaProps } from "@/types/BizMediaProps";

  
  export interface SharedModalProps {
    index: number;
    media: BizMediaProps[];
    currentMedia?: BizMediaProps;
    changeMediaId: (newVal: number) => void;
    closeModal: () => void;
    navigation: boolean;
    direction?: number;
    bizId: number
  }
  