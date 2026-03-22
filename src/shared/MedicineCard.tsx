import React from 'react';
import { MedicineImage } from './MedicineImage';
import { RatingStars } from './Ratings';
import styles from './MedicineCard.module.css';

interface MedicineCardData {
  id: string | number;
  name: string;
  category?: string;
  manufacturer?: string;
  segment?: 'OTC' | 'Rx';
  rating?: number;
  reviewCount?: number;
  imageUrl?: string;
  price?: number;
  inStock?: boolean;
  uses?: string[];
  isTrending?: boolean;
}

interface MedicineCardProps {
  medicine: MedicineCardData;
  size?: 'compact' | 'standard' | 'expanded';
  onCompare?: () => void;
  onAddFavorite?: () => void;
  onViewDetails?: () => void;
  isFavorite?: boolean;
}

export function MedicineCard({
  medicine,
  size = 'standard',
  onCompare,
  onAddFavorite,
  onViewDetails,
  isFavorite = false,
}: MedicineCardProps) {
  return (
    <div className={`${styles['card']} ${styles[size]}`}>
      {medicine.isTrending && <div className={styles['trending']}>Trending</div>}

      <div className={styles['imageContainer']}>
        <MedicineImage
          medicineName={medicine.name}
          imageUrl={medicine.imageUrl}
          size={size === 'compact' ? 'small' : 'medium'}
        />
      </div>

      <div className={styles['content']}>
        <div className={styles['header']}>
          <div className={styles['nameContainer']}>
            <h3 className={styles['name']}>{medicine.name}</h3>
            {medicine.segment && (
              <span className={`${styles['segment']} ${styles[medicine.segment.toLowerCase()]}`}>
                {medicine.segment}
              </span>
            )}
          </div>
          {size !== 'compact' && (
            <button
              className={`${styles['favoriteBtn']} ${isFavorite ? styles['favorited'] : ''}`}
              onClick={onAddFavorite}
              aria-label={isFavorite ? 'Remove favorite' : 'Add favorite'}
              title={isFavorite ? 'Remove favorite' : 'Add favorite'}
              type="button"
            >
              {isFavorite ? 'Saved' : 'Save'}
            </button>
          )}
        </div>

        {medicine.category && <div className={styles['category']}>{medicine.category}</div>}

        {medicine.manufacturer && (
          <div className={styles['manufacturer']}>From {medicine.manufacturer}</div>
        )}

        {size !== 'compact' && medicine.rating !== undefined && (
          <div className={styles['ratingRow']}>
            <RatingStars rating={medicine.rating} size="small" showValue={true} />
            {medicine.reviewCount && (
              <span className={styles['reviewCount']}>
                ({medicine.reviewCount} {medicine.reviewCount === 1 ? 'review' : 'reviews'})
              </span>
            )}
          </div>
        )}

        {size === 'expanded' && medicine.uses && medicine.uses.length > 0 && (
          <div className={styles['uses']}>
            <div className={styles['usesLabel']}>Uses</div>
            <div className={styles['usesList']}>
              {medicine.uses.slice(0, 3).map((use, idx) => (
                <span key={idx} className={styles['useItem']}>
                  - {use}
                </span>
              ))}
              {medicine.uses.length > 3 && (
                <span className={styles['useItem']}>+{medicine.uses.length - 3} more</span>
              )}
            </div>
          </div>
        )}

        {size !== 'compact' && medicine.inStock !== undefined && (
          <div
            className={`${styles['stock']} ${
              medicine.inStock ? styles['inStock'] : styles['outOfStock']
            }`}
          >
            {medicine.inStock ? 'In Stock' : 'Out of Stock'}
          </div>
        )}

        {size !== 'compact' && medicine.price !== undefined && (
          <div className={styles['price']}>Rs. {medicine.price.toFixed(2)}</div>
        )}
      </div>

      {size !== 'compact' && (
        <div className={styles['actions']}>
          {onViewDetails && (
            <button className={styles['actionBtn']} onClick={onViewDetails} type="button">
              View Details
            </button>
          )}
          {onCompare && (
            <button className={styles['compareBtn']} onClick={onCompare} type="button">
              Compare
            </button>
          )}
        </div>
      )}
    </div>
  );
}

