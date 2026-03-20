import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { GlassCard } from '../../ui-kit';
import articleData from './articlesData.json';
import type { ArticleItem } from './articleTypes';
import styles from './Articles.module.css';

const articles = articleData as ArticleItem[];

const trustedSources = [
  { label: 'WHO Health Topics', href: 'https://www.who.int/health-topics' },
  { label: 'CDC Health Education', href: 'https://www.cdc.gov/health' },
  { label: 'NIH Health Articles', href: 'https://www.nih.gov/health-information' },
  {
    label: 'Mayo Clinic Health Library',
    href: 'https://www.mayoclinic.org/patient-care-and-health-information',
  },
];

const ArticleDetailScreen: React.FC = () => {
  const { articleId } = useParams<{ articleId: string }>();
  const article = articles.find((item) => item.id === articleId);

  if (!article) {
    return (
      <section className={styles['screen']}>
        <GlassCard padding="lg">
          <h1>Article not found</h1>
          <p>The selected article is unavailable right now.</p>
          <Link to="/articles">Back to Articles</Link>
        </GlassCard>
      </section>
    );
  }

  return (
    <section className={styles['screen']}>
      <Link className={styles['backLink']} to="/articles">
        ← Back to Articles
      </Link>
      <article className={styles['detailCard']}>
        <div className={styles['detailImageWrap']}>
          <img className={styles['detailImage']} src={article.image} alt={article.title} />
        </div>
        <div className={styles['detailBody']}>
          <h1>{article.title}</h1>
          <p className={styles['detailSubtitle']}>{article.subtitle}</p>
          <p>{article.content}</p>

          <GlassCard className={styles['trustedSources']} padding="md">
            <h2>Trusted Sources</h2>
            <ul>
              {trustedSources.map((source) => (
                <li key={source.href}>
                  <a href={source.href} target="_blank" rel="noreferrer">
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
          </GlassCard>
        </div>
      </article>
    </section>
  );
};

export default ArticleDetailScreen;

