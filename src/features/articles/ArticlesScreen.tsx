import React from 'react';
import { useNavigate } from 'react-router-dom';
import ArticleCard from './ArticleCard';
import articleData from './articlesData.json';
import type { ArticleItem } from './articleTypes';
import styles from './Articles.module.css';

const articles = articleData as ArticleItem[];

const ArticlesScreen: React.FC = () => {
  const navigate = useNavigate();

  return (
    <section className={styles['screen']}>
      <header className={styles['header']}>
        <p className={styles['eyebrow']}>Health Learning Articles</p>
        <h1>Medical-grade health education for everyday decisions</h1>
        <p>
          Explore evidence-informed guidance with trusted references and concise practical recommendations.
        </p>
      </header>

      <div className={styles['articleGrid']}>
        {articles.map((article) => (
          <ArticleCard
            key={article.id}
            article={article}
            onOpen={(id) => navigate(`/articles/${id}`)}
          />
        ))}
      </div>
    </section>
  );
};

export default ArticlesScreen;

