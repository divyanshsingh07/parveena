'use client';

import { useLayoutEffect, useRef } from 'react';
import { ArrowDown, ArrowRight, Heart } from 'lucide-react';
import gsap from 'gsap';
import { InstagramLink } from '@/components/instagram-link';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const chapters = [
  { id: 'home', label: 'Praveena Hub', title: 'Your next big idea', accent: 'starts here.', copy: 'Practical guides and e-books for people building something of their own.' },
  { id: 'story-what-you-can-do', label: 'What you can do', title: 'Give your idea', accent: 'a first step.', copy: 'Explore a business idea, build your digital skills, or learn how to reach more people.' },
  { id: 'story-milestone', label: 'What we did', title: '50,000 followers', accent: 'in one month.', copy: 'We built a page and grew it to 50,000 followers within its first month.' },
  { id: 'story-giving', label: 'Giving back', title: 'Your purchase', accent: 'makes a difference.', copy: 'A small portion of every purchase goes toward helping people in need.' },
  { id: 'story-library', label: 'The library', title: 'Find a guide for', accent: 'your next move.', copy: 'Start with a free business guide or browse e-books on marketing, AI, and digital skills.' },
];

// The uneven points form two jagged edges that pull apart from a central split.
const topEdge = [0, -5, 2, -8, -3, -11, -4, -9, 0, -6, 0];
const bottomEdge = [0, 6, -1, 9, 3, 11, 4, 8, 1, 5, 0];

function tearOpening(progress: number) {
  const reach = Math.min(1, progress / 0.56);
  const separation = progress ** 1.55;
  const edgeDetail = Math.sin(Math.PI * progress);
  const points = (edge: number[], direction: number) => edge.map((offset, index) => {
    const x = 50 + (index * 10 - 50) * reach;
    const y = 50 + direction * 56 * separation + offset * edgeDetail;
    return `${x}% ${y}%`;
  });

  return `polygon(${[...points(topEdge, -1), ...points(bottomEdge, 1).reverse()].join(', ')})`;
}

export function StoryHero() {
  const story = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = story.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const stage = root.querySelector<HTMLElement>('.story-panels');
      if (!stage) return;

      const panels = Array.from(stage.querySelectorAll<HTMLElement>('.story-panel'));
      root.dataset.tear = 'active';

      const render = ({ progress }: ScrollTrigger) => {
        const step = progress * (panels.length - 1);
        const current = Math.floor(step);
        const opening = step - current;

        panels.forEach((panel, index) => {
          const incoming = index === current + 1 && opening > 0;
          panel.hidden = index !== current && !incoming;
          panel.inert = index !== current;
          panel.style.clipPath = incoming ? tearOpening(opening) : '';
        });
      };

      const trigger = ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: render,
        onRefresh: render,
      });
      render(trigger);

      return () => {
        delete root.dataset.tear;
        panels.forEach((panel) => {
          panel.hidden = false;
          panel.inert = false;
          panel.style.removeProperty('clip-path');
        });
      };
    }, root);

    return () => media.revert();
  }, []);

  return (
    <section ref={story} className="landing-story" aria-label="The Praveena Hub story">
      <div className="story-panels">
        {chapters.map((chapter, index) => {
          const Heading = index === 0 ? 'h1' : 'h2';
          const next = chapters[index + 1];

          return (
            <section key={chapter.id} className={index === 0 ? "story-panel story-panel-intro" : "story-panel"} aria-labelledby={`${chapter.id}-title`}>
              <div className="story-copy">
                <p className="story-label">{chapter.label}</p>
                <Heading id={`${chapter.id}-title`}>{chapter.title}<br /><em>{chapter.accent}</em></Heading>
                <p className="story-description">{chapter.copy}</p>
                {chapter.id === 'story-milestone' && <InstagramLink />}
              </div>
              <div className="story-actions">
                {next ? (
                  <>
                    <a className="button button-primary" href={`#${next.id}`}>Next <ArrowDown size={17} aria-hidden="true" /></a>
                    {index === 0 && <a className="text-link" href="#free-guides">Skip to the library <ArrowRight size={17} aria-hidden="true" /></a>}
                  </>
                ) : (
                  <>
                    <a className="button button-primary" href="#free-guides">Explore free guides <ArrowRight size={17} aria-hidden="true" /></a>
                    <a className="text-link" href="/ebooks">Browse e-books <ArrowRight size={17} aria-hidden="true" /></a>
                  </>
                )}
              </div>
              <nav className="story-index" aria-label={`Story chapters, current: ${chapter.label}`}>
                {chapters.map((item) => (
                  <a key={item.id} href={`#${item.id}`} aria-label={item.label} aria-current={item.id === chapter.id ? 'location' : undefined} />
                ))}
              </nav>
              {index === 0 && (
                <aside className="story-giving-banner" aria-label="Our giving commitment">
                  <Heart size={19} aria-hidden="true" />
                  <div>
                    <strong>Your purchase makes a difference.</strong>
                    <p>A small portion of every purchase goes toward helping people in need.</p>
                  </div>
                </aside>
              )}
            </section>
          );
        })}
      </div>
      <div className="story-track" aria-hidden="true">
        {chapters.map(({ id }) => <div key={id} id={id} className="story-anchor" />)}
      </div>
    </section>
  );
}
