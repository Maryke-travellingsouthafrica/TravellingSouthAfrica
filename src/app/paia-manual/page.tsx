import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { pageMetadata } from '@/lib/site';
import { COMPANY, PAIA_PUBLISHED, companyPhone, informationOfficerPhone } from '@/lib/company';
import { Translatable } from '@/components/translatable';
import {
  Details,
  Email,
  ExternalLink,
  LegalPage,
  List,
  P,
  Section,
  SubSection,
  Table,
} from '@/components/legal/legal-page';

export const metadata: Metadata = pageMetadata({
  title: 'PAIA Manual',
  description:
    'Our PAIA Manual: the records we hold, how we process personal information and how to request access under the Promotion of Access to Information Act.',
  path: '/paia-manual',
});

// Text: client-brief-2026-12/docs/paia-manual.txt (supplied 20 Dec 2026), word for word except:
// the company name and telephone numbers come from src/lib/company.ts; the drafting note in 10.4 is left out
// (see the TODO there); section 16 no longer says "subject to confirmation of the registered
// company name", because the name is confirmed.
export default function PaiaManualPage() {
  if (!PAIA_PUBLISHED) notFound();

  return (
    <LegalPage
      title="PAIA Manual"
      subtitle={
        <div className="mt-2 space-y-4 text-muted-foreground">
          <p className="text-lg">TRAVELLINGSOUTHAFRICA.CO.ZA</p>
          <p>
            <Translatable text="Prepared in terms of Section 51 of the Promotion of Access to Information Act 2 of 2000, as amended" />
          </p>
          <Details
            rows={[
              ['Company', COMPANY.legalName],
              ['Website', 'https://www.travellingsouthafrica.co.za'],
              ['Country', 'Republic of South Africa'],
              ['Version', '1.0'],
              ['Date of compilation', 'December 2026'],
              ['Date of revision', 'December 2026'],
            ]}
          />
        </div>
      }
    >
      <Section title="1. Introduction">
        <P>{`TravellingSouthAfrica.co.za ("TSA") is a South African travel discovery and planning platform operated by ${COMPANY.legalName}.`}</P>
        <P>The platform provides information and resources to help travellers explore South Africa, discover destinations, access tourism-related business listings and plan their journeys.</P>
        <P>{'This PAIA Manual has been prepared in accordance with Section 51 of the Promotion of Access to Information Act 2 of 2000 ("PAIA"), as amended.'}</P>
        <P>{'The manual also addresses relevant requirements of the Protection of Personal Information Act 4 of 2013 ("POPIA").'}</P>
        <P>The purpose of this manual is to inform members of the public about the records held by the company and explain how access to those records may be requested.</P>
      </Section>

      <Section title="2. List of Acronyms and Abbreviations">
        <Details
          rows={[
            ['CEO', 'Chief Executive Officer'],
            ['DIO', 'Deputy Information Officer'],
            ['IO', 'Information Officer'],
            ['PAIA', 'Promotion of Access to Information Act 2 of 2000, as amended'],
            ['POPIA', 'Protection of Personal Information Act 4 of 2013'],
            ['Regulator', 'Information Regulator of South Africa'],
            ['TSA', 'TravellingSouthAfrica.co.za'],
          ]}
        />
      </Section>

      <Section title="3. Purpose of This Manual">
        <P>This manual enables members of the public to:</P>
        <P>3.1 Understand the types and categories of records held by TSA.</P>
        <P>3.2 Identify records that are available without submitting a formal PAIA request.</P>
        <P>3.3 Understand how to submit a request for access to records.</P>
        <P>{"3.4 Obtain the contact details of the company's Information Officer."}</P>
        <P>3.5 Understand how personal information is processed and protected by the company.</P>
        <P>3.6 Understand the circumstances in which access to records may be granted or refused in accordance with applicable legislation.</P>
      </Section>

      <Section title="4. Company Details">
        <Table
          head={['Particulars', 'Details']}
          rows={[
            ['Registered company name', COMPANY.legalName],
            ['Registration number', COMPANY.registrationNumber],
            ['Business name', 'TravellingSouthAfrica.co.za'],
            ['Nature of business', 'South African travel discovery, information and planning platform'],
            ['Country of registration', 'Republic of South Africa'],
            ['Website', 'www.travellingsouthafrica.co.za'],
            ['Physical address', '41 Penina Crescent, Sunningdale, Cape Town, Western Cape, 7441'],
            ['Postal address', 'Same as above'],
            ['Telephone', companyPhone],
            ['General email', <Email key="email" address={COMPANY.email} />],
          ]}
        />
      </Section>

      <Section title="5. Information Officer">
        <P>{"The Information Officer is responsible for overseeing the company's compliance with PAIA and POPIA and handling requests for access to records."}</P>
        <P>{"The head of the private body, as defined under PAIA, is responsible for the company's obligations under the Act."}</P>
        <SubSection title="Information officer details">
          <Details
            rows={[
              ['Full name', 'Charles Lowings'],
              ['Designation', 'CEO'],
              ['Email address', <Email key="email" address="charles@travellingsouthafrica.co.za" />],
              ['Telephone number', informationOfficerPhone],
              ['Physical address', '41 Penina Crescent, Sunningdale, Cape Town, South Africa'],
            ]}
          />
        </SubSection>
        <SubSection title="Deputy Information Officer">
          <P>If a Deputy Information Officer is appointed, their details will be published here.</P>
        </SubSection>
      </Section>

      <Section title="6. Guide on How to Use PAIA">
        <P>The Information Regulator has published a guide explaining how individuals can exercise their rights under PAIA and POPIA.</P>
        <P>{"The guide is available from the Information Regulator's website:"}</P>
        <p>
          <ExternalLink href="https://inforegulator.org.za/paia/" />
        </p>
        <P>{"The guide is available in South Africa's official languages and Braille."}</P>
        <P>Members of the public may also request assistance from the Information Regulator.</P>
      </Section>

      <Section title="7. Categories of Records Available Without a Formal Request">
        <P>Certain information relating to TSA is publicly accessible through its website.</P>
        <P>These records may include:</P>
        <Table
          head={['Category', 'Examples', 'Availability']}
          rows={[
            ['Company website content', 'Public website pages and information', 'Website'],
            ['Destination information', 'Provinces, towns and destination guides', 'Website'],
            ['Travel information', 'Routes, attractions and travel resources', 'Website'],
            ['Business listings', 'Published tourism business profiles', 'Website'],
            ['Upcoming events', 'Public event listings', 'Website'],
            ['Blog content', 'Published travel articles', 'Website'],
            ['Contact information', 'Published company contact details', 'Website'],
            ['Legal notices', 'Published website policies and terms', 'Website'],
          ]}
        />
        <P>Access to publicly available information does not require a formal PAIA request.</P>
        <P>The company may voluntarily make additional categories of records available where appropriate and lawful.</P>
      </Section>

      <Section title="8. Records Available in Accordance with Other Legislation">
        <P>TSA may hold records created and maintained in accordance with applicable South African legislation.</P>
        <P>These may include:</P>
        <Table
          head={['Category of records', 'Applicable legislation']}
          rows={[
            ['Company registration documents and statutory records', 'Companies Act 71 of 2008'],
            ['Financial and accounting records', 'Companies Act 71 of 2008 and applicable tax legislation'],
            ['Tax records and invoices', 'Income Tax Act 58 of 1962 and Tax Administration Act 28 of 2011'],
            ['Employment records, where applicable', 'Labour Relations Act 66 of 1995 and Basic Conditions of Employment Act 75 of 1997'],
            ['Personal information records', 'Protection of Personal Information Act 4 of 2013'],
            ['Access to information records', 'Promotion of Access to Information Act 2 of 2000'],
            ['Electronic communications and transactions records', 'Electronic Communications and Transactions Act 25 of 2002'],
            ['Consumer-related records, where applicable', 'Consumer Protection Act 68 of 2008'],
          ]}
        />
        <P>Access to records under other legislation remains subject to the provisions of the relevant legislation.</P>
      </Section>

      <Section title="9. Description of Records Held by TSA">
        <P>The company may hold the following categories of records, depending on the nature of its operations and services.</P>
        <SubSection title="9.1 Company and Corporate Records">
          <List
            items={[
              'Company registration documentation.',
              'Memorandum of Incorporation.',
              'Director and shareholder records.',
              'Corporate governance documentation.',
              'Company resolutions.',
              'Business registration and statutory documentation.',
              'Company policies and procedures.',
            ]}
          />
        </SubSection>
        <SubSection title="9.2 Financial and Accounting Records">
          <List
            items={[
              'Annual financial statements, where prepared.',
              'Financial reports.',
              'Sales invoices.',
              'Business listing invoices.',
              'EFT payment confirmations.',
              'Banking and accounting records.',
              'Tax records.',
              'Supplier invoices.',
              'Business expenditure records.',
            ]}
          />
        </SubSection>
        <SubSection title="9.3 Business and Commercial Records">
          <List
            items={[
              'Business plans and strategies.',
              'Marketing plans.',
              'Advertising and promotional material.',
              'Business proposals.',
              'Commercial agreements.',
              'Supplier and service provider agreements.',
              'Business correspondence.',
              'Business listing agreements.',
            ]}
          />
        </SubSection>
        <SubSection title="9.4 Website and Digital Platform Records">
          <List
            items={[
              'Website content and documentation.',
              'Website administration records.',
              'Technical documentation.',
              'Website development records.',
              'Database records.',
              'Website maintenance records.',
              'Website performance and analytics information.',
              'System access and security logs.',
              'Records relating to website functionality.',
            ]}
          />
        </SubSection>
        <SubSection title="9.5 Registered User Records">
          <P>TSA allows visitors to create accounts and access certain website features.</P>
          <P>Records may include:</P>
          <List
            items={[
              'User registration information.',
              'Names and email addresses.',
              'Account information.',
              'Authentication-related records.',
              'Saved itineraries and travel plans.',
              'User-submitted notes and preferences.',
              'Account-related correspondence.',
              'User support requests.',
            ]}
          />
        </SubSection>
        <SubSection title="9.6 Tourism Business Listing Records">
          <P>TSA provides businesses with opportunities to promote their tourism-related services.</P>
          <P>Records may include:</P>
          <List
            items={[
              'Business names and contact information.',
              'Business descriptions.',
              'Listing applications.',
              'Business photographs and logos.',
              'Promotional material.',
              'Listing agreements.',
              'Listing invoices.',
              'EFT payment confirmations.',
              'Correspondence with business representatives.',
              'Listing renewal and cancellation records.',
            ]}
          />
        </SubSection>
        <SubSection title="9.7 Marketing and Advertising Records">
          <List
            items={[
              'Marketing campaigns.',
              'Social media content.',
              'Advertising material.',
              'Promotional agreements.',
              'Marketing expenditure.',
              'Campaign performance reports.',
              'Business and tourism promotional correspondence.',
            ]}
          />
        </SubSection>
        <SubSection title="9.8 Customer and General Correspondence">
          <List
            items={[
              'General enquiries.',
              'Customer support correspondence.',
              'Website feedback.',
              'Complaints.',
              'Business enquiries.',
              'Communication with tourism establishments and service providers.',
            ]}
          />
        </SubSection>
        <SubSection title="9.9 Human Resources Records">
          <P>Where applicable:</P>
          <List
            items={[
              'Employment agreements.',
              'Employee records.',
              'Payroll information.',
              'Recruitment records.',
              'Leave records.',
              'Employment-related correspondence.',
            ]}
          />
        </SubSection>
        <P>The actual availability of these records will depend on whether the company holds them.</P>
      </Section>

      <Section title="10. Processing of Personal Information">
        <P>TSA processes personal information in accordance with POPIA.</P>
        <SubSection title="10.1 Purpose of processing">
          <P>Personal information may be processed for the following purposes:</P>
          <List
            items={[
              'Creating and managing registered user accounts.',
              'Providing website functionality.',
              'Allowing users to save travel itineraries and notes.',
              'Responding to enquiries.',
              'Managing tourism business listings.',
              'Communicating with businesses.',
              'Preparing invoices and confirming EFT payments.',
              'Managing customer relationships.',
              'Marketing and promotional activities where legally permitted.',
              'Website analytics and performance monitoring.',
              'Website security and fraud prevention.',
              'Meeting legal and regulatory obligations.',
            ]}
          />
        </SubSection>
        <SubSection title="10.2 Categories of data subjects">
          <P>The company may process personal information relating to:</P>
          <Table
            head={['Data subject', 'Categories of information']}
            rows={[
              ['Website visitors', 'Technical information, IP addresses and website usage information'],
              ['Registered users', 'Names, email addresses, account information and saved travel information'],
              ['Tourism businesses', 'Business names, contact details, addresses and listing information'],
              ['Business representatives', 'Names, email addresses, telephone numbers and correspondence'],
              ['Customers and prospective customers', 'Contact details, enquiries and communication records'],
              ['Suppliers and service providers', 'Contact details, business information, invoices and payment records'],
              ['Directors and shareholders', 'Corporate and statutory information'],
              ['Employees, where applicable', 'Employment and payroll information'],
            ]}
          />
        </SubSection>
        <SubSection title="10.3 Recipients of personal information">
          <P>Personal information may be shared with authorised service providers where necessary for the operation of the platform.</P>
          <P>These may include:</P>
          <List
            items={[
              'Website hosting and infrastructure providers.',
              'Database and authentication service providers.',
              'Email and communication providers.',
              'Website analytics providers.',
              'Website security providers.',
              'Accounting and financial service providers.',
              'Professional legal and compliance advisers.',
            ]}
          />
          <P>Information may also be disclosed where required by law or where otherwise lawfully permitted.</P>
        </SubSection>
        <SubSection title="10.4 Cross-border transfers of personal information">
          <P>Some website hosting, cloud infrastructure and technology service providers may store or process personal information outside the Republic of South Africa.</P>
          <P>The company will identify relevant service providers, the countries involved and the categories of personal information transferred.</P>
          <P>Any cross-border transfer will be subject to the requirements of Section 72 of POPIA.</P>
          {/*
            TODO(client): PAIA 10.4 NOT FINAL. Charles is confirming the hosting and data
            providers and the countries involved. The draft's note ("The company's actual hosting
            locations and international data transfers must be confirmed before this manual is
            published.") is left out on purpose. Add the confirmed list here before release.
          */}
        </SubSection>
        <SubSection title="10.5 Information security measures">
          <P>TSA aims to protect personal information through appropriate technical and organisational safeguards.</P>
          <P>These may include:</P>
          <List
            items={[
              'Access restrictions and user authentication.',
              'Password protection.',
              'Secure hosting infrastructure.',
              'Appropriate database access controls.',
              'Security monitoring.',
              'Software updates and maintenance.',
              'Appropriate backup procedures.',
              'Restricted access to confidential company records.',
            ]}
          />
          <P>The company will maintain safeguards appropriate to the nature of the information being processed and the risks involved.</P>
        </SubSection>
      </Section>

      <Section title="11. Request for Access to Records">
        <P>Any person wishing to request access to a record held by TSA must follow the procedures prescribed by PAIA.</P>
        <SubSection title="11.1 Submission of a request">
          <P>A request must be submitted using the prescribed Form 2, available from the Information Regulator.</P>
          <P>The form must be completed with sufficient detail to enable the company to identify the requested record.</P>
          <P>The requester must:</P>
          <List
            items={[
              'Provide sufficient identifying information.',
              'Clearly describe the record requested.',
              'State the right to be exercised or protected.',
              'Explain why the requested record is required to exercise or protect that right.',
              'Provide the preferred form of access.',
              'Attach the required proof of identity and authorisation, where applicable.',
            ]}
          />
        </SubSection>
        <SubSection title="11.2 Submission details">
          <P>Completed requests should be sent to:</P>
          <div className="space-y-1">
            <P>The Information Officer</P>
            <p>{COMPANY.legalName}</p>
          </div>
          <Details
            rows={[
              ['Email', <Email key="email" address="charles@travellingsouthafrica.co.za" />],
              ['Physical address', '41 Penina Crescent, Sunningdale, Cape Town, 7441'],
            ]}
          />
        </SubSection>
        <SubSection title="11.3 Processing of requests">
          <P>The Information Officer will assess the request in accordance with PAIA.</P>
          <P>The company will generally respond within 30 days of receiving a valid request, subject to any lawful extension or other applicable provisions.</P>
          <P>The requester will be notified of the outcome and any applicable fees.</P>
        </SubSection>
        <SubSection title="11.4 Grounds for refusal">
          <P>Access to records may be refused where permitted or required by PAIA.</P>
          <P>These grounds may include:</P>
          <List
            items={[
              "Protection of another person's personal information.",
              'Protection of confidential third-party information.',
              'Protection of commercial information and trade secrets.',
              "Protection of the company's commercial interests.",
              'Protection of legally privileged information.',
              'Protection of safety and security.',
              'Other applicable grounds provided for under PAIA.',
            ]}
          />
          <P>Where appropriate, access may be granted to portions of a record while protected information is withheld.</P>
        </SubSection>
      </Section>

      <Section title="12. Fees">
        <P>Applicable request and access fees will be determined in accordance with the prescribed PAIA Regulations and applicable fee structure.</P>
        <P>The requester will be notified of any fees payable before the relevant access is provided, where required.</P>
        <P>The applicable fee may depend on the nature of the request, the format of access and the reasonable time required to locate and prepare the requested records.</P>
      </Section>

      <Section title="13. Remedies Available to Requesters">
        <P>If a requester is dissatisfied with a decision relating to a PAIA request, the requester may exercise the remedies available under the Act.</P>
        <P>For private bodies, these may include lodging a complaint with the Information Regulator or seeking appropriate relief from a competent court.</P>
        <P>The Information Regulator can be contacted through:</P>
        <Details
          rows={[
            ['Website', <ExternalLink key="site" href="https://inforegulator.org.za/" />],
            ['Email', <Email key="email" address="enquiries@inforegulator.org.za" />],
            ['Telephone', '010 023 5200'],
          ]}
        />
      </Section>

      <Section title="14. Availability of This Manual">
        <P>A copy of this PAIA Manual will be made available:</P>
        <List
          items={[
            'On the TravellingSouthAfrica.co.za website.',
            "At the company's registered or designated physical address, for inspection during normal business hours, subject to applicable requirements.",
            'Upon request to the Information Officer.',
            'To the Information Regulator when required.',
          ]}
        />
      </Section>

      <Section title="15. Updating of This Manual">
        <P>{"This manual will be reviewed and updated when necessary to reflect changes in the company's operations, information processing activities, contact details and applicable legislation."}</P>
        <P>The latest version will be published on the company website.</P>
      </Section>

      <Section title="16. Approval and Authorisation">
        <P>{`This PAIA Manual is issued on behalf of ${COMPANY.legalName}.`}</P>
        <Details
          rows={[
            ['Information Officer', 'Charles Lowings'],
            ['Designation', 'CEO'],
            ['Date', '20.12.2026'],
            ['Company', COMPANY.legalName],
            ['Website', 'www.travellingsouthafrica.co.za'],
          ]}
        />
      </Section>

      <div className="border-t pt-6 text-center text-muted-foreground">
        <Translatable text="Map it. Plan it. Own it." />
      </div>
    </LegalPage>
  );
}
