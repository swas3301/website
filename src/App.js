import React from "react";
import "@/App.css";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import { AboutSection, SkillsSection, ProjectsSection } from "@/components/ContentSections";
import { ContactSection, Footer } from "@/components/ContactFooter";
import { Toaster } from "sonner";

function App() {
  return (
    <div className="App grain" style={{ background: "#1a1917", minHeight: "100vh" }}>
      <div style={{ position: "relative", zIndex: 2 }}>
        <Header />
        <main>
          <HeroSection />
          <AboutSection />
          <SkillsSection />
          <ProjectsSection />
          <ContactSection />
        </main>
        <Footer />
      </div>
      <Toaster theme="dark" position="bottom-right" />
    </div>
  );
}

export default App;
