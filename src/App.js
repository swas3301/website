import React, { useCallback, useState } from "react";
import "@/App.css";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import CustomCursor from "@/components/CustomCursor";
import { AboutSection, SkillsSection, ProjectsSection } from "@/components/ContentSections";
import { ContactSection, Footer } from "@/components/ContactFooter";
import Terminal from "@/components/Terminal";
import SpotifyPlayer from "@/components/SpotifyPlayer";
import { Toaster } from "sonner";

function App() {
  // False while the opening animation plays.
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  return (
    <div className="App">
      {ready && <Header />}
      <main>
        <HeroSection ready={ready} onReady={onReady} />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <ContactSection />
      </main>
      <Footer />
      {ready && <SpotifyPlayer />}
      {ready && <Terminal />}
      <CustomCursor />
      <Toaster theme="dark" position="bottom-right" />
    </div>
  );
}

export default App;