const MemoMedicineCard = React.memo(MedicineCard);

interface MedicineCardGridProps {
  medicines: MedicineCardData[];
  size?: 'compact' | 'standard';
  onCardClick?: (id: string | number) => void;
  onCompare?: (id: string | number) => void;
  onAddFavorite?: (id: string | number) => void;
  favorites?: (string | number)[];
}

export function MedicineCardGrid({
  medicines,
  size = 'standard',
  onCardClick,
  onCompare,
  onAddFavorite,
  favorites = [],
}: MedicineCardGridProps) {
  return (
    <div
      className={`${styles['grid']} ${
        styles[`grid${size === 'compact' ? 'Compact' : 'Standard'}`]
      }`}
    >
      {medicines.map((medicine) => (
        <MemoMedicineCard
          key={medicine.id}
          medicine={medicine}
          size={size}
          onViewDetails={() => onCardClick?.(medicine.id)}
          onCompare={() => onCompare?.(medicine.id)}
          onAddFavorite={() => onAddFavorite?.(medicine.id)}
          isFavorite={favorites.includes(medicine.id)}
        />
      ))}
    </div>
  );
}

interface MedicineCardSkeletonProps {
  size?: 'compact' | 'standard' | 'expanded';
}

export function MedicineCardSkeleton({ size = 'standard' }: MedicineCardSkeletonProps) {
  return (
    <div
      className={`${styles['card']} ${styles[size]} ${styles['skeletonCard']}`}
      aria-hidden="true"
    >
      <div className={`${styles['imageContainer']} ${styles['skeletonImageContainer']}`}>
        <div className={styles['skeletonImage']} />
      </div>
      <div className={styles['content']}>
        <div className={styles['skeletonLineLg']} />
        <div className={styles['skeletonLineSm']} />
        <div className={styles['skeletonLineMd']} />
        <div className={styles['skeletonBadgeRow']}>
          <div className={styles['skeletonBadge']} />
          <div className={styles['skeletonBadge']} />
        </div>
        <div className={styles['skeletonLineMd']} />
      </div>
      {size !== 'compact' && (
        <div className={styles['actions']}>
          <div className={styles['skeletonButton']} />
          <div className={styles['skeletonButton']} />
        </div>
      )}
    </div>
  );
}

interface MedicineCardSkeletonGridProps {
  count?: number;
  size?: 'compact' | 'standard';
}

export function MedicineCardSkeletonGrid({
  count = 6,
  size = 'standard',
}: MedicineCardSkeletonGridProps) {
  return (
    <div
      className={`${styles['grid']} ${
        styles[`grid${size === 'compact' ? 'Compact' : 'Standard'}`]
      }`}
    >
      {Array.from({ length: count }, (_, index) => (
        <MedicineCardSkeleton key={index} size={size} />
      ))}
    </div>
  );
}

interface MedicineListProps {
  medicines: MedicineCardData[];
  onCardClick?: (id: string | number) => void;
  onCompare?: (id: string | number) => void;
  onAddFavorite?: (id: string | number) => void;
  favorites?: (string | number)[];
}

export function MedicineList({
  medicines,
  onCardClick,
  onCompare,
  onAddFavorite,
  favorites = [],
}: MedicineListProps) {
  return (
    <div className={styles['list']}>
      {medicines.map((medicine) => (
        <MemoMedicineCard
          key={medicine.id}
          medicine={medicine}
          size="expanded"
          onViewDetails={() => onCardClick?.(medicine.id)}
          onCompare={() => onCompare?.(medicine.id)}
          onAddFavorite={() => onAddFavorite?.(medicine.id)}
          isFavorite={favorites.includes(medicine.id)}
        />
      ))}
    </div>
  );
}
