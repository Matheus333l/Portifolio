const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#nav-principal');

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  navigation.classList.toggle('is-open', !isOpen);
});

navigation.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuButton.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
  });
});

document.querySelector('#year').textContent = new Date().getFullYear();

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduceMotion && 'IntersectionObserver' in window) {
  const revealTargets = document.querySelectorAll(
    '.section-kicker, .intro-content, .values-row, .section-heading, .timeline-item, .skill-card, .education-layout > h2, .education-list article, .projects-panel, .contact-overline, .contact h2, .contact-copy, .contact-link'
  );

  revealTargets.forEach((element) => {
    element.classList.add('reveal');
  });

  document.querySelectorAll('.timeline, .skills-grid, .education-list').forEach((group) => {
    group.querySelectorAll('.reveal').forEach((element, index) => {
      element.style.setProperty('--reveal-delay', `${Math.min(index * 90, 270)}ms`);
    });
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

  revealTargets.forEach((element) => revealObserver.observe(element));

  const graph = document.querySelector('.hero-art');
  if (graph) {
    graph.classList.add('chart-ready');
    const graphObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        graph.classList.add('is-chart-visible');
        window.setTimeout(() => {
          graph.querySelector('.chart-runner-motion')?.beginElement();
        }, 360);
        observer.unobserve(graph);
      });
    }, { threshold: 0.28 });

    graphObserver.observe(graph);
  }
}

const scrollRail = document.querySelector('.scroll-rail');
const scrollRailTrack = document.querySelector('.scroll-rail-track');
const railDots = Array.from(document.querySelectorAll('.scroll-rail-dot'));

if (scrollRail && scrollRailTrack && railDots.length > 1) {
  const sections = railDots.map((dot) => document.querySelector(dot.dataset.target));

  const getStopPositions = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const stops = [];

    sections.forEach((section, index) => {
      if (index === 0 || !section) {
        stops.push(0);
        return;
      }
      if (index === sections.length - 1) {
        stops.push(maxScroll);
        return;
      }
      const prev = stops[index - 1];
      const rawTop = Math.max(0, section.offsetTop - window.innerHeight * 0.32);
      stops.push(Math.min(maxScroll - (sections.length - 1 - index), Math.max(prev + 1, rawTop)));
    });

    return { stops, maxScroll };
  };

  const progressToScrollY = (progress, stops) => {
    const clamped = Math.max(0, Math.min(1, progress));
    const scaled = clamped * (stops.length - 1);
    const seg = Math.min(stops.length - 2, Math.floor(scaled));
    const frac = scaled - seg;
    return stops[seg] + frac * (stops[seg + 1] - stops[seg]);
  };

  const updateScrollRail = () => {
    const { stops, maxScroll } = getStopPositions();
    const y = Math.max(0, Math.min(maxScroll, window.scrollY));

    let seg = 0;
    for (let i = 0; i < stops.length - 1; i += 1) {
      if (y >= stops[i]) seg = i;
    }

    const span = Math.max(1, stops[seg + 1] - stops[seg]);
    const frac = Math.max(0, Math.min(1, (y - stops[seg]) / span));
    const progress = Math.max(0, Math.min(1, (seg + frac) / (stops.length - 1)));
    scrollRail.style.setProperty('--rail-progress', progress.toFixed(4));

    const exactStep = progress * (railDots.length - 1);
    const activeIndex = Math.round(exactStep);

    railDots.forEach((dot, index) => {
      dot.classList.toggle('is-reached', index <= exactStep + 0.04);
      dot.classList.toggle('is-active', index === activeIndex);
    });

    sections.forEach((section, index) => {
      if (!section) return;
      section.classList.toggle('is-rail-past', !reduceMotion && index === activeIndex - 1);
    });
  };

  let rafPending = false;
  const requestRailUpdate = () => {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(() => {
      rafPending = false;
      updateScrollRail();
    });
  };

  window.addEventListener('scroll', requestRailUpdate, { passive: true });
  window.addEventListener('resize', requestRailUpdate, { passive: true });
  window.addEventListener('load', updateScrollRail);
  updateScrollRail();

  let dragging = false;
  let movedDuringDrag = false;
  let pointerStartPos = 0;

  const getTrackFraction = (event) => {
    const rect = scrollRailTrack.getBoundingClientRect();
    const isHorizontal = window.matchMedia('(max-width: 767px)').matches;
    const pad = 10;
    if (isHorizontal) {
      return (event.clientX - (rect.left + pad)) / Math.max(1, rect.width - pad * 2);
    }
    return (event.clientY - (rect.top + pad)) / Math.max(1, rect.height - pad * 2);
  };

  scrollRailTrack.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    dragging = true;
    movedDuringDrag = false;
    pointerStartPos = window.matchMedia('(max-width: 767px)').matches ? event.clientX : event.clientY;
    scrollRail.classList.add('is-dragging');
    scrollRailTrack.setPointerCapture(event.pointerId);

    if (!event.target.closest('.scroll-rail-dot')) {
      const { stops } = getStopPositions();
      window.scrollTo({ top: progressToScrollY(getTrackFraction(event), stops), behavior: 'auto' });
      movedDuringDrag = true;
    }
  });

  scrollRailTrack.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const currentPos = window.matchMedia('(max-width: 767px)').matches ? event.clientX : event.clientY;
    if (!movedDuringDrag && Math.abs(currentPos - pointerStartPos) > 4) {
      movedDuringDrag = true;
    }
    if (movedDuringDrag) {
      const { stops } = getStopPositions();
      window.scrollTo({ top: progressToScrollY(getTrackFraction(event), stops), behavior: 'auto' });
    }
  });

  const stopDrag = (event) => {
    if (!dragging) return;
    dragging = false;
    scrollRail.classList.remove('is-dragging');
    if (scrollRailTrack.hasPointerCapture(event.pointerId)) {
      scrollRailTrack.releasePointerCapture(event.pointerId);
    }
  };

  scrollRailTrack.addEventListener('pointerup', stopDrag);
  scrollRailTrack.addEventListener('pointercancel', stopDrag);

  railDots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      if (movedDuringDrag) {
        movedDuringDrag = false;
        return;
      }
      const target = sections[index];
      if (!target) return;
      if (index === 0) {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        return;
      }
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    });
  });
}

