import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAIChatbot } from '../hooks';
import PageWrapper from '../../shared/PageWrapper';
import { GlassCard, NeoButton } from '../../ui-kit';
import styles from './ChatAssistantPage.module.css';

interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

const suggestedPrompts = [
  'What are the common side effects of ibuprofen?',
  'How should I understand dosage guidance?',
  'Suggest next questions for a patient with a cold.',
];

const formatTime = (timestamp: Date) =>
  timestamp.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

const ChatAssistantPage: React.FC = () => {
  const { t } = useTranslation();
  const { getChatResponse, loading, error } = useAIChatbot();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      text: t('chatAssistant.initialGreeting'),
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const translatedDisclaimer = t('chatAssistant.disclaimer');
  const disclaimer =
    translatedDisclaimer === 'chatAssistant.disclaimer'
      ? 'AI guidance is informational only and should not replace clinician review or pharmacy counseling.'
      : translatedDisclaimer;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async () => {
    const trimmedInput = input.trim();
    if (!trimmedInput) {
      return;
    }

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text: trimmedInput,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');

    try {
      const botResponse = await getChatResponse(trimmedInput);
      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: botResponse,
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 2).toString(),
        text: t('chatAssistant.errorMessage'),
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <PageWrapper fullWidth>
      <div className={styles['page']}>
        <section className={styles['hero']}>
          <div className={styles['heroCopy']}>
            <span className={styles['eyebrow']}>Virtual assistant</span>
            <h1 className={styles['title']}>Ask medicine questions in a cleaner, calmer consultation flow.</h1>
            <p className={styles['description']}>
              AushadhiAI Assistant keeps conversation, trust guidance, and follow-up prompts visible
              without overwhelming the clinician or analyst using it.
            </p>
          </div>
        </section>

        <section className={styles['layout']}>
          <GlassCard as="aside" className={styles['sidebar']} depth="surface" padding="lg">
            <span className={styles['panelEyebrow']}>Prompt guidance</span>
            <h2 className={styles['panelTitle']}>Ask focused questions</h2>
            <p className={styles['panelCopy']}>
              Use concise medicine or symptom questions to keep answers practical and easy to review.
            </p>

            <div className={styles['promptList']}>
              {suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className={styles['promptButton']}
                  onClick={() => setInput(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>

            <div className={styles['trustPanel']}>
              <span className={styles['panelEyebrow']}>Clinical trust</span>
              <ul className={styles['trustList']}>
                <li>Keep clinician review in the loop for diagnosis and prescription decisions.</li>
                <li>Confirm contraindications, interactions, and patient history independently.</li>
                <li>Use the assistant to speed up orientation, not replace medical judgment.</li>
              </ul>
            </div>
          </GlassCard>

          <GlassCard
            as="section"
            className={styles['assistantCard']}
            depth="floating"
            glow={true}
            padding="lg"
          >
            <div className={styles['assistantHeader']}>
              <div>
                <span className={styles['panelEyebrow']}>{t('chatAssistant.title')}</span>
                <h2 className={styles['panelTitle']}>Conversation workspace</h2>
              </div>
              <div className={styles['statusPill']}>
                <span className={styles['statusDot']} aria-hidden="true" />
                Ready to assist
              </div>
            </div>

            <div className={styles['disclaimer']} role="note">
              <span className={styles['disclaimerDot']} aria-hidden="true" />
              <span>{disclaimer}</span>
            </div>

            <div className={styles['messages']} aria-live="polite">
              {messages.map((message) => {
                const isUser = message.sender === 'user';

                return (
                  <div
                    key={message.id}
                    className={`${styles['messageRow']} ${isUser ? styles['messageRowUser'] : ''}`.trim()}
                  >
                    <div
                      className={`${styles['messageBubble']} ${
                        isUser ? styles['messageBubbleUser'] : styles['messageBubbleBot']
                      }`.trim()}
                    >
                      <p className={styles['messageText']}>{message.text}</p>
                      <span className={styles['messageTime']}>{formatTime(message.timestamp)}</span>
                    </div>
                  </div>
                );
              })}

              {loading ? (
                <div className={styles['messageRow']}>
                  <div className={`${styles['messageBubble']} ${styles['typingBubble']}`.trim()}>
                    <div className={styles['typingDots']} aria-hidden="true">
                      <span className={styles['typingDot']} />
                      <span className={styles['typingDot']} />
                      <span className={styles['typingDot']} />
                    </div>
                    <span className={styles['messageTime']}>Thinking...</span>
                  </div>
                </div>
              ) : null}
              <div ref={messagesEndRef} />
            </div>

            <div className={styles['composer']}>
              <label className={styles['composerLabel']} htmlFor="assistant-input">
                Ask about medicines, dosage, symptoms, or side effects
              </label>
              <div className={styles['composerSurface']}>
                <textarea
                  id="assistant-input"
                  className={styles['composerTextarea']}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={t('chatAssistant.inputPlaceholder')}
                  disabled={loading}
                />
                <NeoButton
                  className={styles['sendButton']}
                  disabled={loading || !input.trim()}
                  size="md"
                  type="button"
                  variant="primary"
                  onClick={handleSendMessage}
                >
                  {t('chatAssistant.sendButton')}
                </NeoButton>
              </div>
              <p className={styles['composerHint']}>Press Enter to send. Use Shift+Enter for a new line.</p>
              {error ? <p className={styles['errorNotice']}>{error.message}</p> : null}
            </div>
          </GlassCard>
        </section>
      </div>
    </PageWrapper>
  );
};

export default ChatAssistantPage;
