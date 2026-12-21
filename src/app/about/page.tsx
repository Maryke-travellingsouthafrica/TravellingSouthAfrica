import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';
import { LegalPage, P, Section, SignOff, Subtitle } from '@/components/legal/legal-page';

export const metadata: Metadata = pageMetadata({
  title: 'About Us',
  description:
    "Why we built Travelling South Africa: one place to discover the country's towns, routes and local businesses, and to plan your own journey.",
  path: '/about',
});

// Text: client-brief-2026-12/docs/about-tsa.txt. #why-tsa is the "What makes
// TravellingSouthAfrica.co.za different?" section at the end of CLIENT-BRIEF.txt, with its
// spelling fixed. The footer links to #our-story, #our-mission and #why-tsa.
export default function AboutPage() {
  return (
    <LegalPage
      title="About TravellingSouthAfrica.co.za"
      lastUpdated={false}
      subtitle={<Subtitle>Discover more. Explore further. Experience South Africa.</Subtitle>}
    >
      <div className="space-y-4 leading-7 text-muted-foreground">
        <P>South Africa is a country of extraordinary beauty, diverse cultures, fascinating history and unforgettable experiences. From breathtaking coastlines and majestic mountain ranges to quiet country villages, vibrant cities and hidden gems tucked away along winding country roads, there is always something new to discover.</P>
        <P>{"TravellingSouthAfrica.co.za was created with one simple vision: to bring South Africa's incredible destinations, attractions and local tourism businesses together in one place, making it easier for everyone to discover, explore and plan their journeys."}</P>
      </div>

      <Section id="our-story" title="Our Story">
        <P>We believe that some of the most memorable travel experiences are found in the places you least expect.</P>
        <P>It might be a little town you have never heard of, a family-owned guesthouse, a farm stall along a country road, a breathtaking waterfall hidden in the mountains or a local restaurant serving something unforgettable.</P>
        <P>Too often, these wonderful places remain undiscovered.</P>
        <P>TravellingSouthAfrica.co.za aims to change that by creating a comprehensive travel discovery platform dedicated to showcasing the beauty, diversity and experiences of South Africa.</P>
      </Section>

      <Section title="What You Will Find on Our Platform">
        <P>Whether you are planning a weekend getaway, a family holiday, an adventurous road trip or an extended journey across the country, our platform brings useful travel information together to help you plan with confidence.</P>
        <P>Explore all nine provinces, discover towns and their attractions, find accommodation, restaurants, activities and local businesses, explore scenic routes and discover upcoming events.</P>
        <P>Our interactive Plan My Trip feature allows you to create your own travel itineraries, explore destinations along your route and organise your journey in one convenient place.</P>
        <P>From well-known tourist destinations to hidden treasures waiting to be discovered, there is always somewhere new to explore.</P>
      </Section>

      <Section title="Supporting South African Tourism Businesses">
        <P>{"We believe that local tourism businesses are at the heart of South Africa's travel experiences."}</P>
        <P>Behind every destination are people who work passionately to welcome visitors, share their surroundings and create memorable experiences.</P>
        <P>Our platform provides tourism-related businesses, from small family-owned establishments to larger tourism operations, with an opportunity to showcase their services and connect with travellers searching for their next destination.</P>
        <P>By increasing visibility for local businesses, we hope to contribute towards stronger local tourism economies and encourage travellers to explore beyond the familiar.</P>
      </Section>

      <Section id="our-mission" title="Our Vision">
        <P>Our vision is to build a comprehensive guide to travelling South Africa, celebrating not only its famous attractions but also the smaller towns, local businesses and hidden gems that make our country so special.</P>
        <P>We want to inspire people to take the road less travelled, discover somewhere new, support local businesses and create memories along the way.</P>
        <P>Because South Africa is more than just the destinations we already know. It is the journey between them, the people we meet and the experiences we collect along the way.</P>
      </Section>

      <Section id="why-tsa" title="What makes TravellingSouthAfrica.co.za different?">
        <P>We wanted to create more than just another travel business directory. The idea behind TSA is to help travellers discover South Africa and plan their own journeys, while giving local businesses more opportunities to be found along the way.</P>
        <P>{"Our platform already features more than 850 South African towns, and one of our unique features is the Plan My Trip tool. Travellers can select the towns they want to visit, build their own routes, add notes and save or print their itineraries. This feature sets us apart from any other – we manage to simplify this very useful tool for any type of traveller – the organised traveller as well as the spontaneous – let's just get on the road and drive – traveller. Please have a look at this awesome feature, I am sure it can be of value for each and every one."}</P>
        <P>{"Another important difference is that we don't charge commission on bookings. Travellers have direct access to your business information and contact details, allowing them to contact you directly."}</P>
        <P>{'On your listing a "get direction tab" takes your guest directly to your front door, integrated with google maps. No more sending directions or pin locations.'}</P>
      </Section>

      <Section title="Let's Explore South Africa Together">
        <P>Whether you are a local traveller, an international visitor or a tourism business looking to reach more people, you are part of what makes South Africa such a wonderful destination.</P>
        <P>Thank you for being part of our journey.</P>
      </Section>

      <SignOff />
    </LegalPage>
  );
}
