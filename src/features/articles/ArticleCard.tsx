import React from 'react';
import { GlassCard } from '../../ui-kit';
import type { ArticleItem } from './articleTypes';
import styles from './Articles.module.css';

interface ArticleCardProps {
  article: ArticleItem;
  onOpen: (id: string) => void;
}

const ArticleCard: React.FC<ArticleCardProps> = ({ article, onOpen }) => {
  return (
    <GlassCard
      as="article"
      className={styles['articleCard']}
      interactive={true}
      padding="md"
      onClick={() => onOpen(article.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(article.id);
        }
      }}
    >
      <div className={styles['articleImageWrap']}>
        <img className={styles['articleImage']} src={article.image} alt={article.title} loading="lazy" />
      </div>
      <h3>{article.title}</h3>
      <p>{article.subtitle}</p>
    </GlassCard>
  );
};

export default ArticleCard;

