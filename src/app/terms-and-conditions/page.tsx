import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';
import { COMPANY, informationOfficerPhone } from '@/lib/company';
import { Details, Email, LegalPage, List, P, Section, SignOff, Subtitle } from '@/components/legal/legal-page';

export const metadata: Metadata = pageMetadata({
  title: 'Terms & Conditions',
  description:
    'The terms that apply when you use TravellingSouthAfrica.co.za, including user accounts, travel information, business listings and our role.',
  path: '/terms-and-conditions',
});

// Text: client-brief-2026-12/docs/terms-and-conditions.txt (December 2026), unchanged except
// the legal entity in sections 1 and 17, which comes from COMPANY. Not the same page as
// /business-listing-terms.
export default function TermsAndConditionsPage() {
  return (
    <LegalPage title="Terms & Conditions" subtitle={<Subtitle>TravellingSouthAfrica.co.za</Subtitle>}>
      <Section title="1. About TravellingSouthAfrica.co.za">
        <P>{`TravellingSouthAfrica.co.za ("TSA", "we", "our" or "us") is operated by ${COMPANY.legalName}, a company registered in the Republic of South Africa under registration number ${COMPANY.registrationNumber}.`}</P>
        <P>Our platform is a South African travel discovery and planning website designed to help travellers discover destinations, towns, attractions, routes and tourism-related businesses throughout South Africa.</P>
        <P>By accessing or using our website, you agree to these Terms & Conditions.</P>
      </Section>

      <Section title="2. Nature of Our Services">
        <P>TravellingSouthAfrica.co.za provides:</P>
        <List
          items={[
            'South African town and destination guides.',
            'Travel information and attractions.',
            'Accommodation and tourism business listings.',
            'Restaurant, activity and experience listings.',
            'Travel routes and destination information.',
            'An interactive Plan My Trip feature.',
            'Travel-related resources and tools.',
            'Business advertising and promotional opportunities.',
          ]}
        />
        <P>TSA is not a travel agency, booking agent, accommodation provider or tour operator.</P>
        <P>We do not make reservations, process accommodation bookings or arrange transactions between travellers and listed businesses.</P>
      </Section>

      <Section title="3. Visitor Registration and User Accounts">
        <P>Visitors may browse the website without registering. Certain features require users to create an account.</P>
        <P>When registering, users agree to:</P>
        <List
          items={[
            'Provide accurate and current information.',
            'Keep their login credentials confidential.',
            "Not share or misuse another person's account.",
            'Notify us if they suspect unauthorised access.',
            'Use their accounts for lawful purposes.',
          ]}
        />
        <P>Users are responsible for activities conducted through their accounts, subject to applicable law and circumstances involving unauthorised access.</P>
        <P>Registered users may be able to save trip information, itineraries, notes and other travel-related content.</P>
        <P>We reserve the right to suspend or terminate accounts where there is evidence of misuse, fraudulent activity or a material breach of these terms, subject to applicable legal requirements.</P>
        <P>Users may request account closure by contacting us. Account deletion and the handling of associated personal information will be subject to our Privacy Policy and applicable retention obligations.</P>
      </Section>

      <Section title="4. Third-Party Businesses and Bookings">
        <P>Tourism businesses listed on TSA operate independently.</P>
        <P>TSA does not own, manage, control or guarantee the services offered by these businesses.</P>
        <P>Travellers who contact or book directly with a listed business do so at their own discretion.</P>
        <P>The relevant business is responsible for:</P>
        <List
          items={[
            'Its services and facilities.',
            'Pricing and availability.',
            'Reservations and bookings.',
            'Payment arrangements.',
            'Cancellations and refunds.',
            'Licences, permits and regulatory compliance.',
            'Customer service and complaints.',
          ]}
        />
        <P>Any agreement or transaction entered into between a traveller and a listed business is strictly between those parties.</P>
        <P>TSA is not responsible for disputes arising from those independent arrangements, subject to any liability that cannot lawfully be excluded.</P>
      </Section>

      <Section title="5. Accuracy of Travel Information">
        <P>We make reasonable efforts to maintain accurate and useful travel information.</P>
        <P>However, information such as business details, opening hours, prices, road conditions, attractions, distances and availability may change.</P>
        <P>We cannot guarantee that all information is complete, accurate or current at all times.</P>
        <P>Travellers should verify important details directly with the relevant business or authority before travelling.</P>
      </Section>

      <Section title="6. Plan My Trip and Travel Routes">
        <P>Our Plan My Trip feature is provided to assist users in organising and planning their journeys.</P>
        <P>Routes, distances, mapping information and travel suggestions are intended as planning aids.</P>
        <P>Users remain responsible for checking:</P>
        <List
          items={[
            'Road conditions and closures.',
            'Weather conditions.',
            'Travel restrictions.',
            'Safety considerations.',
            'Suitable routes and travel times.',
          ]}
        />
        <P>TSA does not guarantee the accuracy of external mapping information or real-time travel conditions.</P>
      </Section>

      <Section title="7. Business Listings and Advertising">
        <P>TSA provides tourism-related businesses with opportunities to promote their establishments and services.</P>
        <P>Businesses submitting listing information must ensure that:</P>
        <List
          items={[
            'All information is accurate and up to date.',
            'They have permission to submit photographs, logos and other content.',
            'Their services comply with applicable laws.',
            'Any significant changes are communicated to TSA.',
          ]}
        />
        <P>We reserve the right to review, edit, decline or remove listings where information is misleading, unlawful, inappropriate or inconsistent with the purpose of the platform.</P>
        <P>A listing does not constitute a guarantee, endorsement or certification by TSA.</P>
      </Section>

      <Section title="8. Listing Fees and Payments">
        <P>Business listing fees and applicable promotional arrangements will be communicated to businesses before they commit to a paid listing.</P>
        <P>Payments for business listings are made by Electronic Funds Transfer (EFT) into the bank account specified on the relevant invoice.</P>
        <P>A payment is regarded as received once cleared funds reflect in the designated bank account.</P>
        <P>Listing activation and renewal arrangements are governed by the applicable Service Provider Listing Agreement.</P>
        <P>TSA does not collect payments on behalf of listed businesses or process payments for bookings made with them.</P>
      </Section>

      <Section title="9. Intellectual Property and Website Content">
        <P>Unless otherwise indicated, original content created by TSA, including town descriptions, written articles, graphics, website design, branding and logos, belongs to TSA or its relevant licensors.</P>
        <P>No person may reproduce, distribute, commercially exploit or republish such material without prior written permission.</P>
        <P>Third-party trademarks, logos and materials remain the property of their respective owners.</P>
      </Section>

      <Section title="10. User-Submitted Content">
        <P>Where users submit information, notes, photographs or other content to the platform, they remain responsible for ensuring that they have the necessary rights and permissions.</P>
        <P>Users must not submit content that:</P>
        <List
          items={[
            "Infringes another person's intellectual property.",
            'Is unlawful, defamatory or misleading.',
            "Violates another person's privacy.",
            'Contains malicious software or harmful material.',
          ]}
        />
        <P>Users grant TSA permission to store and display submitted content where necessary to provide the requested website functionality.</P>
        <P>Any further use of user-submitted content will be subject to the permissions granted and applicable law.</P>
      </Section>

      <Section title="11. External Websites and Third-Party Services">
        <P>Our website may contain links to external websites, mapping services, social media platforms and other third-party resources.</P>
        <P>These services are independently operated, and their own terms and privacy policies may apply.</P>
        <P>TSA does not control or accept responsibility for external websites or their content.</P>
      </Section>

      <Section title="12. Privacy and Personal Information">
        <P>TSA respects the privacy of visitors, registered users and business partners.</P>
        <P>Personal information is processed in accordance with our Privacy Policy and applicable South African legislation, including the Protection of Personal Information Act (POPIA).</P>
        <P>By using account and website features, users acknowledge that their information may be processed as explained in our Privacy Policy.</P>
      </Section>

      <Section title="13. Website Availability and Security">
        <P>We aim to maintain a secure and accessible website.</P>
        <P>However, uninterrupted availability cannot be guaranteed.</P>
        <P>We may temporarily suspend or modify website features for maintenance, upgrades, security or operational reasons.</P>
        <P>Users must not attempt to compromise website security, gain unauthorised access or interfere with the operation of the platform.</P>
      </Section>

      <Section title="14. Limitation of Liability">
        <P>To the extent permitted by South African law, TSA is not responsible for losses arising from:</P>
        <List
          items={[
            'Services provided by independent listed businesses.',
            'Incorrect or outdated third-party information.',
            'Changes to business pricing or availability.',
            'Travel decisions made using website information.',
            'External website content or services.',
            'Temporary technical interruptions.',
          ]}
        />
        <P>Nothing in these terms excludes liability or consumer rights that cannot lawfully be excluded or limited under applicable South African legislation.</P>
      </Section>

      <Section title="15. Changes to These Terms">
        <P>We may update these Terms & Conditions from time to time.</P>
        <P>The latest version will be published on our website with an updated revision date.</P>
        <P>Where required by law or the nature of the change, appropriate notice will be provided.</P>
      </Section>

      <Section title="16. Governing Law">
        <P>These Terms & Conditions are governed by the laws of the Republic of South Africa.</P>
      </Section>

      <Section title="17. Company and Contact Details">
        <Details
          rows={[
            ['Legal entity', COMPANY.legalName],
            ['Registration number', COMPANY.registrationNumber],
            ['Registered / physical address', 'Sunningdale, Cape Town'],
            ['Email', <Email key="email" address={COMPANY.email} />],
            ['Telephone', informationOfficerPhone],
            ['Website', 'https://www.travellingsouthafrica.co.za'],
          ]}
        />
      </Section>

      <SignOff />
    </LegalPage>
  );
}
