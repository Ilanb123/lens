'use client';

import { useRef } from 'react';
import { Hero } from './Hero';
import { Walkthrough } from './Walkthrough';
import { Pricing } from './Pricing';
import { FAQ } from './FAQ';
import { Waitlist } from './Waitlist';
import { Footer } from './Footer';

export function LandingPage() {
  const waitlistRef = useRef<HTMLDivElement>(null);

  function goWaitlist() {
    const el = document.getElementById('waitlist');
    if (el) {
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY - 60,
        behavior: 'smooth',
      });
    }
  }

  return (
    <>
      <Hero onWaitlist={goWaitlist} />
      <Walkthrough />
      <Pricing onWaitlist={goWaitlist} />
      <FAQ />
      <Waitlist mountRef={waitlistRef} />
      <Footer />
    </>
  );
}
