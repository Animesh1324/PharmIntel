/**
 * Ratings Components
 * Star ratings, review counts, and rating distribution display
 */

import { useState } from 'react';
import styles from './Ratings.module.css';

interface RatingStarsProps {
  rating: number; // 0-5
  size?: 'small' | 'medium' | 'large';
  interactive?: boolean;
  onRate?: (rating: number) => void;
  showValue?: boolean;
}

export function RatingStars({
  rating,
  size = 'medium',
  interactive = false,
  onRate,
  showValue = true,
}: RatingStarsProps) {
  const [hoverRating, setHoverRating] = useState(0);
  const displayRating = hoverRating || rating;
  const stars = 5;

  const handleStarClick = (starIndex: number) => {
    if (interactive && onRate) {
      onRate(starIndex + 1);
    }
  };

  const handleStarHover = (starIndex: number) => {
    if (interactive) {
      setHoverRating(starIndex + 1);
    }
  };

  return (
    <div className={`${styles['starsContainer']} ${styles[size]}`}>
      <div
        className={`${styles['stars']} ${interactive ? styles['interactive'] : ''}`}
        onMouseLeave={() => setHoverRating(0)}
      >
        {Array.from({ length: stars }).map((_, i) => {
          const isFilled = i < Math.floor(displayRating);
          const hasHalf = i === Math.floor(displayRating) && displayRating % 1 !== 0;

          return (
            <span
              key={i}
              className={`${styles['star']} ${isFilled ? styles['filled'] : ''} ${
                hasHalf ? styles['half'] : ''
              }`}
              onClick={() => handleStarClick(i)}
              onMouseEnter={() => handleStarHover(i)}
              role={interactive ? 'button' : 'img'}
              aria-label={`${i + 1} stars`}
            >
              ★
            </span>
          );
        })}
      </div>
      {showValue && (
        <span className={styles['ratingValue']}>{rating.toFixed(1)}</span>
      )}
    </div>
  );
}

interface RatingBreakdownProps {
  ratings: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  totalReviews: number;
  size?: 'compact' | 'detailed';
}

export function RatingBreakdown({
  ratings,
  totalReviews,
  size = 'detailed',
}: RatingBreakdownProps) {
  return (
    <div className={`${styles['breakdown']} ${styles[size]}`}>
      {[5, 4, 3, 2, 1].map(starCount => {
        const count = ratings[starCount as keyof typeof ratings];
        const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;

        return (
          <div key={starCount} className={styles['breakdownRow']}>
            <div className={styles['label']}>
              <span>{starCount}</span>
              <span className={styles['starIcon']}>★</span>
            </div>
            <div className={styles['barContainer']}>
              <div className={styles['bar']}>
                <div
                  className={styles['barFill']}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
            <div className={styles['count']}>{count}</div>
          </div>
        );
      })}
    </div>
  );
}

interface RatingSummaryProps {
  averageRating: number;
  totalReviews: number;
  ratings: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  onWriteReview?: () => void;
}

export function RatingSummary({
  averageRating,
  totalReviews,
  ratings,
  onWriteReview,
}: RatingSummaryProps) {
  return (
    <div className={styles['summary']}>
      <div className={styles['summaryLeft']}>
        <div className={styles['averageRating']}>{averageRating.toFixed(1)}</div>
        <RatingStars rating={averageRating} size="large" showValue={false} />
        <div className={styles['reviewCount']}>{totalReviews} reviews</div>
      </div>

      <div className={styles['summaryRight']}>
        <RatingBreakdown ratings={ratings} totalReviews={totalReviews} size="compact" />
        {onWriteReview && (
          <button className={styles['writeReviewBtn']} onClick={onWriteReview}>
            ✏️ Write a Review
          </button>
        )}
      </div>
    </div>
  );
}

interface ReviewItemProps {
  author: string;
  rating: number;
  title: string;
  content: string;
  date: string;
  helpful?: number;
  onHelpful?: () => void;
}

export function ReviewItem({
  author,
  rating,
  title,
  content,
  date,
  helpful = 0,
  onHelpful,
}: ReviewItemProps) {
  return (
    <div className={styles['reviewItem']}>
      <div className={styles['reviewHeader']}>
        <div className={styles['reviewAuthor']}>{author}</div>
        <div className={styles['reviewDate']}>{date}</div>
      </div>

      <RatingStars rating={rating} size="small" showValue={false} />

      <div className={styles['reviewTitle']}>{title}</div>
      <div className={styles['reviewContent']}>{content}</div>

      <div className={styles['reviewFooter']}>
        <button
          className={styles['helpfulBtn']}
          onClick={onHelpful}
          title="Mark as helpful"
        >
          👍 Helpful ({helpful})
        </button>
      </div>
    </div>
  );
}

interface ReviewListProps {
  reviews: Array<{
    id: string;
    author: string;
    rating: number;
    title: string;
    content: string;
    date: string;
    helpful?: number;
  }>;
  maxItems?: number;
  onViewMore?: () => void;
}

export function ReviewList({
  reviews,
  maxItems = 3,
  onViewMore,
}: ReviewListProps) {
  const displayReviews = reviews.slice(0, maxItems);
  const hasMore = reviews.length > maxItems;

  return (
    <div className={styles['reviewList']}>
      {displayReviews.map(review => (
        <ReviewItem
          key={review.id}
          {...review}
        />
      ))}

      {hasMore && onViewMore && (
        <button className={styles['viewMoreBtn']} onClick={onViewMore}>
          View all {reviews.length} reviews →
        </button>
      )}

      {reviews.length === 0 && (
        <div className={styles['noReviews']}>
          No reviews yet. Be the first to review!
        </div>
      )}
    </div>
  );
}
