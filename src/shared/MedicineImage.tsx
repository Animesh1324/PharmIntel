import React, { useState, useEffect, useRef } from 'react';
import styles from './MedicineImage.module.css';

interface MedicineImageProps {
  medicineName: string;
  imageUrl?: string;
  size?: 'small' | 'medium' | 'large';
  fallbackEmoji?: string;
  onLoad?: () => void;
  onError?: () => void;
}

export function MedicineImage({
  medicineName,
  imageUrl,
  size = 'medium',
  fallbackEmoji = 'Rx',
  onLoad,
  onError,
}: MedicineImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!imgRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry && entry.isIntersecting && imgRef.current && imgRef.current.dataset['src']) {
          imgRef.current.src = imgRef.current.dataset['src'];
          imgRef.current.removeAttribute('data-src');
          observer.unobserve(imgRef.current);
        }
      },
      { rootMargin: '50px' }
    );

    observer.observe(imgRef.current);

    return () => observer.disconnect();
  }, []);

  const handleLoad = () => {
    setIsLoaded(true);
    onLoad?.();
  };

  const handleError = () => {
    setHasError(true);
    onError?.();
  };

  return (
    <div className={`${styles['container']} ${styles[size]}`}>
      {imageUrl && !hasError ? (
        <>
          <img
            ref={imgRef}
            data-src={imageUrl}
            alt={medicineName}
            className={`${styles['image']} ${isLoaded ? styles['loaded'] : ''}`}
            loading="lazy"
            decoding="async"
            onLoad={handleLoad}
            onError={handleError}
          />
          {!isLoaded && <div className={styles['skeleton']} />}
        </>
      ) : (
        <div className={styles['fallback']}>{fallbackEmoji}</div>
      )}
    </div>
  );
}

const MemoMedicineImage = React.memo(MedicineImage);

interface MedicineImageGridProps {
  medicines: Array<{
    id: string;
    name: string;
    imageUrl?: string;
  }>;
  size?: 'small' | 'medium' | 'large';
  maxItems?: number;
}

export function MedicineImageGrid({
  medicines,
  size = 'small',
  maxItems = 6,
}: MedicineImageGridProps) {
  const displayMedicines = medicines.slice(0, maxItems);

  return (
    <div className={styles['grid']}>
      {displayMedicines.map((med) => (
        <div key={med.id} className={styles['gridItem']}>
          <MemoMedicineImage medicineName={med.name} imageUrl={med.imageUrl} size={size} />
          <span className={styles['gridLabel']}>{med.name}</span>
        </div>
      ))}
    </div>
  );
}

interface MedicineImageCarouselProps {
  medicines: Array<{
    id: string;
    name: string;
    imageUrl?: string;
  }>;
}

export function MedicineImageCarousel({ medicines }: MedicineImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (medicines.length === 0) return null;

  const current = medicines[currentIndex];
  const hasMultiple = medicines.length > 1;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? medicines.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === medicines.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className={styles['carousel']}>
      <div className={styles['carouselContent']}>
        {current && (
          <>
            <MedicineImage medicineName={current.name} imageUrl={current.imageUrl} size="large" />
            <div className={styles['carouselLabel']}>{current.name}</div>
          </>
        )}
      </div>

      {hasMultiple && (
        <>
          <button className={styles['carouselButton']} onClick={handlePrev} aria-label="Previous" type="button">
            {'<'}
          </button>
          <button className={styles['carouselButton']} onClick={handleNext} aria-label="Next" type="button">
            {'>'}
          </button>
          <div className={styles['carouselIndicators']}>
            {medicines.map((_, idx) => (
              <button
                key={idx}
                className={`${styles['indicator']} ${idx === currentIndex ? styles['active'] : ''}`}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
                type="button"
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
