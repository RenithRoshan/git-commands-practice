import React, { useCallback, useEffect, useState } from 'react';
import { isDesktop, isMobile } from 'react-device-detect';

const isClientSide = typeof window !== undefined;

const UseDeviceOrientation = () => {
  const [state, setState] = useState({
    isPortrait: false,
    isLandscape: false,
    orientation: '',
  });

  const handleOrientationChange = useCallback(() => {
    const orientation =
      isClientSide && window.innerWidth > window.innerHeight ? 90 : 0;
    const next = {
      isPortrait: orientation === 0,
      isLandscape: orientation === 90,
      orientation: orientation === 0 ? 'portrait' : 'landscape',
    };
    state.orientation !== next.orientation && setState(next);
  }, [state.orientation]);

  useEffect(() => {
    if (isClientSide) {
      const orientation = window.innerWidth > window.innerHeight ? 90 : 0;
      setState({
        isPortrait: orientation === 0,
        isLandscape: orientation === 90,
        orientation: orientation === 0 ? 'portrait' : 'landscape',
      });
    }
  }, []);

  useEffect(() => {
    if (isClientSide && (isMobile || isDesktop)) {
      handleOrientationChange();
      window.addEventListener('load', handleOrientationChange, false);
      window.addEventListener('resize', handleOrientationChange, false);
    }
    return () => {
      window.removeEventListener('resize', handleOrientationChange, false);
      window.removeEventListener('load', handleOrientationChange, false);
    };
  }, [handleOrientationChange]);
  return state;
};

export { UseDeviceOrientation };

/**
 * REFERENCE:
 * - https://github.com/duskload/react-device-detect/blob/master/src/components/hooks/useOrientationChange.js
 */
