document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) lucide.createIcons();

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = matchMedia('(max-width: 760px)').matches;

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const menuButton = document.querySelector('.menu-button');
  const mobileNav = document.getElementById('mobile-nav');
  menuButton?.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? 'Close' : 'Menu';
  });
  mobileNav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    mobileNav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.textContent = 'Menu';
  }));

  const links = [...document.querySelectorAll('.desktop-nav a')];
  const sections = [...document.querySelectorAll('main section[id]')];
  const updateNav = () => {
    let current = 'home';
    sections.forEach(section => {
      if (window.scrollY >= section.offsetTop - 150) current = section.id;
    });
    links.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${current}`));
  };
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  const enhance3dHeadlines = () => {
    document.querySelectorAll('.hero h1, .profile h2, .contact h2').forEach(heading => {
      heading.classList.add('text-3d', 'is-lit');
      heading.setAttribute('aria-label', heading.textContent.replace(/\s+/g, ' ').trim());

      let wordIndex = 0;
      const wrapTextNode = node => {
        const fragment = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            fragment.appendChild(document.createTextNode(part));
            return;
          }

          const span = document.createElement('span');
          span.className = 'word-3d';
          span.dataset.word = part;
          span.style.setProperty('--word-index', wordIndex);
          span.textContent = part;
          span.setAttribute('aria-hidden', 'true');
          wordIndex += 1;
          fragment.appendChild(span);
        });
        node.replaceWith(fragment);
      };

      [...heading.childNodes].forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) {
          wrapTextNode(node);
          return;
        }

        if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'BR') {
          [...node.childNodes].forEach(child => {
            if (child.nodeType === Node.TEXT_NODE) wrapTextNode(child);
          });
        }
      });
    });
  };

  const initHeroCanvas = () => {
    const canvas = document.querySelector('.hero-motion-canvas');
    const hero = document.querySelector('.hero');
    if (!canvas || !hero || reduceMotion || isMobile) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let running = false;
    const pointer = { x: 0, y: 0 };
    const nodes = Array.from({ length: 42 }, (_, index) => ({
      x: (index * 97 % 100) / 100,
      y: (index * 53 % 100) / 100,
      size: 1 + (index % 4) * .35,
      phase: index * .7
    }));

    const resize = () => {
      const rect = hero.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 1.75);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = time => {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);
      const points = nodes.map(node => {
        const sway = Math.sin(time * .0007 + node.phase) * 10;
        const drift = Math.cos(time * .00055 + node.phase) * 8;
        return {
          x: node.x * width + sway + pointer.x * 18,
          y: node.y * height + drift + pointer.y * 12,
          size: node.size
        };
      });

      ctx.lineWidth = 1;
      points.forEach((point, index) => {
        for (let next = index + 1; next < points.length; next += 1) {
          const other = points[next];
          const distance = Math.hypot(point.x - other.x, point.y - other.y);
          if (distance < 155) {
            ctx.strokeStyle = `rgba(6, 77, 231, ${Math.max(0, (155 - distance) / 155) * .22})`;
            ctx.beginPath();
            ctx.moveTo(point.x, point.y);
            ctx.lineTo(other.x, other.y);
            ctx.stroke();
          }
        }
      });

      points.forEach(point => {
        ctx.fillStyle = 'rgba(214, 58, 11, .36)';
        ctx.beginPath();
        ctx.arc(point.x, point.y, point.size, 0, Math.PI * 2);
        ctx.fill();
      });

      frame = requestAnimationFrame(draw);
    };

    const start = () => {
      if (running) return;
      running = true;
      resize();
      frame = requestAnimationFrame(draw);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.isIntersecting ? start() : stop());
    }, { threshold: .08 });

    const onPointerMove = event => {
      const rect = hero.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width - .5) * 2;
      pointer.y = ((event.clientY - rect.top) / rect.height - .5) * 2;
    };

    observer.observe(hero);
    hero.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', resize, { passive: true });
  };

  const initGsapMotion = () => {
    if (reduceMotion || !window.gsap) return false;

    const { gsap } = window;
    if (window.ScrollTrigger) {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    gsap.from('.site-header', { y: -18, opacity: 0, duration: .75, ease: 'power3.out' });
    gsap.from('.hero h1 .word-3d', {
      y: 42,
      z: -80,
      rotateX: -72,
      rotateY: 14,
      opacity: 0,
      duration: 1.05,
      stagger: .045,
      transformOrigin: '50% 80%',
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });
    gsap.from('.hero-statement > p, .hero-portrait, .hero-intro .role, .hero-intro h2, .hero-intro > i, .hero-intro > p:not(.role), .location', {
      y: 30,
      opacity: 0,
      duration: .9,
      stagger: .08,
      ease: 'power3.out',
      clearProps: 'opacity,transform'
    });

    gsap.to('.hero-portrait img', {
      yPercent: 4,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });

    if (window.ScrollTrigger) {
      gsap.utils.toArray('.profile h2, .contact h2').forEach(heading => {
        gsap.from(heading.querySelectorAll('.word-3d'), {
          y: 46,
          z: -70,
          rotateX: -65,
          opacity: 0,
          duration: .9,
          stagger: .045,
          transformOrigin: '50% 80%',
          ease: 'power3.out',
          scrollTrigger: {
            trigger: heading,
            start: 'top 82%',
            once: true
          },
          clearProps: 'transform,opacity'
        });
      });

      gsap.utils.toArray('.flagship-copy, .product-ui, .other-work article, .profile-grid, .skill-list article, .contact > *').forEach((element, index) => {
        gsap.from(element, {
          y: 34,
          opacity: 0,
          duration: .8,
          delay: index % 2 ? .04 : 0,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: element,
            start: 'top 85%',
            once: true
          }
        });
      });
    }

    return true;
  };

  const initTilt = () => {
    if (reduceMotion || isMobile) return;
    document.querySelectorAll('.other-work article, .product-ui').forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        card.style.transform = `perspective(900px) rotateX(${y * -3}deg) rotateY(${x * 4}deg) translateY(-2px)`;
      }, { passive: true });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  };

  enhance3dHeadlines();
  initHeroCanvas();
  const gsapReady = initGsapMotion();

  if (!reduceMotion && !gsapReady) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.animate([
          { opacity: 0, transform: 'translateY(22px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 620, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' });
        observer.unobserve(entry.target);
      }
    }), { threshold: .12 });
    document.querySelectorAll('.case-study, .profile-grid, .skills-table, .contact').forEach(el => observer.observe(el));
  }

  initTilt();
});
