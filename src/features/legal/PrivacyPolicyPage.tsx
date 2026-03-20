/**
 * Privacy Policy Page
 */

import React from 'react';
import './LegalPages.css';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="legal-page">
      <div className="legal-content">
        <h1>Privacy Policy</h1>
        <p className="last-updated">Last updated: March 20, 2026</p>

        <section>
          <h2>1. Introduction</h2>
          <p>
            AushadhiAI ("we", "our", or "us") is committed to protecting your privacy. This
            Privacy Policy explains how we collect, use, disclose, and safeguard your information
            when you use our mobile application and website (the "Service").
          </p>
        </section>

        <section>
          <h2>2. Information We Collect</h2>
          <p>
            We may collect information about you in a variety of ways depending on your
            interaction with our Service:
          </p>
          <ul>
            <li>
              <strong>Personal Information:</strong> Name, email address, phone number, and
              location (with your permission)
            </li>
            <li>
              <strong>Health Information:</strong> Medicine preferences, search history, and
              saved comparisons
            </li>
            <li>
              <strong>Device Information:</strong> Device type, operating system, browser type,
              and IP address
            </li>
            <li>
              <strong>Usage Data:</strong> How you interact with the Service, including pages
              viewed and links clicked
            </li>
            <li>
              <strong>Feedback:</strong> Any feedback or support requests you submit
            </li>
          </ul>
        </section>

        <section>
          <h2>3. How We Use Your Information</h2>
          <p>We use the information we collect to:</p>
          <ul>
            <li>Provide, operate, and maintain the Service</li>
            <li>Send you service-related announcements and updates</li>
            <li>Respond to your inquiries and support requests</li>
            <li>Analyze service usage to improve user experience</li>
            <li>Prevent fraudulent transactions and other illegal activities</li>
            <li>Comply with legal requirements and regulations</li>
          </ul>
        </section>

        <section>
          <h2>4. Data Security</h2>
          <p>
            We implement appropriate technical and organizational measures to protect your
            personal information against unauthorized access, alteration, disclosure, or
            destruction. However, no method of transmission over the Internet is 100% secure.
          </p>
        </section>

        <section>
          <h2>5. Third-Party Services</h2>
          <p>
            We use third-party services (Firebase, Analytics) that may collect information
            about you. These services have their own privacy policies, and we encourage you to
            review them.
          </p>
        </section>

        <section>
          <h2>6. Local Storage</h2>
          <p>
            Your search history, favorites, and saved comparisons are stored locally in your
            browser. This data is not transmitted to our servers unless you explicitly choose
            to sync it.
          </p>
        </section>

        <section>
          <h2>7. Cookies and Tracking</h2>
          <p>
            We use cookies and similar tracking technologies to track activity on the Service
            and hold certain information. You can instruct your browser to refuse cookies or
            alert you when cookies are being sent.
          </p>
        </section>

        <section>
          <h2>8. Your Rights and Choices</h2>
          <p>You have the right to:</p>
          <ul>
            <li>Access the personal information we hold about you</li>
            <li>Request correction of inaccurate data</li>
            <li>Request deletion of your data</li>
            <li>Opt-out of marketing communications</li>
            <li>Export your data in a portable format</li>
          </ul>
        </section>

        <section>
          <h2>9. Children's Privacy</h2>
          <p>
            The Service is not directed to children under the age of 13. We do not knowingly
            collect personal information from children under 13. If we become aware of such
            collection, we will take appropriate steps to delete the information.
          </p>
        </section>

        <section>
          <h2>10. Data Retention</h2>
          <p>
            We retain personal information for as long as necessary to provide the Service and
            fulfill the purposes outlined in this Privacy Policy. You can request deletion of
            your data at any time.
          </p>
        </section>

        <section>
          <h2>11. International Data Transfer</h2>
          <p>
            Your information may be transferred to and maintained on computers located outside
            your state, province, country, or jurisdiction. By using the Service, you consent
            to such transfer.
          </p>
        </section>

        <section>
          <h2>12. GDPR Compliance (EU Users)</h2>
          <p>
            If you are located in the European Union, we process your data based on your
            consent or legitimate interests. You have additional rights including the right to
            data portability and the right to lodge a complaint with your supervisory authority.
          </p>
        </section>

        <section>
          <h2>13. CCPA Compliance (California Users)</h2>
          <p>
            If you are a California resident, you have specific rights under the California
            Consumer Privacy Act (CCPA). Please contact us for more information about your rights.
          </p>
        </section>

        <section>
          <h2>14. Changes to This Privacy Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. We will notify you of any
            changes by posting the new Privacy Policy on this page and updating the "Last
            Updated" date.
          </p>
        </section>

        <section>
          <h2>15. Contact Us</h2>
          <p>
            If you have questions about this Privacy Policy or our privacy practices, please
            contact us at:
          </p>
          <p>
            <strong>Email:</strong> privacy@pharmaintel.com
            <br />
            <strong>Address:</strong> AushadhiAI Support, India
          </p>
        </section>

        <div className="legal-footer">
          <p>
            By using AushadhiAI, you acknowledge that you have read and understood this Privacy
            Policy and agree to its terms.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;
