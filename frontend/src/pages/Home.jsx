import { useMemo } from 'react';
import AboutSection from '../components/about/AboutSection';
import AchievementsSection from '../components/achievements/AchievementsSection';
import DeveloperActivitySection from '../components/activity/DeveloperActivitySection';
import CertificationsSection from '../components/certifications/CertificationsSection';
import EducationSection from '../components/education/EducationSection';
import ExperienceSection from '../components/experience/ExperienceSection';
import SeoHead from '../components/SeoHead';
import { getSiteOrigin } from '../utils/site';
import SkillsSection from '../components/skills/SkillsSection';
import { brandInfo, socialLinks } from '../data/socials';
import Contact from '../sections/Contact';
import FeaturedProjects from '../sections/FeaturedProjects';
import Hero from '../sections/Hero';

export default function Home() {
  const structuredData = useMemo(() => {
    const origin = getSiteOrigin();
    const sameAs = [
      socialLinks.github,
      socialLinks.linkedin,
      socialLinks.leetcode,
      socialLinks.instagram,
    ].filter(Boolean);

    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          name: brandInfo.name,
          url: origin || '/',
          email: brandInfo.emailDisplay,
          jobTitle: 'AI/ML & Full Stack Developer',
          affiliation: {
            '@type': 'CollegeOrUniversity',
            name: 'Parul University',
          },
          sameAs,
        },
        {
          '@type': 'WebSite',
          name: `${brandInfo.name} — Portfolio`,
          url: origin || '/',
          description:
            'Developer portfolio of Mahika Mangaonkar — Computer Science undergraduate specializing in AI/ML, Data Engineering, and Full-Stack Development.',
        },
      ],
    };
  }, []);

  return (
    <>
      <SeoHead
        title="Mahika Mangaonkar — AI/ML Developer & Full Stack Engineer"
        description="Computer Science undergraduate specializing in Artificial Intelligence and Machine Learning. Explore AI/ML systems, data engineering projects, verified credentials, and contact."
        path="/"
        type="website"
        structuredData={structuredData}
      />

      <main id="main-content">
        <Hero />
        <AboutSection />
        <SkillsSection />
        <FeaturedProjects />
        <EducationSection />
        <ExperienceSection />
        <AchievementsSection />
        <CertificationsSection />
        <DeveloperActivitySection />
        <Contact />
      </main>
    </>
  );
}
