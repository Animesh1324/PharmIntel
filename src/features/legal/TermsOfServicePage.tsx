/**
 * Terms of Service Page
 */

import React from 'react';
import './LegalPages.css';

export const TermsOfServicePage: React.FC = () => {
  return (
    <div className="legal-page">
      <div className="legal-content">
        <h1>Terms of Service</h1>
        <p className="last-updated">Last updated: March 20, 2026</p>

        <section>
          <h2>1. Agreement to Terms</h2>
          <p>
            By accessing and using AushadhiAI (the "Service"), you accept and agree to be
            bound by and comply with these Terms of Service. If you do not agree to abide by
            the above, please do not use this service.
          </p>
        </section>

        <section>
          <h2>2. License to Use</h2>
          <p>
            Subject to your acceptance of these Terms, we grant you a limited, non-exclusive,
            non-transferable license to use the Service for personal, non-commercial purposes.
            You agree not to reproduce, duplicate, copy, sell, resell, or exploit any portion
            of the Service.
          </p>
        </section>

        <section>
          <h2>3. User Responsibilities</h2>
          <p>You agree to:</p>
          <ul>
            <li>Use the Service only for lawful purposes and in accordance with these Terms</li>
            <li>
              Not use the Service in any way that could damage, disable, or impair the Service
            </li>
            <li>Not attempt to gain unauthorized access to the Service or its systems</li>
            <li>Not engage in any conduct that restricts or inhibits anyone's use or enjoyment</li>
            <li>
              Not post content that is illegal, abusive, defamatory, obscene, or otherwise
              objectionable
            </li>
          </ul>
        </section>

        <section>
          <h2>4. Medical Disclaimer</h2>
          <p>
            <strong>IMPORTANT:</strong> AushadhiAI is not a substitute for professional
            medical advice, diagnosis, or treatment. The information provided through the
            Service is for educational purposes only.
          </p>
          <ul>
            <li>
              Always consult with a qualified healthcare professional before making any medical
              decisions
            </li>
            <li>
              Do not rely solely on information from AushadhiAI for medical diagnosis or
              treatment
            </li>
            <li>
              We are not liable for any medical decisions or outcomes resulting from use of our
              Service
            </li>
            <li>If you have a medical emergency, contact emergency services immediately</li>
          </ul>
        </section>

        <section>
          <h2>5. Accuracy of Information</h2>
          <p>
            We strive to provide accurate and up-to-date information about medicines and
            pharmaceutical products. However:
          </p>
          <ul>
            <li>We do not guarantee the accuracy, completeness, or timeliness of any information</li>
            <li>
              Medicine information may change and you should verify with official sources or
              healthcare providers
            </li>
            <li>
              Users should independently verify critical information before making healthcare
              decisions
            </li>
          </ul>
        </section>

        <section>
          <h2>6. Intellectual Property Rights</h2>
          <p>
            All content, features, and functionality of the Service are owned by AushadhiAI,
            its licensors, or other providers of such material and are protected by copyright
            and other intellectual property laws.
          </p>
        </section>

        <section>
          <h2>7. User-Generated Content</h2>
          <p>
            Any feedback, suggestions, or content you submit becomes our property. We may use
            such content for any purpose without attribution or compensation to you.
          </p>
        </section>

        <section>
          <h2>8. Third-Party Links</h2>
          <p>
            The Service may contain links to third-party websites. We are not responsible for
            the content, accuracy, or practices of these external sites. Your access to and use
            of third-party websites is at your own risk.
          </p>
        </section>

        <section>
          <h2>9. Limitation of Liability</h2>
          <p>
            To the fullest extent permitted by law, AushadhiAI and its authors, owners,
            operators, and licensors shall not be liable for any indirect, incidental,
            consequential, or punitive damages, including lost profits, arising from or related
            to your use of the Service.
          </p>
        </section>

        <section>
          <h2>10. Disclaimer of Warranties</h2>
          <p>
            The Service is provided on an "AS IS" and "AS AVAILABLE" basis. We disclaim all
            warranties, including implied warranties of merchantability and fitness for a
            particular purpose. We do not warrant that the Service will be uninterrupted or
            error-free.
          </p>
        </section>

        <section>
          <h2>11. Indemnification</h2>
          <p>
            You agree to indemnify and hold harmless AushadhiAI and its officers, directors,
            employees, and agents from any claims, liabilities, damages, losses, costs, or
            expenses arising from your use of the Service or violation of these Terms.
          </p>
        </section>

        <section>
          <h2>12. Termination</h2>
          <p>
            We reserve the right to terminate or suspend your access to the Service at any time,
            without notice, for conduct that we believe violates these Terms or is harmful to
            other users or the Service.
          </p>
        </section>

        <section>
          <h2>13. Modifications to the Service</h2>
          <p>
            We reserve the right to modify or discontinue the Service at any time. We are not
            liable to you or any third party for any modifications or discontinuance of the
            Service.
          </p>
        </section>

        <section>
          <h2>14. Governing Law</h2>
          <p>
            These Terms and Conditions are governed by and construed in accordance with the laws
            of India, and you irrevocably submit to the exclusive jurisdiction of the courts
            located in India.
          </p>
        </section>

        <section>
          <h2>15. Severability</h2>
          <p>
            If any provision of these Terms is found to be invalid or unenforceable, the
            remaining provisions shall remain in force.
          </p>
        </section>

        <section>
          <h2>16. Entire Agreement</h2>
          <p>
            These Terms of Service, together with our Privacy Policy, constitute the entire
            agreement between you and AushadhiAI regarding the use of the Service.
          </p>
        </section>

        <section>
          <h2>17. Changes to Terms</h2>
          <p>
            We may update these Terms of Service at any time. Continued use of the Service after
            such modifications constitutes your acceptance of the updated Terms.
          </p>
        </section>

        <section>
          <h2>18. Contact Information</h2>
          <p>
            If you have any questions about these Terms of Service, please contact us at:
          </p>
          <p>
            <strong>Email:</strong> support@pharmaintel.com
            <br />
            <strong>Address:</strong> AushadhiAI, India
          </p>
        </section>

        <div className="legal-footer">
          <p>
            By using AushadhiAI, you acknowledge that you have read, understood, and agree to
            be bound by these Terms of Service.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TermsOfServicePage;
