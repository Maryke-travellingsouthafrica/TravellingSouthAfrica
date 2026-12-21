import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';
import { COMPANY, informationOfficerPhone } from '@/lib/company';
import {
  Details,
  Email,
  ExternalLink,
  LegalPage,
  List,
  P,
  Section,
  SignOff,
  SubSection,
  Subtitle,
} from '@/components/legal/legal-page';

export const metadata: Metadata = pageMetadata({
  title: 'Privacy Policy',
  description:
    'How Travelling South Africa collects, uses and protects your personal information when you use our website.',
  path: '/privacy-policy',
});

// Text: client-brief-2026-12/docs/privacy-policy.txt (December 2026), unchanged except the
// company name (from COMPANY) and the cookie-information sentence the client asked to remove.
export default function PrivacyPolicyPage() {
  return (
    <LegalPage title="Privacy Policy" subtitle={<Subtitle>TravellingSouthAfrica.co.za</Subtitle>}>
      <Section title="1. Introduction">
        <P>{`TravellingSouthAfrica.co.za ("TSA", "we", "our" or "us") is operated by ${COMPANY.legalName}, a company registered in the Republic of South Africa.`}</P>
        <P>We respect your privacy and are committed to protecting personal information in accordance with the Protection of Personal Information Act 4 of 2013 (POPIA).</P>
        <P>This Privacy Policy explains how we collect, use, store, protect and share personal information when you visit or use our website.</P>
        <P>For purposes of POPIA, our company acts as the Responsible Party for personal information processed in connection with our platform, where applicable.</P>
      </Section>

      <Section title="2. Personal Information We May Collect">
        <P>Depending on how you use our website, we may collect the following categories of information:</P>
        <SubSection title="2.1 Website Visitors">
          <List
            items={[
              'Basic technical information.',
              'Device and browser information.',
              'Website usage and interaction information.',
              'IP address and relevant security logs.',
              'Cookie and analytics information, where applicable.',
            ]}
          />
        </SubSection>
        <SubSection title="2.2 Registered Users">
          <P>When you create an account, we may collect:</P>
          <List
            items={[
              'Name and surname.',
              'Email address.',
              'Login and account information.',
              'Information necessary to authenticate your account.',
              'Saved trips, itineraries and travel notes.',
              'Preferences and other information you choose to provide.',
            ]}
          />
        </SubSection>
        <SubSection title="2.3 Contact and Enquiry Information">
          <P>When you contact us, we may collect your name, email address, telephone number and the information contained in your enquiry.</P>
        </SubSection>
        <SubSection title="2.4 Business Listing Information">
          <P>Where businesses request a listing, we may collect:</P>
          <List
            items={[
              'Business name and contact details.',
              'Business address and location.',
              'Business descriptions and service information.',
              'Photographs, logos and promotional materials.',
              'Contact details of the business representative.',
              'Invoicing and payment confirmation information.',
            ]}
          />
        </SubSection>
        <SubSection title="2.5 EFT Payment Information">
          <P>For business listing payments, we may retain invoice details, payment references, payment dates and confirmation that funds have been received.</P>
          <P>TSA does not require users to provide online banking passwords or PINs.</P>
        </SubSection>
      </Section>

      <Section title="3. How We Use Personal Information">
        <P>Personal information may be processed for the following purposes:</P>
        <List
          items={[
            'Creating and managing user accounts.',
            'Providing saved trip and itinerary functionality.',
            'Responding to enquiries and support requests.',
            'Publishing and managing business listings.',
            'Processing invoices and confirming EFT payments.',
            'Improving website functionality and user experience.',
            'Monitoring website performance and security.',
            'Preventing fraud, misuse and unauthorised access.',
            'Communicating important service information.',
            'Meeting applicable legal and regulatory obligations.',
          ]}
        />
        <P>We will process personal information only where there is an appropriate lawful justification under POPIA.</P>
      </Section>

      <Section title="4. Sharing of Personal Information">
        <P>We do not sell personal information to third parties.</P>
        <P>Personal information may be shared where necessary with authorised service providers who assist us in operating our website and delivering our services.</P>
        <P>These may include:</P>
        <List
          items={[
            'Website hosting and infrastructure providers.',
            'Account authentication and database providers.',
            'Website analytics providers.',
            'Email and communication providers.',
            'Website security and technical support providers.',
          ]}
        />
        <P>We may also disclose information where required by law, a court order or a lawful regulatory request.</P>
        <P>Where we use operators to process personal information on our behalf, appropriate contractual and security requirements will apply.</P>
      </Section>

      <Section title="5. Third-Party Business Listings">
        <P>Our platform displays information about independent tourism businesses.</P>
        <P>Business contact information and promotional material may be publicly visible on the website.</P>
        <P>Travellers may use this information to contact businesses directly.</P>
        <P>TSA is not responsible for the privacy practices of independent businesses. Once you contact a third-party business, its own privacy policies and practices will apply.</P>
      </Section>

      <Section title="6. Cookies and Website Analytics">
        <P>Our website may use cookies and similar technologies to:</P>
        <List
          items={[
            'Support website functionality.',
            'Maintain user sessions.',
            'Improve the browsing experience.',
            'Understand website traffic and usage.',
            'Monitor technical performance.',
          ]}
        />
        <P>Where applicable, users may manage cookie preferences through available website settings or their browser.</P>
      </Section>

      <Section title="7. Storage and Security of Personal Information">
        <P>We take reasonable technical and organisational measures to protect personal information against loss, unauthorised access, misuse, alteration and disclosure.</P>
        <P>These measures may include access controls, authentication, secure hosting and appropriate security monitoring.</P>
        <P>No electronic system can be guaranteed to be completely secure.</P>
        <P>Where a security compromise occurs, we will take appropriate steps in accordance with applicable legal requirements.</P>
      </Section>

      <Section title="8. Retention of Personal Information">
        <P>Personal information will not be retained longer than necessary for the purposes for which it was collected, unless longer retention is required or permitted by law.</P>
        <P>Retention periods may depend on:</P>
        <List
          items={[
            'Whether a user account remains active.',
            'Whether an enquiry requires further attention.',
            'Applicable financial and tax recordkeeping obligations.',
            'Legal or regulatory requirements.',
            'The resolution of disputes.',
          ]}
        />
      </Section>

      <Section title="9. Your Rights Under POPIA">
        <P>Subject to applicable law, you may have the right to:</P>
        <List
          items={[
            'Request access to your personal information.',
            'Request correction or updating of inaccurate information.',
            'Request deletion of information where legally appropriate.',
            'Object to certain forms of processing.',
            'Withdraw consent where processing is based on consent.',
            'Object to direct marketing communications.',
            'Lodge a complaint with the Information Regulator.',
          ]}
        />
        <P>Requests may be submitted using the contact details below.</P>
      </Section>

      <Section title="10. Registered User Accounts">
        <P>Registered users may request changes to their account information or request account closure.</P>
        <P>Where an account is closed, personal information will be handled in accordance with applicable retention obligations.</P>
        <P>Some information may need to be retained for legitimate legal, financial, security or administrative purposes.</P>
      </Section>

      <Section title="11. Direct Marketing">
        <P>We may send service-related communications where necessary to operate your account or respond to your enquiries.</P>
        <P>Marketing communications will be handled in accordance with applicable South African laws.</P>
        <P>You may opt out of direct marketing communications where applicable.</P>
      </Section>

      <Section title="12. International Transfers">
        <P>Some technical service providers may process or store information outside South Africa.</P>
        <P>Where personal information is transferred across borders, we will take appropriate steps to ensure that the transfer complies with the requirements of POPIA.</P>
      </Section>

      <Section title="13. Children's Information">
        <P>Our website is intended for general travel discovery and planning.</P>
        <P>We do not knowingly collect personal information from children without the appropriate consent or other lawful authority where required by POPIA.</P>
      </Section>

      <Section title="14. Changes to This Privacy Policy">
        <P>We may update this Privacy Policy as our website, services and legal obligations develop.</P>
        <P>The latest version will be published on our website with a revised update date.</P>
      </Section>

      <Section title="15. Contact Details and Information Officer">
        <P>For privacy-related questions, requests or complaints, please contact:</P>
        <Details
          rows={[
            ['Company', COMPANY.legalName],
            ['Information Officer', 'Charles Lowings'],
            ['Email', <Email key="email" address={COMPANY.email} />],
            ['Telephone', informationOfficerPhone],
            ['Physical Address', 'Sunningdale, Cape Town'],
          ]}
        />
        <P>You may also contact the South African Information Regulator:</P>
        <Details rows={[['Website', <ExternalLink key="ir" href="https://inforegulator.org.za/" />]]} />
      </Section>

      <SignOff />
    </LegalPage>
  );
}
