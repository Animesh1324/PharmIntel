import { useState } from 'react';

/**
 * Hook for grouping multiple image loading states.
 */
export function useLazyImages(imageCount: number) {
  const [loadedCount, setLoadedCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);

  const handleImageLoad = () => {
    setLoadedCount((prev) => Math.min(prev + 1, imageCount));
  };

  const handleImageError = () => {
    setErrorCount((prev) => prev + 1);
  };

  const isAllLoaded = loadedCount === imageCount;
  const hasAnyError = errorCount > 0;
  const loadProgress = imageCount > 0 ? Math.round((loadedCount / imageCount) * 100) : 100;

  return {
    onLoad: handleImageLoad,
    onError: handleImageError,
    isAllLoaded,
    hasAnyError,
    loadedCount,
    errorCount,
    loadProgress,
  };
}
