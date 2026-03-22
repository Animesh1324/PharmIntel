import React, { memo, useMemo } from 'react';
import { Link } from 'react-router-dom';
import PageWrapper from '../../shared/PageWrapper';
import mockMedicinesData from '../../shared/data/mockMedicines.json';
import styles from './HomePage.module.css';

interface DashboardMedicine {
  id: number;
  name: string;
  dosage: string;
  category: string;
  manufacturer: string;
  segment: 'OTC' | 'Rx';
  isTrending: boolean;
  rating?: number;
  riskPatterns?: string[];
}

interface MarketShareSegment {
  label: string;
  count: number;
  share: number;
  color: string;
}

interface PieSlice {
  id: string;
  color: string;
  length: number;
  offset: number;
}

const MARKET_COLORS = ['#4ea8ff', '#7bc8ff', '#6cc6a6', '#f0a640', '#db5c8f'];
const FALLBACK_MARKET_COLOR = '#4ea8ff';

const medicines = mockMedicinesData as DashboardMedicine[];

function getLegendSwatchClass(color: string): string {
  switch ((color || '').toLowerCase()) {
    case '#4ea8ff':
      return styles['legendSwatchBlue'] || '';
    case '#7bc8ff':
      return styles['legendSwatchSky'] || '';
    case '#6cc6a6':
      return styles['legendSwatchMint'] || '';
    case '#f0a640':
      return styles['legendSwatchAmber'] || '';
    case '#db5c8f':
      return styles['legendSwatchRose'] || '';
    default:
      return styles['legendSwatchBlue'] || '';
  }
}

