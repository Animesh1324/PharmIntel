import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMedicineDetails } from './useMedicineDetails';
import PageWrapper from '../../shared/PageWrapper';
import LoadingPlaceholder from '../../shared/LoadingPlaceholder';
import EmptyState from '../../shared/EmptyState';
import ErrorBoundary from '../../shared/ErrorBoundary';
import { MedicineImageCarousel, RatingSummary, ReviewList } from '../../shared';
import { localStorageService } from '../ai-insights/localStorageService';
import './MedicineDetailsPage.css';

interface RouteParams {
  id: string;
  [key: string]: string | undefined;
}

export default function MedicineDetailsPage() {
  const { id } = useParams<RouteParams>();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const medicineId = id ? parseInt(id, 10) : 0;
  const { medicine, reviews, alternatives, loading, error } = useMedicineDetails(medicineId);

  if (!medicineId || isNaN(medicineId)) {
    return (
      <PageWrapper fullWidth>
        <EmptyState message={t('medicineDetail.notFound') || 'Medicine not found'} />
      </PageWrapper>
    );
  }

  if (loading) {
    return (
      <PageWrapper fullWidth>
        <LoadingPlaceholder />
      </PageWrapper>
    );
  }

  if (error || !medicine) {
    return (
      <PageWrapper fullWidth>
        <EmptyState
          message={error?.message || t('medicineDetail.loadError') || 'Failed to load medicine'}
        />
      </PageWrapper>
    );
  }

  const isFavorite = localStorageService.isFavorite(medicine.id);

  const handleFavoriteClick = () => {
    localStorageService.toggleFavorite(medicine);
  };

  const handleCompareClick = () => {
    localStorageService.createComparison([medicine.id], medicine.name);
  };

  const handleAlternativeClick = (altId: number) => {
    navigate(`/medicine/${altId}`);
    window.scrollTo(0, 0);
  };

  return (
    <ErrorBoundary>
      <PageWrapper fullWidth>
        <div className="medicine-details-container">
          <div className="medicine-details-header">
            <div className="medicine-details-hero">
              {medicine.imageUrl && (
                <div className="carousel-wrap">
                  <MedicineImageCarousel
                    medicines={[
                      {
                        id: String(medicine.id),
                        name: medicine.name,
                        imageUrl: medicine.imageUrl,
                      },
                    ]}
                  />
                </div>
              )}
              <div className="medicine-header-content">
                <div className="medicine-copy">
                  <button
                    className="back-button"
                    onClick={() => navigate('/search')}
                    type="button"
                  >
                    Back to search
                  </button>
                  <span className="section-eyebrow">Medicine Overview</span>
                  <h1 className="medicine-name">{medicine.name}</h1>
                  <p className="medicine-dosage">
                    {medicine.dosage ||
                      t('medicineDetail.dosageNotAvailable') ||
                      'Dosage not available'}
                  </p>
                  <div className="hero-tags">
                    {medicine.category && <span className="hero-tag">{medicine.category}</span>}
                    {medicine.segment && <span className="hero-tag">{medicine.segment}</span>}
                    {medicine.manufacturer && (
                      <span className="hero-tag">{medicine.manufacturer}</span>
                    )}
                  </div>
                </div>
                <div className="medicine-actions">
                  <button
                    className={`action-btn favorite-btn ${isFavorite ? 'active' : ''}`}
                    onClick={handleFavoriteClick}
                    title={t('medicineSearch.addFavorite') || 'Add to favorites'}
                    aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                    type="button"
                  >
                    {isFavorite ? 'Saved' : 'Save'}
                  </button>
                  <button
                    className="action-btn compare-btn"
                    onClick={handleCompareClick}
                    title={t('medicineSearch.compare') || 'Add to comparison'}
                    aria-label="Add to comparison"
                    type="button"
                  >
                    {t('medicineDetail.compare') || 'Compare'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="medicine-details-content">
            <div className="medicine-details-main">
              <section className="details-section">
                <h2>{t('medicineDetail.overview') || 'Overview'}</h2>
                <div className="details-grid">
                  {medicine.category && (
                    <div className="detail-item">
                      <span className="detail-label">
                        {t('medicineDetail.category') || 'Category'}
                      </span>
                      <span className="detail-value">{medicine.category}</span>
                    </div>
                  )}
                  {medicine.segment && (
                    <div className="detail-item">
                      <span className="detail-label">{t('medicineDetail.segment') || 'Type'}</span>
                      <span className="detail-value">
                        {medicine.segment === 'OTC'
                          ? t('medicineDetail.otc') || 'Over-the-counter'
                          : t('medicineDetail.rx') || 'Prescription'}
                      </span>
                    </div>
                  )}
                  {medicine.manufacturer && (
                    <div className="detail-item">
                      <span className="detail-label">
                        {t('medicineDetail.manufacturer') || 'Manufacturer'}
                      </span>
                      <span className="detail-value">{medicine.manufacturer}</span>
                    </div>
                  )}
                  {medicine.source && (
                    <div className="detail-item">
                      <span className="detail-label">{t('medicineSearch.source') || 'Source'}</span>
                      <span className="detail-value">{medicine.source}</span>
                    </div>
                  )}
                </div>
              </section>

              {medicine.uses && (
                <section className="details-section">
                  <h2>{t('medicineDetail.uses') || 'Uses'}</h2>
                  <p className="detail-text">{medicine.uses}</p>
                </section>
              )}

              {medicine.sideEffects && (
                <section className="details-section">
                  <h2>{t('medicineDetail.sideEffects') || 'Side Effects'}</h2>
                  <p className="detail-text">{medicine.sideEffects}</p>
                  <div className="disclaimer">
                    {t('medicineDetail.sideEffectsWarning') ||
                      'Please consult with a healthcare professional before using this medicine.'}
                  </div>
                </section>
              )}

              <section className="details-section">
                <h2>{t('medicineDetail.reviews') || 'User Reviews'}</h2>
                {reviews.length > 0 ? (
                  <>
                    {(() => {
                      const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
                      reviews.forEach((r) => {
                        breakdown[r.rating as keyof typeof breakdown]++;
                      });
                      return (
                        <RatingSummary
                          averageRating={medicine.rating || 0}
                          totalReviews={reviews.length}
                          ratings={breakdown}
                          onWriteReview={() => {
                            // Open review modal
                          }}
                        />
                      );
                    })()}
                    <ReviewList
                      reviews={reviews.map((r) => ({
                        id: r.id,
                        author: r.author,
                        rating: r.rating,
                        title: r.title,
                        content: r.content,
                        date: new Date(r.createdAt).toLocaleDateString(),
                        helpful: r.helpfulCount,
                      }))}
                      maxItems={5}
                      onViewMore={() => {
                        // Navigate to full reviews page
                      }}
                    />
                  </>
                ) : (
                  <p className="no-reviews">
                    {t('medicineDetail.noReviews') || 'No reviews yet. Be the first to review!'}
                  </p>
                )}
              </section>
            </div>

            <aside className="medicine-details-sidebar">
              <section className="details-section">
                <h3>{t('medicineDetail.alternatives') || 'Alternative Medicines'}</h3>
                {alternatives.length > 0 ? (
                  <div className="alternatives-list">
                    {alternatives.map((alt) => (
                      <div
                        key={alt.id}
                        className="alternative-card"
                        onClick={() => handleAlternativeClick(alt.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            handleAlternativeClick(alt.id);
                          }
                        }}
                      >
                        <h4>{alt.name}</h4>
                        <p className="alt-dosage">{alt.dosage && `${alt.dosage}`}</p>
                        {alt.category && <p className="alt-category">{alt.category}</p>}
                        <p className="alt-link">
                          {t('medicineDetail.viewDetails') || 'View details'} &gt;
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="no-alternatives">
                    {t('medicineDetail.noAlternatives') || 'No alternatives available'}
                  </p>
                )}
              </section>

              {medicine.explanation && (
                <section className="details-section">
                  <h3>{t('medicineDetail.moreInfo') || 'Additional Information'}</h3>
                  <p className="detail-text">{medicine.explanation}</p>
                </section>
              )}

              {medicine.riskPatterns && medicine.riskPatterns.length > 0 && (
                <section className="details-section warning-section">
                  <h3>{t('medicineDetail.riskPatterns') || 'Risk Patterns'}</h3>
                  <ul className="risk-list">
                    {medicine.riskPatterns.map((risk, idx) => (
                      <li key={idx}>{risk}</li>
                    ))}
                  </ul>
                </section>
              )}
            </aside>
          </div>
        </div>
      </PageWrapper>
    </ErrorBoundary>
  );
}
