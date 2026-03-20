/**
 * User Feedback Component
 * Modal for collecting user feedback, bug reports, and feature requests
 */

import React, { useState } from 'react';
import { errorLogger } from '@/features/services';
import './FeedbackModal.css';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId?: string;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  userId,
}) => {
  const isFeedbackType = (value: string): value is 'bug' | 'feature' | 'general' =>
    value === 'bug' || value === 'feature' || value === 'general';

  const [feedbackType, setFeedbackType] = useState<'bug' | 'feature' | 'general'>('general');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!message.trim()) {
      setSubmitStatus('error');
      errorLogger.logWarning('Feedback submission with empty message');
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Log feedback submission
      const feedbackId = errorLogger.logInfo(`User Feedback: ${feedbackType}`, {
        userId,
        userEmail: email,
        action: 'feedback_submission',
        metadata: {
          type: feedbackType,
          message: message.substring(0, 100), // Log first 100 chars
          email,
        },
      });

      // Send feedback to backend (implement your endpoint)
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: feedbackType,
          message,
          email,
          userId,
          feedbackId,
          timestamp: new Date().toISOString(),
          userAgent: navigator.userAgent,
          url: window.location.href,
        }),
      }).catch((error) => {
        // If backend not available, store locally
        errorLogger.logWarning('Feedback API not available, storing locally', {
          metadata: { error: error.message },
        });
        
        // Store in localStorage as fallback
        const localFeedback = JSON.parse(
          localStorage.getItem('pharmaIntel_feedback') || '[]'
        );
        localFeedback.push({
          type: feedbackType,
          message,
          email,
          userId,
          feedbackId,
          timestamp: new Date().toISOString(),
        });
        localStorage.setItem('pharmaIntel_feedback', JSON.stringify(localFeedback));
        
        return { ok: true };
      });

      if (response?.ok) {
        setSubmitStatus('success');
        setMessage('');
        setEmail('');
        setFeedbackType('general');
        
        // Auto-close after 2 seconds
        setTimeout(() => {
          onClose();
          setSubmitStatus('idle');
        }, 2000);
      } else {
        throw new Error('Failed to submit feedback');
      }
    } catch (error) {
      setSubmitStatus('error');
      errorLogger.logError(
        error instanceof Error ? error : 'Failed to submit feedback',
        { userId, action: 'feedback_submission_error' }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="feedback-modal-overlay" onClick={onClose}>
      <div className="feedback-modal" onClick={(e) => e.stopPropagation()}>
        <div className="feedback-modal-header">
          <h2>Send Feedback</h2>
          <button
            className="feedback-modal-close"
            onClick={onClose}
            aria-label="Close feedback modal"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="feedback-form">
          <div className="feedback-form-group">
            <label htmlFor="feedbackType">Feedback Type *</label>
            <select
              id="feedbackType"
              value={feedbackType}
              onChange={(e) => {
                const nextType = e.target.value;
                if (isFeedbackType(nextType)) {
                  setFeedbackType(nextType);
                }
              }}
              className="feedback-select"
            >
              <option value="general">General Feedback</option>
              <option value="bug">Bug Report</option>
              <option value="feature">Feature Request</option>
            </select>
          </div>

          <div className="feedback-form-group">
            <label htmlFor="message">Message *</label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                feedbackType === 'bug'
                  ? 'Describe the bug you encountered...'
                  : feedbackType === 'feature'
                    ? 'Describe the feature you would like...'
                    : 'Share your feedback...'
              }
              className="feedback-textarea"
              rows={6}
              maxLength={1000}
              required
            />
            <small className="feedback-char-count">
              {message.length}/1000
            </small>
          </div>

          <div className="feedback-form-group">
            <label htmlFor="email">Email (optional)</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@example.com"
              className="feedback-input"
            />
            <small>We'll use this to follow up on your feedback</small>
          </div>

          {submitStatus === 'success' && (
            <div className="feedback-success-message">
              ✓ Thank you for your feedback! We appreciate your input.
            </div>
          )}

          {submitStatus === 'error' && (
            <div className="feedback-error-message">
              ✗ Failed to submit feedback. Please try again.
            </div>
          )}

          <div className="feedback-button-group">
            <button
              type="button"
              onClick={onClose}
              className="feedback-btn-cancel"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="feedback-btn-submit"
              disabled={isSubmitting || !message.trim()}
            >
              {isSubmitting ? 'Sending...' : 'Send Feedback'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FeedbackModal;
