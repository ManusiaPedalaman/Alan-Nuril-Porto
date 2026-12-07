import React from 'react';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/sections/Hero';
import { About } from '@/components/sections/About';
import { Projects } from '@/components/sections/Projects';
import { QuoteSection } from '@/components/sections/QuoteSection';
import { ContactForm } from '@/components/sections/ContactForm';

export default function HomePage() {
  return (
    <>
      <main
        id="main-content"
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          maxWidth: '100%',
          overflowX: 'clip',
        }}
      >
        <Hero />
        <About />
        <Projects />
        <QuoteSection />
        <ContactForm />
      </main>
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          maxWidth: '100%',
          overflowX: 'clip',
        }}
      >
        <Footer />
      </div>
    </>
  );
}
