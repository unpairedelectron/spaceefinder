import { Metadata } from 'next';
import { Shield, Lock, Eye, FileText, Bell, Users } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy | Safe Space Finder',
  description: 'Safe Space Finder Privacy Policy and HIPAA Notice of Privacy Practices',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-purple-600 to-blue-600 text-white py-12 sm:py-16 md:py-20 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-xs sm:text-sm font-medium mb-4 md:mb-6">
              <Shield className="w-4 h-4" />
              <span>HIPAA Compliant & Secure</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 md:mb-6">
              Privacy Policy & HIPAA Notice
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-purple-100">
              Your privacy and security are our top priorities
            </p>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-16 max-w-5xl">
        <div className="prose prose-sm sm:prose-base lg:prose-lg max-w-none">
          <div className="bg-blue-50 p-4 md:p-6 rounded-xl mb-8 md:mb-12">
            <p className="text-xs sm:text-sm text-gray-600 mb-0">
              <strong>Last Updated:</strong> October 14, 2025<br />
              <strong>Effective Date:</strong> October 14, 2025
            </p>
          </div>

        {/* Introduction */}
        <section className="mb-8 md:mb-12">
          <div className="flex items-center gap-3 mb-4 md:mb-6">
            <FileText className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-purple-600" />
            <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold mb-0">1. Introduction</h2>
          </div>
          <p className="text-sm sm:text-base md:text-lg">
            Safe Space Finder ("we," "our," or "us") is committed to protecting your privacy and 
            complying with the Health Insurance Portability and Accountability Act (HIPAA) and 
            other applicable privacy laws. This Privacy Policy explains how we collect, use, 
            disclose, and safeguard your information when you use our platform.
          </p>
          <p className="text-sm sm:text-base md:text-lg">
            As a HIPAA Business Associate, we handle Protected Health Information (PHI) on behalf 
            of covered entities (healthcare providers) who use our platform. This document serves 
            as both our Privacy Policy and Notice of Privacy Practices.
          </p>
        </section>

        {/* Information We Collect */}
        <section className="mb-8 md:mb-12">
          <div className="flex items-center gap-3 mb-4 md:mb-6">
            <Eye className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-blue-600" />
            <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold mb-0">2. Information We Collect</h2>
          </div>
          
          <h3 className="text-lg sm:text-xl md:text-2xl font-semibold mb-3">2.1 Personal Information</h3>
          <ul className="list-disc pl-4 sm:pl-6 mb-4 space-y-2 text-sm sm:text-base">
            <li><strong>Account Information:</strong> Name, email address, phone number, date of birth</li>
            <li><strong>Profile Information:</strong> Gender identity, pronouns, accessibility needs, community affiliations</li>
            <li><strong>Location Data:</strong> City, state, zip code (for finding nearby safe spaces)</li>
            <li><strong>Authentication Data:</strong> Password (encrypted), login credentials</li>
          </ul>

          <h3 className="text-lg sm:text-xl md:text-2xl font-semibold mb-3">2.2 Protected Health Information (PHI)</h3>
          <p className="text-sm sm:text-base">When you use our telehealth services, we collect and store:</p>
          <ul className="list-disc pl-4 sm:pl-6 mb-4 space-y-2 text-sm sm:text-base">
            <li><strong>Session Information:</strong> Appointment dates, times, provider names</li>
            <li><strong>Clinical Notes:</strong> Session notes, diagnosis, treatment plans (encrypted)</li>
            <li><strong>Session Recordings:</strong> Video/audio recordings (with consent, stored for 30 days)</li>
            <li><strong>Consent Records:</strong> Electronic signatures, consent timestamps</li>
            <li><strong>Health Data:</strong> Medications, medical history, mental health information</li>
          </ul>

          <h3 className="text-lg sm:text-xl md:text-2xl font-semibold mb-3">2.3 Usage Information</h3>
          <ul className="list-disc pl-4 sm:pl-6 mb-4 space-y-2 text-sm sm:text-base">
            <li><strong>Technical Data:</strong> IP address, browser type, device information</li>
            <li><strong>Activity Data:</strong> Pages visited, features used, search queries</li>
            <li><strong>Analytics Data:</strong> Usage patterns, performance metrics</li>
            <li><strong>Cookies:</strong> Session cookies, preference cookies, analytics cookies</li>
          </ul>

          <h3 className="text-lg sm:text-xl md:text-2xl font-semibold mb-3">2.4 Community Content</h3>
          <ul className="list-disc pl-4 sm:pl-6 mb-4 space-y-2 text-sm sm:text-base">
            <li><strong>Forum Posts:</strong> Public discussions, replies, comments</li>
            <li><strong>Support Group Content:</strong> Private group messages (visible to group members only)</li>
            <li><strong>Reviews:</strong> Space ratings, provider reviews</li>
          </ul>
        </section>

        {/* HIPAA Business Associate Role */}
        <section className="mb-8 md:mb-12 bg-blue-50 p-4 sm:p-6 md:p-8 rounded-xl">
          <div className="flex items-center gap-3 mb-4 md:mb-6">
            <Shield className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-blue-600" />
            <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold mb-0">3. HIPAA Business Associate Role</h2>
          </div>
          <p className="text-sm sm:text-base md:text-lg">
            Safe Space Finder acts as a <strong>Business Associate</strong> under HIPAA when providing 
            telehealth services to covered entities (healthcare providers). This means:
          </p>
          <ul className="list-disc pl-4 sm:pl-6 mb-0 space-y-2 text-sm sm:text-base">
            <li>We handle PHI on behalf of healthcare providers</li>
            <li>We have executed Business Associate Agreements (BAAs) with covered entities</li>
            <li>We comply with HIPAA Privacy Rule (45 CFR Part 164, Subpart E)</li>
            <li>We comply with HIPAA Security Rule (45 CFR Part 164, Subpart C)</li>
            <li>We comply with HIPAA Breach Notification Rule (45 CFR Part 164, Subpart D)</li>
          </ul>
        </section>

        {/* How We Use Your Information */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">4. How We Use Your Information</h2>
          
          <h3 className="text-xl font-semibold mb-3">4.1 Permitted Uses of PHI</h3>
          <p>We use PHI only for the following permitted purposes:</p>
          <ul className="list-disc pl-6 mb-4">
            <li><strong>Treatment:</strong> Facilitating telehealth sessions between patients and providers</li>
            <li><strong>Healthcare Operations:</strong> Quality improvement, training, credentialing</li>
            <li><strong>Payment:</strong> Processing billing and insurance claims (if applicable)</li>
            <li><strong>Legal Requirements:</strong> Complying with court orders, subpoenas, regulatory requirements</li>
          </ul>

          <h3 className="text-xl font-semibold mb-3">4.2 Other Uses</h3>
          <ul className="list-disc pl-6 mb-4">
            <li><strong>Platform Services:</strong> Providing search, booking, community features</li>
            <li><strong>Communication:</strong> Sending appointment reminders, service updates</li>
            <li><strong>Security:</strong> Fraud prevention, abuse detection, security monitoring</li>
            <li><strong>Analytics:</strong> Improving platform performance and user experience (de-identified data only)</li>
          </ul>
        </section>

        {/* Information Sharing */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">5. Information Sharing and Disclosure</h2>
          
          <h3 className="text-xl font-semibold mb-3">5.1 When We Share PHI</h3>
          <p>We only share PHI in the following limited circumstances:</p>
          <ul className="list-disc pl-6 mb-4">
            <li><strong>With Your Healthcare Provider:</strong> Telehealth sessions, clinical notes</li>
            <li><strong>With Your Consent:</strong> When you explicitly authorize disclosure</li>
            <li><strong>Business Associates:</strong> Service providers with signed BAAs (e.g., video platform, cloud storage)</li>
            <li><strong>Legal Requirements:</strong> Court orders, public health authorities, law enforcement (as required by law)</li>
            <li><strong>Emergency Situations:</strong> To prevent serious harm or threat to health/safety</li>
          </ul>

          <h3 className="text-xl font-semibold mb-3">5.2 Third-Party Service Providers</h3>
          <p>We work with HIPAA-compliant service providers who have signed BAAs:</p>
          <ul className="list-disc pl-6 mb-4">
            <li><strong>Daily.co:</strong> Video conferencing for telehealth sessions</li>
            <li><strong>Supabase/PostgreSQL:</strong> Encrypted database hosting</li>
            <li><strong>AWS:</strong> Cloud storage and backup services</li>
          </ul>

          <h3 className="text-xl font-semibold mb-3">5.3 We Never Share PHI For:</h3>
          <ul className="list-disc pl-6 mb-4">
            <li>Marketing or advertising purposes</li>
            <li>Sale of information to third parties</li>
            <li>Fundraising activities</li>
          </ul>
        </section>

        {/* Security Safeguards */}
        <section className="mb-12 bg-green-50 p-6 rounded-lg">
          <h2 className="text-2xl font-semibold mb-4">6. Security Safeguards</h2>
          <p>
            We implement comprehensive security measures to protect your information:
          </p>

          <h3 className="text-xl font-semibold mb-3">6.1 Technical Safeguards</h3>
          <ul className="list-disc pl-6 mb-4">
            <li><strong>Encryption:</strong> All session notes encrypted using AES-256-GCM encryption</li>
            <li><strong>Transmission Security:</strong> TLS 1.3 encryption for all data in transit</li>
            <li><strong>Access Controls:</strong> Multi-factor authentication, role-based permissions</li>
            <li><strong>Audit Logging:</strong> Comprehensive logging of all PHI access with 7-year retention</li>
            <li><strong>Key Rotation:</strong> Automatic encryption key rotation every 90 days</li>
          </ul>

          <h3 className="text-xl font-semibold mb-3">6.2 Administrative Safeguards</h3>
          <ul className="list-disc pl-6 mb-4">
            <li><strong>Security Risk Assessments:</strong> Annual comprehensive security audits</li>
            <li><strong>Workforce Training:</strong> HIPAA privacy and security training for all staff</li>
            <li><strong>Incident Response Plan:</strong> Documented procedures for security incidents</li>
            <li><strong>Access Management:</strong> Principle of least privilege, quarterly access reviews</li>
          </ul>

          <h3 className="text-xl font-semibold mb-3">6.3 Physical Safeguards</h3>
          <ul className="list-disc pl-6 mb-4">
            <li><strong>Data Center Security:</strong> SOC 2 Type II certified facilities</li>
            <li><strong>Workstation Security:</strong> Encrypted devices, screen locks, clean desk policy</li>
            <li><strong>Device Controls:</strong> Mobile device management, remote wipe capabilities</li>
          </ul>
        </section>

        {/* Data Retention */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">7. Data Retention and Deletion</h2>
          <p>
            We retain information in accordance with HIPAA requirements and industry best practices:
          </p>

          <h3 className="text-xl font-semibold mb-3">7.1 Retention Periods</h3>
          <ul className="list-disc pl-6 mb-4">
            <li><strong>Video Recordings:</strong> Automatically deleted after 30 days</li>
            <li><strong>Session Notes:</strong> Retained for 7 years, then archived</li>
            <li><strong>Audit Logs:</strong> Retained for minimum 6 years (HIPAA requirement)</li>
            <li><strong>Archived Clinical Records:</strong> Retained indefinitely until patient requests deletion</li>
            <li><strong>Account Information:</strong> Retained while account is active, deleted upon account closure</li>
          </ul>

          <h3 className="text-xl font-semibold mb-3">7.2 Automated Deletion</h3>
          <p>
            Our Data Retention Service runs daily to automatically:
          </p>
          <ul className="list-disc pl-6 mb-4">
            <li>Delete video recordings older than 30 days</li>
            <li>Archive session notes older than 7 years</li>
            <li>Delete audit logs older than 6 years</li>
            <li>Remove expired analytics data</li>
          </ul>
        </section>

        {/* Your Rights */}
        <section className="mb-12 bg-purple-50 p-6 rounded-lg">
          <h2 className="text-2xl font-semibold mb-4">8. Your Rights Under HIPAA</h2>
          <p>You have the following rights regarding your PHI:</p>

          <h3 className="text-xl font-semibold mb-3">8.1 Right to Access</h3>
          <p>
            You can request copies of your PHI. We will provide access within 30 days.
            Contact: <a href="mailto:privacy@safespacefinder.com" className="text-blue-600">privacy@safespacefinder.com</a>
          </p>

          <h3 className="text-xl font-semibold mb-3">8.2 Right to Amend</h3>
          <p>
            You can request corrections to inaccurate or incomplete PHI. Your provider must approve amendments.
          </p>

          <h3 className="text-xl font-semibold mb-3">8.3 Right to Accounting of Disclosures</h3>
          <p>
            You can request a list of PHI disclosures for the past 6 years. We will provide within 60 days.
          </p>

          <h3 className="text-xl font-semibold mb-3">8.4 Right to Request Restrictions</h3>
          <p>
            You can request limits on how we use or disclose PHI. We will consider all requests but are not required to agree.
          </p>

          <h3 className="text-xl font-semibold mb-3">8.5 Right to Confidential Communications</h3>
          <p>
            You can request that we communicate with you in a specific way or at a specific location.
          </p>

          <h3 className="text-xl font-semibold mb-3">8.6 Right to Revoke Consent</h3>
          <p>
            You can withdraw consent for recording or data sharing at any time. This does not affect 
            information already collected.
          </p>

          <h3 className="text-xl font-semibold mb-3">8.7 Right to a Copy of This Notice</h3>
          <p>
            You can request a paper copy of this Privacy Policy at any time.
          </p>
        </section>

        {/* Breach Notification */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">9. Breach Notification</h2>
          <p>
            In the event of a breach of unsecured PHI, we will:
          </p>
          <ul className="list-disc pl-6 mb-4">
            <li><strong>Individual Notification:</strong> Notify affected individuals within 60 days by mail</li>
            <li><strong>HHS Notification:</strong> Report to U.S. Department of Health and Human Services</li>
            <li><strong>Media Notification:</strong> Notify prominent media outlets if breach affects 500+ individuals in a jurisdiction</li>
            <li><strong>Covered Entity Notification:</strong> Notify your healthcare provider within 24 hours</li>
          </ul>

          <p className="mt-4">
            Breach notifications will include:
          </p>
          <ul className="list-disc pl-6 mb-4">
            <li>Description of what happened</li>
            <li>Types of information involved</li>
            <li>Steps you should take to protect yourself</li>
            <li>What we're doing to investigate and mitigate</li>
            <li>Contact information for questions</li>
          </ul>
        </section>

        {/* Children's Privacy */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">10. Children's Privacy</h2>
          <p>
            Our platform is not intended for individuals under 13 years of age. For users aged 13-17, 
            we require parental/guardian consent before collecting PHI. We comply with COPPA 
            (Children's Online Privacy Protection Act) requirements.
          </p>
        </section>

        {/* International Users */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">11. International Users</h2>
          <p>
            Our services are based in the United States. If you access our platform from outside 
            the U.S., your information will be transferred to and stored in the U.S., where privacy 
            laws may differ from your country. By using our services, you consent to this transfer.
          </p>
        </section>

        {/* Changes to This Policy */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">12. Changes to This Privacy Policy</h2>
          <p>
            We may update this Privacy Policy periodically to reflect changes in our practices or 
            legal requirements. Material changes will be posted on our website with an updated 
            "Last Updated" date. For significant changes affecting PHI, we will provide direct notice.
          </p>
        </section>

        {/* Contact Information */}
        <section className="mb-12 bg-gray-50 p-6 rounded-lg">
          <h2 className="text-2xl font-semibold mb-4">13. Contact Information</h2>
          
          <h3 className="text-xl font-semibold mb-3">Privacy Officer</h3>
          <p>
            For privacy-related questions or to exercise your rights:
          </p>
          <ul className="list-none mb-4">
            <li><strong>Email:</strong> <a href="mailto:privacy@safespacefinder.com" className="text-blue-600">privacy@safespacefinder.com</a></li>
            <li><strong>Phone:</strong> [Phone Number]</li>
            <li><strong>Mail:</strong> Safe Space Finder, Attn: Privacy Officer, [Address]</li>
          </ul>

          <h3 className="text-xl font-semibold mb-3">Security Incidents</h3>
          <p>
            To report a security incident or suspected breach:
          </p>
          <ul className="list-none mb-4">
            <li><strong>Email:</strong> <a href="mailto:security@safespacefinder.com" className="text-blue-600">security@safespacefinder.com</a></li>
            <li><strong>Available:</strong> 24/7 for security incidents</li>
          </ul>

          <h3 className="text-xl font-semibold mb-3">Complaints</h3>
          <p>
            If you believe your privacy rights have been violated:
          </p>
          <ul className="list-none mb-4">
            <li><strong>Internal:</strong> Contact our Privacy Officer (above)</li>
            <li><strong>External:</strong> File a complaint with the U.S. Department of Health and Human Services</li>
            <li>
              <strong>HHS Office for Civil Rights:</strong> <a href="https://www.hhs.gov/ocr/privacy/hipaa/complaints/" className="text-blue-600" target="_blank" rel="noopener noreferrer">https://www.hhs.gov/ocr/privacy/hipaa/complaints/</a>
            </li>
          </ul>

          <p className="mt-4 font-semibold">
            No Retaliation: You will not be retaliated against for filing a complaint.
          </p>
        </section>

        {/* Acknowledgment */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">14. Acknowledgment</h2>
          <p>
            By using Safe Space Finder, you acknowledge that you have read and understood this 
            Privacy Policy and consent to the collection, use, and disclosure of your information 
            as described herein.
          </p>
          <p className="mt-4">
            For telehealth services, you will be asked to provide explicit consent through our 
            Consent Modal before your first session. This consent covers:
          </p>
          <ul className="list-disc pl-6 mb-4">
            <li>Video/audio recording (optional)</li>
            <li>Data sharing with your healthcare provider</li>
            <li>Treatment via telehealth platform</li>
          </ul>
        </section>

        {/* Legal Framework */}
        <section className="mb-8 md:mb-12">
          <div className="flex items-center gap-3 mb-4 md:mb-6">
            <Lock className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-green-600" />
            <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold mb-0">15. Legal Framework</h2>
          </div>
          <p className="text-sm sm:text-base">
            This Privacy Policy and our data practices comply with:
          </p>
          <ul className="list-disc pl-4 sm:pl-6 mb-0 space-y-2 text-sm sm:text-base">
            <li><strong>HIPAA:</strong> Health Insurance Portability and Accountability Act (1996)</li>
            <li><strong>HITECH Act:</strong> Health Information Technology for Economic and Clinical Health Act (2009)</li>
            <li><strong>COPPA:</strong> Children's Online Privacy Protection Act</li>
            <li><strong>State Laws:</strong> California CCPA, other state privacy laws (as applicable)</li>
          </ul>
        </section>

        <hr className="my-6 md:my-8" />

        <div className="bg-gray-50 p-4 sm:p-6 rounded-xl">
          <p className="text-xs sm:text-sm text-gray-600 mb-0">
            <strong>Document Version:</strong> 1.0<br />
            <strong>Last Reviewed:</strong> October 14, 2025<br />
            <strong>Next Review Date:</strong> October 14, 2026
          </p>
        </div>
        </div>
      </div>
    </div>
  );
}
