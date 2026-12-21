import { Button, Footer, Navbar, SkipLink } from './components';
import { siteConfig } from './config/siteConfig';
import { useActiveSection } from './hooks/useActiveSection';
import { About, Contact, Education, Hero, Projects, Skills } from './sections';

const SECTION_IDS = siteConfig.navigation.map((item) => item.href.slice(1));

function App() {
  const activeSection = useActiveSection(SECTION_IDS);

  return (
    <>
      <SkipLink href="#main" />

      <Navbar
        brand={siteConfig.name}
        brandHref="#home"
        links={siteConfig.navigation}
        activeHref={activeSection ? `#${activeSection}` : undefined}
        actions={
          <Button as="a" href="#contact" variant="primary" size="sm">
            Hire Me
          </Button>
        }
      />

      <main id="main">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Education />
        <Contact />
      </main>

      <Footer
        name={siteConfig.name}
        designation={siteConfig.designation}
        navigation={siteConfig.navigation}
        socials={siteConfig.socials}
      />
    </>
  );
}

export default App;
