// lib/utils/confetti.ts
import confetti from 'canvas-confetti';

export interface ConfettiOptions {
  particleCount?: number;
  spread?: number;
  gravity?: number;
  scalar?: number;
  ticks?: number;
  colors?: string[];
  useHearts?: boolean;
}

export const triggerConfetti = (
  element: HTMLElement,
  options: ConfettiOptions = {}
) => {
  const {
    particleCount = 20,
    spread = 70,
    gravity = 1.5,
    scalar = 2,
    ticks = 120,
    colors = ['#ff0000', '#ff69b4', '#ff1493', '#dc143c', '#ff1493'],
    useHearts = true,
  } = options;

  const rect = element.getBoundingClientRect();
  const x = (rect.left + rect.width / 2) / window.innerWidth;
  const y = (rect.top + rect.height / 2) / window.innerHeight;

  const config: confetti.Options = {
    particleCount,
    spread,
    origin: { x, y },
    gravity,
    scalar,
    ticks,
  };

  if (useHearts) {
    const heart = confetti.shapeFromPath({
      path: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
    });
    config.shapes = [heart];
  }

  if (colors.length > 0) {
    config.colors = colors;
  }

  confetti(config);
};

// Preset configurations
export const confettiPresets = {
  heart: (element: HTMLElement) =>
    triggerConfetti(element, {
      useHearts: true,
      particleCount: 20,
      colors: ['#ff0000', '#ff69b4', '#ff1493', '#dc143c'],
    }),

  celebration: (element: HTMLElement) =>
    triggerConfetti(element, {
      useHearts: false,
      particleCount: 50,
      spread: 90,
      colors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff'],
    }),

  subtle: (element: HTMLElement) =>
    triggerConfetti(element, {
      useHearts: true,
      particleCount: 10,
      spread: 50,
      gravity: 1.2,
    }),
};
