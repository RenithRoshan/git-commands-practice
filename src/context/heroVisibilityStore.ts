import create from "zustand";

interface HeroVisibilityState {
  isHeroVisible: boolean;
  setHeroVisible: (visible: boolean) => void;
}

export const useHeroVisibility = create<HeroVisibilityState>((set) => ({
  isHeroVisible: true,
  setHeroVisible: (visible) => set({ isHeroVisible: visible }),
}));