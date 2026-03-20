/**
 * Lazy Loading Image Component
 * Uses Intersection Observer API for efficient image loading
 * Fallback support for older browsers
 */

import { useEffect, useRef, useState } from 'react';
import styles from './lazyImage.module.css';

interface LazyImageProps {
  src: string;
  alt: string;
  placeholder?: string;
  className?: string;
  width?: number | string;
  height?: number | string;
  onLoad?: () => void;
  onError?: () => void;
}

/**
 * LazyImage Component
 * Loads images only when they enter the viewport
 */
export function LazyImage({
  src,
  alt,
  placeholder = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23f0f0f0" width="400" height="300"/%3E%3Ctext x="50%" y="50%" text-anchor="middle" dy=".3em" fill="%23999" font-size="16"%3ELoading...%3C/text%3E%3C/svg%3E',
  className = '',
  width,
  height,
  onLoad,
  onError,
}: LazyImageProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!imgRef.current) return;

    // Check if Intersection Observer is supported
    if (!('IntersectionObserver' in window)) {
      // Fallback: load immediately if no IntersectionObserver support
      imgRef.current.src = src;
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target as HTMLImageElement;
            img.src = src;
            observer.unobserve(img);
          }
        });
      },
      {
        rootMargin: '50px', // Start loading 50px before entering viewport
      }
    );

    const currentImage = imgRef.current;
    observer.observe(currentImage);

    return () => {
      observer.unobserve(currentImage);
    };
  }, [src]);

  const handleLoad = () => {
    setIsLoaded(true);
    onLoad?.();
  };

  const handleError = () => {
    onError?.();
  };

  return (
    <img
      ref={imgRef}
      alt={alt}
      src={placeholder}
      width={width}
      height={height}
      className={`${className} ${isLoaded ? styles['image'] : styles['imageLoading']}`}
      onLoad={handleLoad}
      onError={handleError}
      loading="lazy"
    />
  );
}

/**
 * LazyImageWithFallback Component
 * Includes error fallback and retry mechanism
 */
interface LazyImageWithFallbackProps extends LazyImageProps {
  fallbackSrc?: string;
  showRetry?: boolean;
}

export function LazyImageWithFallback({
  src,
  fallbackSrc = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23f5f5f5" width="400" height="300"/%3E%3Ctext x="50%" y="50%" text-anchor="middle" dy=".3em" fill="%23999" font-size="14"%3EImage not available%3C/text%3E%3C/svg%3E',
  ...props
}: LazyImageWithFallbackProps) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [retries, setRetries] = useState(0);
  const maxRetries = 2;

  const handleError = () => {
    if (retries < maxRetries && currentSrc === src) {
      // Retry with same source
      setRetries(retries + 1);
      setTimeout(() => {
        setCurrentSrc(src);
      }, 1000);
    } else {
      // Use fallback
      setCurrentSrc(fallbackSrc);
    }
    props.onError?.();
  };

  return (
    <LazyImage
      {...props}
      src={currentSrc}
      onError={handleError}
    />
  );
}

