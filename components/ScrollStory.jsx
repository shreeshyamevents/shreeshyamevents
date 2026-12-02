import { useEffect, useRef } from 'react';
import { initScrollStory } from '../lib/scrollStory';

const OPTIONS = {
  backdrop: '/story/backdrop.jpg',
  courtyard: '/story/b2.jpg',
  gatePoster: '/story/gate_poster.jpg',
  walkPoster: '/story/walk_poster.jpg',
  gateVideo: '/videos/gate.mp4',
  walkVideo: '/videos/walk.mp4',
  events: [
    { src: '/story/haldi.jpg', hi: 'हल्दी', en: 'Haldi' },
    { src: '/story/mehendi.jpg', hi: 'मेहंदी', en: 'Mehandi' },
    // { src: '/story/engagement.jpg', hi: 'सगाई', en: 'Engagement' },
    { src: '/story/sangeet.jpg', hi: 'संगीत', en: 'Sangeet' },
    { src: '/story/reception.jpg', hi: 'रिसेप्शन', en: 'Reception' },
  ],
};

export default function ScrollStory() {
  const rootRef = useRef(null);

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    return initScrollStory(rootRef.current, OPTIONS);
  }, []);

  return (
    <section className="ss-track" ref={rootRef} aria-label="Shree Shyam Events: walk through the gate to our setups">
      <div className="ss-stage" data-ss="stage">
        <div data-ss="layers" aria-hidden="true" />
        <div className="ss-shade" />
        <div className="ss-prog" data-ss="prog" />
        <div className="ss-plaque" data-ss="plaque" aria-hidden="true"><img src="/logo.png" alt="" /></div>
        <div data-ss="caps" aria-hidden="true" />

        <header className="ss-bar">
          <img className="ss-brand" src="/logo-light.png" alt="Shree Shyam Events" />
          <div className="ss-actions">
            <button type="button" className="ss-pill" data-ss="to-contact">Contact</button>
            <button type="button" className="ss-pill" data-ss="to-plan">Plan your event</button>
          </div>
        </header>

        <div className="ss-hint" data-ss="hint"><span>Scroll</span><i /></div>

        <div className="ss-contact" data-ss="contact">
          <div className="ss-card">
            <img className="logo" src="/logo.png" alt="Shree Shyam Events" />
            <p className="tag">Weddings and celebrations, set up with care.</p>
            <div className="ss-rows">
              <div className="ss-row">
                <span className="k">Instagram</span>
                <span className="v"><a href="https://www.instagram.com/shreeshyamevents/" target="_blank" rel="noopener noreferrer">@shreeshyamevents</a></span>
              </div>
              <div className="ss-row">
                <span className="k">Call</span>
                <span className="v"><a href="tel:+918319337063" data-ss="tel">8319337063</a></span>
                <button type="button" className="ss-copy" data-ss="copy">Copy number</button>
              </div>
            </div>
            <button type="button" className="ss-plan" data-ss="to-plan">Plan your event</button>
            <p className="ss-note" data-ss="note" role="status" />
          </div>
        </div>
      </div>
    </section>
  );
}