const HomePage: React.FC = () => {
  const dashboard = useMemo(() => {
    const totalMedicines = medicines.length;
    const trendingMedicines = medicines
      .filter((medicine) => medicine.isTrending)
      .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
      .slice(0, 4);

    const manufacturerCounts = medicines.reduce<Record<string, number>>((acc, medicine) => {
      acc[medicine.manufacturer] = (acc[medicine.manufacturer] || 0) + 1;
      return acc;
    }, {});

    const manufacturerEntries = Object.entries(manufacturerCounts).sort((a, b) => b[1] - a[1]);
    const topManufacturers = manufacturerEntries.slice(0, 4);
    const remainingCount = manufacturerEntries
      .slice(4)
      .reduce((sum, [, count]) => sum + count, 0);
    const resolveMarketColor = (index: number) => MARKET_COLORS[index] || FALLBACK_MARKET_COLOR;

    const marketShareSegments: MarketShareSegment[] = topManufacturers.map(
      ([label, count], index) => ({
        label,
        count,
        share: (count / totalMedicines) * 100,
        color: resolveMarketColor(index),
      })
    );

    if (remainingCount > 0) {
      marketShareSegments.push({
        label: 'Other',
        count: remainingCount,
        share: (remainingCount / totalMedicines) * 100,
        color: resolveMarketColor(MARKET_COLORS.length - 1),
      });
    }

    const rxCount = medicines.filter((medicine) => medicine.segment === 'Rx').length;
    const averageRating =
      medicines.reduce((sum, medicine) => sum + (medicine.rating ?? 0), 0) / totalMedicines;
    const uniqueManufacturers = Object.keys(manufacturerCounts).length;

    const categoryCounts = medicines.reduce<Record<string, number>>((acc, medicine) => {
      acc[medicine.category] = (acc[medicine.category] || 0) + 1;
      return acc;
    }, {});

    const leadingCategory =
      Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Analgesics';

    const metrics = [
      {
        label: 'Medicine Index',
        value: totalMedicines.toString(),
        detail: `${trendingMedicines.length} actively trending therapies`,
      },
      {
        label: 'Rx Coverage',
        value: `${Math.round((rxCount / totalMedicines) * 100)}%`,
        detail: `${rxCount} prescription medicines tracked`,
      },
      {
        label: 'Manufacturer Network',
        value: uniqueManufacturers.toString(),
        detail: 'Diverse branded portfolio coverage',
      },
      {
        label: 'Average Rating',
        value: averageRating.toFixed(1),
        detail: 'Across the monitored medicine set',
      },
    ];

    return {
      metrics,
      marketShareSegments,
      trendingMedicines,
      totalMedicines,
      leadingCategory,
      dominantManufacturer: marketShareSegments[0]?.label || 'Pfizer',
      dominantManufacturerShare: Math.round(marketShareSegments[0]?.share || 0),
      rxCount,
    };
  }, []);

  const pieSlices = useMemo<PieSlice[]>(() => {
    return (dashboard.marketShareSegments || []).map((segment, index, allSegments) => {
      const length = Math.max(0, Math.min(100, Number(segment?.share) || 0));
      const start = allSegments
        .slice(0, index)
        .reduce((sum, current) => sum + Math.max(0, Math.min(100, Number(current?.share) || 0)), 0);
      const slice: PieSlice = {
        id: `${segment?.label || 'segment'}-${index}`,
        color: segment?.color || FALLBACK_MARKET_COLOR,
        length,
        offset: 25 - start,
      };
      return slice;
    });
  }, [dashboard.marketShareSegments]);

  return (
    <PageWrapper fullWidth>
      <div className={styles['page']}>
        <section className={styles['hero']}>
          <div className={styles['heroContent']}>
            <div className={styles['heroCopy']}>
              <span className={styles['eyebrow']}>AushadhiAI Dashboard</span>
              <h1 className={styles['title']}>Clinical market signals in one premium workspace.</h1>
              <p className={styles['description']}>
                Track portfolio movement, scan trending medicines, and review market share with a
                calm, medical-grade dashboard designed for fast decision-making.
              </p>
              <div className={styles['heroActions']}>
                <Link to="/search" className={styles['primaryAction']}>
                  Search medicines
                </Link>
                <Link to="/analytics" className={styles['secondaryAction']}>
                  Open analytics
                </Link>
              </div>
            </div>

            <div className={styles['heroPanel']}>
              <div className={styles['heroPanelCard']}>
                <span className={styles['panelLabel']}>Market pulse</span>
                <div className={styles['panelValue']}>{dashboard.dominantManufacturer}</div>
                <p className={styles['panelText']}>
                  Leads the current visible portfolio with {dashboard.dominantManufacturerShare}%
                  share across the tracked medicine index.
                </p>
              </div>
              <div className={styles['heroPanelGrid']}>
                <div className={styles['signalCard']}>
                  <span className={styles['signalLabel']}>Top category</span>
                  <strong>{dashboard.leadingCategory}</strong>
                </div>
                <div className={styles['signalCard']}>
                  <span className={styles['signalLabel']}>Rx medicines</span>
                  <strong>{dashboard.rxCount}</strong>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles['metricsGrid']} aria-label="Dashboard metrics">
          {dashboard.metrics.map((metric) => (
            <article
              key={metric.label}
              className={styles['metricCard']}
            >
              <span className={styles['metricLabel']}>{metric.label}</span>
              <strong className={styles['metricValue']}>{metric.value}</strong>
              <p className={styles['metricDetail']}>{metric.detail}</p>
            </article>
          ))}
        </section>

        <section className={styles['contentGrid']}>
          <article className={styles['marketCard']}>
            <div className={styles['sectionHeader']}>
              <div>
                <span className={styles['sectionEyebrow']}>Market Share</span>
                <h2 className={styles['sectionTitle']}>Manufacturer distribution</h2>
              </div>
              <p className={styles['sectionCopy']}>
                Top manufacturers by visible medicine count in the AushadhiAI dataset.
              </p>
            </div>

            <div className={styles['marketBody']}>
              <div className={styles['pieShell']}>
                <div
                  className={styles['pieChart']}
                  role="img"
                  aria-label="Pie chart showing manufacturer market share"
                >
                  <svg className={styles['pieSvg']} viewBox="0 0 42 42" aria-hidden="true">
                    {pieSlices.map((slice) => (
                      <circle
                        key={slice.id}
                        className={styles['pieSlice']}
                        cx="21"
                        cy="21"
                        r="15.915"
                        stroke={slice.color}
                        strokeDasharray={`${slice.length} ${100 - slice.length}`}
                        strokeDashoffset={slice.offset}
                      />
                    ))}
                  </svg>
                  <div className={styles['pieCenter']}>
                    <span className={styles['pieCenterLabel']}>Leader</span>
                    <strong className={styles['pieCenterValue']}>
                      {dashboard.dominantManufacturerShare}%
                    </strong>
                  </div>
                </div>
              </div>

              <div className={styles['legend']}>
                {dashboard.marketShareSegments.map((segment) => (
                  <div key={segment.label} className={styles['legendItem']}>
                    <span className={`${styles['legendSwatch']} ${getLegendSwatchClass(segment.color)}`} aria-hidden="true" />
                    <div className={styles['legendCopy']}>
                      <span className={styles['legendLabel']}>{segment.label}</span>
                      <span className={styles['legendMeta']}>
                        {segment.count} medicines
                      </span>
                    </div>
                    <strong className={styles['legendValue']}>
                      {segment.share.toFixed(0)}%
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          </article>

          <article className={styles['trendingCardGroup']}>
            <div className={styles['sectionHeader']}>
              <div>
                <span className={styles['sectionEyebrow']}>Trending Medicines</span>
                <h2 className={styles['sectionTitle']}>Highest-priority movers</h2>
              </div>
              <p className={styles['sectionCopy']}>
                Medicines gaining attention across therapeutic categories and manufacturers.
              </p>
            </div>

            <div className={styles['trendingGrid']}>
              {dashboard.trendingMedicines.map((medicine) => (
                <article
                  key={medicine.id}
                  className={styles['trendingCard']}
                >
                  <div className={styles['trendingTop']}>
                    <span className={styles['trendingBadge']}>Trending</span>
                    <span className={styles['trendingRating']}>
                      {medicine.rating?.toFixed(1) || '4.0'}
                    </span>
                  </div>
                  <div className={styles['trendingBody']}>
                    <h3 className={styles['trendingName']}>{medicine.name}</h3>
                    <p className={styles['trendingMeta']}>
                      {medicine.category} · {medicine.manufacturer}
                    </p>
                  </div>
                  <div className={styles['trendingFooter']}>
                    <span>{medicine.dosage}</span>
                    <span>{medicine.segment}</span>
                    <span>{medicine.riskPatterns?.length || 0} risk flags</span>
                  </div>
                </article>
              ))}
            </div>
          </article>
        </section>
      </div>
    </PageWrapper>
  );
};

export default memo(HomePage);
