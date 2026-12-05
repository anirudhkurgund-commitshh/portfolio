import HeroSection from "@/components/sections/HeroSection";
import AboutSection from "@/components/sections/AboutSection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import CurrentlyBuildingSection from "@/components/sections/CurrentlyBuildingSection";
import IdeaVaultSection from "@/components/sections/IdeaVaultSection";
import SkillsSection from "@/components/sections/SkillsSection";
import JourneySection from "@/components/sections/JourneySection";
import BeyondTechSection from "@/components/sections/BeyondTechSection";
import ContactSection from "@/components/sections/ContactSection";
import KonamiEgg from "@/components/animations/KonamiEgg";
import SectionTransitions from "@/components/animations/SectionTransitions";
import AmbientSoundToggle from "@/components/ui/AmbientSoundToggle";
import BehindTheScreenSection from "@/components/sections/BehindTheScreenSection";
import SocialSection from "@/components/sections/SocialSection";
import SiteFooter from "@/components/ui/SiteFooter";
import RevealWrapper from "@/components/animations/RevealWrapper";
import SectionProgress from "@/components/ui/SectionProgress";

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <HeroSection id="hero" />
      <RevealWrapper><AboutSection id="about" /></RevealWrapper>
      <RevealWrapper><ProjectsSection id="projects" /></RevealWrapper>
      <RevealWrapper><CurrentlyBuildingSection id="currently-building" /></RevealWrapper>
      <RevealWrapper><IdeaVaultSection id="idea-vault" /></RevealWrapper>
      <RevealWrapper><SkillsSection id="skills" /></RevealWrapper>
      <RevealWrapper><JourneySection id="journey" /></RevealWrapper>
      <RevealWrapper><BeyondTechSection id="beyond-tech" /></RevealWrapper>
      <BehindTheScreenSection id="behind-the-screen" />
      <RevealWrapper><ContactSection id="contact" /></RevealWrapper>
      <SocialSection />
      <SiteFooter />
      <SectionTransitions />
      <KonamiEgg />
      <AmbientSoundToggle />
      <SectionProgress />
    </main>
  );
}
