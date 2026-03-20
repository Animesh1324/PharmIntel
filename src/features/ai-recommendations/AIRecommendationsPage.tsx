import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAIRecommendation } from '../hooks';
import PageWrapper from '../../shared/PageWrapper';
import LoadingPlaceholder from '../../shared/LoadingPlaceholder';
import EmptyState from '../../shared/EmptyState';
import { GlassCard, NeoButton } from '../../ui-kit';
import styles from './AIRecommendationsPage.module.css';

interface Medicine {
  id: number;
  name: string;
  dosage: string;
  category: string;
  uses: string;
  sideEffects: string;
}

const quickPrompts = [
  'Fever with body pain',
  'Persistent cough and cold',
  'Joint pain and inflammation',
  'Low mood and anxiety',
];

const AIRecommendationsPage: React.FC = () => {
  const { t } = useTranslation();
  const { getRecommendations, loading, error } = useAIRecommendation();
  const [symptoms, setSymptoms] = useState('');
  const [recommendations, setRecommendations] = useState<Medicine[] | null>(null);
  const [reasoning, setReasoning] = useState('');
  const [searched, setSearched] = useState(false);

  const handleGetRecommendations = async () => {
    if (!symptoms.trim()) {
      return;
    }

    setSearched(true);
    setRecommendations(null);
    setReasoning('');

    const result = await getRecommendations(symptoms);
    if (result) {
      setRecommendations(result.medicines);
      setReasoning(result.reasoning);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      handleGetRecommendations();
    }
  };

  return (
    <PageWrapper fullWidth>
      <div className={styles['page']}>
        <section className={styles['hero']}>
          <div className={styles['heroContent']}>
            <span className={styles['eyebrow']}>AI recommendations</span>
            <h1 className={styles['title']}>Generate medicine guidance with clearer clinical context.</h1>
            <p className={styles['description']}>
              Describe symptoms, review reasoning, and inspect suggested therapies in a calm workspace
              built around trust cues and readable hierarchy.
            </p>
            <div className={styles['badgeRow']}>
              <span className={styles['badge']}>Reasoning-first output</span>
              <span className={styles['badge']}>Medical disclaimer visible</span>
              <span className={styles['badge']}>Dark and light adaptive</span>
            </div>
          </div>
        </section>

        <section className={styles['contentGrid']}>
          <GlassCard
            as="section"
            className={styles['composerCard']}
            depth="floating"
            glow={true}
            padding="lg"
          >
            <div className={styles['cardHeader']}>
              <div>
                <span className={styles['cardEyebrow']}>Symptom input</span>
                <h2 className={styles['cardTitle']}>{t('aiRecommendations.symptomsLabel')}</h2>
              </div>
              <p className={styles['cardCopy']}>
                Use concise symptom language for more targeted recommendations. Press Ctrl+Enter to submit.
              </p>
            </div>

            <div className={styles['disclaimer']} role="note">
              <span className={styles['disclaimerDot']} aria-hidden="true" />
              <span>{t('aiRecommendations.disclaimer')}</span>
            </div>

            <label className={styles['fieldLabel']} htmlFor="symptoms">
              Patient presentation
            </label>
            <textarea
              id="symptoms"
              className={styles['textarea']}
              value={symptoms}
              onChange={(event) => setSymptoms(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t('aiRecommendations.symptomsPlaceholder')}
              disabled={loading}
            />

            <p className={styles['hint']}>
              Include duration, severity, and prominent symptoms for better contextual reasoning.
            </p>

            <div className={styles['promptGrid']} aria-label="Suggested prompts">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className={styles['promptChip']}
                  onClick={() => setSymptoms(prompt)}
                  disabled={loading}
                >
                  {prompt}
                </button>
              ))}
            </div>

            <div className={styles['actions']}>
              <NeoButton
                disabled={loading || !symptoms.trim()}
                loading={loading}
                size="lg"
                type="button"
                variant="primary"
                onClick={handleGetRecommendations}
              >
                {loading ? t('aiRecommendations.loading') : t('aiRecommendations.getRecommendations')}
              </NeoButton>
            </div>
          </GlassCard>

          <GlassCard
            as="aside"
            className={styles['infoCard']}
            depth="surface"
            padding="lg"
            tone="accent"
          >
            <span className={styles['cardEyebrow']}>Clinical trust</span>
            <h2 className={styles['cardTitle']}>How to use this view responsibly</h2>
            <ul className={styles['guidanceList']}>
              <li>Use AI suggestions as a starting point, not a substitute for clinician judgment.</li>
              <li>Verify dosage, contraindications, and side effects before acting on any recommendation.</li>
              <li>Escalate urgent or unclear cases to a physician or pharmacist immediately.</li>
            </ul>
          </GlassCard>
        </section>

        {loading ? <LoadingPlaceholder /> : null}

        {error ? (
          <EmptyState message={t('aiRecommendations.error')} title={t('common.error')} />
        ) : null}

        {searched && !loading && recommendations && recommendations.length > 0 ? (
          <section className={styles['resultsSection']}>
            <GlassCard
              as="article"
              className={styles['reasoningCard']}
              depth="surface"
              padding="lg"
            >
              <span className={styles['cardEyebrow']}>Reasoning</span>
              <p className={styles['reasoningText']}>{reasoning}</p>
            </GlassCard>

            <div className={styles['resultsHeader']}>
              <div>
                <span className={styles['cardEyebrow']}>Recommended therapies</span>
                <h2 className={styles['resultsTitle']}>{t('aiRecommendations.recommendedMedicines')}</h2>
              </div>
              <p className={styles['resultsCopy']}>
                Review every suggestion with patient context, interactions, and local guidance in mind.
              </p>
            </div>

            <div className={styles['resultsGrid']}>
              {recommendations.map((medicine, index) => (
                <GlassCard
                  key={medicine.id}
                  as="article"
                  className={styles['resultCard']}
                  depth="floating"
                  interactive={true}
                  padding="lg"
                >
                  <div className={styles['resultHeader']}>
                    <div>
                      <span className={styles['rank']}>Option {index + 1}</span>
                      <h3 className={styles['resultName']}>{medicine.name}</h3>
                    </div>
                    <div className={styles['metaRow']}>
                      <span className={styles['metaChip']}>{medicine.dosage}</span>
                      <span className={styles['metaChip']}>{medicine.category}</span>
                    </div>
                  </div>

                  <div className={styles['detailGrid']}>
                    <div className={styles['detailBlock']}>
                      <span className={styles['detailLabel']}>{t('aiRecommendations.uses')}</span>
                      <p className={styles['detailValue']}>{medicine.uses}</p>
                    </div>
                    <div className={styles['detailBlock']}>
                      <span className={styles['detailLabel']}>{t('aiRecommendations.sideEffects')}</span>
                      <p className={styles['detailValue']}>{medicine.sideEffects}</p>
                    </div>
                  </div>

                  <div className={styles['trustNote']}>
                    Review contraindications and specialist guidance before recommending therapy.
                  </div>
                </GlassCard>
              ))}
            </div>
          </section>
        ) : null}

        {searched && !loading && (!recommendations || recommendations.length === 0) && !error ? (
          <EmptyState message={t('aiRecommendations.noResults')} title="No matching therapies" />
        ) : null}
      </div>
    </PageWrapper>
  );
};

export default AIRecommendationsPage;
