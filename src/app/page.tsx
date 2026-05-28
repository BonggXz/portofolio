import HeroSection from '@/components/sections/HeroSection';
import AboutSection from '@/components/sections/AboutSection';
import TechStackSection from '@/components/sections/TechStackSection';
import ProjectsSection from '@/components/sections/ProjectsSection';
import AwardsSection from '@/components/sections/AwardsSection';
import BlogSection from '@/components/sections/BlogSection';
import CommentSection from '@/components/sections/CommentSection';

export default function Portfolio() {
  return (
    <>
      <HeroSection />
      <AboutSection />
      <TechStackSection />
      <ProjectsSection />
      <AwardsSection />
      <BlogSection />
      <CommentSection />
    </>
  );
}
