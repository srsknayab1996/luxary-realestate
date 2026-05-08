import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import Swiper from 'swiper';
import 'swiper/css';

// Register Plugins
gsap.registerPlugin(ScrollTrigger);

let lenis;

// --- INITIALIZATION WRAPPER ---
function initPage() {
  // Initialize Lenis Smooth Scroll
  if (lenis) lenis.destroy();
  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  // --- SCROLL PROGRESS ---
  gsap.to('#scroll-progress', {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: {
      scrub: 0.3
    }
  });

  // --- NAVBAR TRANSITION ---
  ScrollTrigger.create({
    start: 'top -80',
    onEnter: () => {
      gsap.to('#main-header', { 
        backgroundColor: 'rgba(1, 18, 48, 0.8)',
        backdropFilter: 'blur(20px)',
        paddingTop: '1rem',
        paddingBottom: '1rem',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        duration: 0.4 
      });
    },
    onLeaveBack: () => {
      gsap.to('#main-header', { 
        backgroundColor: 'transparent',
        backdropFilter: 'blur(0px)',
        paddingTop: '1.5rem',
        paddingBottom: '1.5rem',
        borderBottom: '1px solid rgba(255, 255, 255, 0)',
        duration: 0.4 
      });
    }
  });

  // --- HERO PARALLAX ---
  if (document.querySelector('#hero-image')) {
    gsap.to('#hero-image', {
      scale: 1.3,
      scrollTrigger: {
        trigger: '.hero-bg-container',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
  }

  // --- SECTION REVEALS ---
  const sections = document.querySelectorAll('.section-reveal');
  sections.forEach(section => {
    gsap.to(section, {
      filter: 'blur(0px)',
      opacity: 1,
      y: 0,
      duration: 1.2,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: section,
        start: 'top 85%',
        toggleActions: 'play none none none'
      }
    });
  });

  // --- PROPERTY CARDS STAGGER ---
  gsap.to('.property-card', {
    y: 0,
    opacity: 1,
    stagger: 0.2,
    duration: 1,
    ease: 'power4.out',
    scrollTrigger: {
      trigger: '.property-grid',
      start: 'top 80%',
      toggleActions: 'play none none none'
    }
  });

  // --- STATS COUNTER ---
  const stats = document.querySelectorAll('.stat-item span[data-count]');
  stats.forEach(stat => {
    const target = parseFloat(stat.getAttribute('data-count'));
    gsap.to(stat, {
      innerText: target,
      duration: 2,
      snap: { innerText: 0.1 },
      scrollTrigger: {
        trigger: stat,
        start: 'top 90%'
      }
    });
  });

  // --- TESTIMONIALS SWIPER ---
  if (document.querySelector('.testimonial-swiper')) {
    new Swiper('.testimonial-swiper', {
      slidesPerView: 1,
      spaceBetween: 30,
      centeredSlides: true,
      loop: true,
      autoplay: { delay: 5000 },
      breakpoints: {
        768: { slidesPerView: 2 },
        1024: { slidesPerView: 3 }
      }
    });
  }

  // --- TILT EFFECT ---
  const agentCards = document.querySelectorAll('.agent-card');
  agentCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = (y - centerY) / 10;
      const rotateY = (centerX - x) / 10;
      gsap.to(card, { rotateX, rotateY, scale: 1.05, duration: 0.5 });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, { rotateX: 0, rotateY: 0, scale: 1, duration: 0.5 });
    });
  });

  // --- MODAL LOGIC ---
  const openModalBtn = document.getElementById('openViewingModal');
  const modal = document.getElementById('viewingModal');
  if (openModalBtn && modal) {
    openModalBtn.addEventListener('click', () => {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      gsap.from(modal.querySelector('.glass-panel'), { scale: 0.9, opacity: 0, duration: 0.5 });
    });
    const closeModal = () => {
      gsap.to(modal.querySelector('.glass-panel'), { scale: 0.9, opacity: 0, duration: 0.3, onComplete: () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      }});
    };
    document.getElementById('closeViewingModal')?.addEventListener('click', closeModal);
    document.getElementById('cancelModal')?.addEventListener('click', closeModal);
  }

  ScrollTrigger.refresh();
}

// --- BARBA TRANSITION LOGIC ---
function initBarba() {
  if (!window.barba) return;

  barba.init({
    sync: true,
    transitions: [{
      name: 'cinematic-shutter',
      async leave(data) {
        const done = this.async();
        gsap.to('.transition-curtain', {
          y: '0%',
          duration: 0.8,
          ease: 'expo.inOut',
          onComplete: done
        });
      },
      async enter(data) {
        window.scrollTo(0, 0);
        initPage();
        gsap.to('.transition-curtain', {
          y: '-100%',
          duration: 0.8,
          delay: 0.2,
          ease: 'expo.inOut',
          onComplete: () => {
            gsap.set('.transition-curtain', { y: '100%' });
          }
        });
      }
    }]
  });
}

// --- INITIAL LOAD ---
window.addEventListener('load', () => {
  const tl = gsap.timeline();
  tl.to('.preloader-logo', { opacity: 1, y: 0, duration: 1, ease: 'expo.out' })
    .to('.preloader-logo', { opacity: 0, y: -20, duration: 0.5, delay: 0.5, ease: 'expo.in' })
    .to('#preloader', { y: '-100%', duration: 1, ease: 'expo.inOut' })
    .from('main', { opacity: 0, duration: 1 }, '-=0.5')
    .add(() => {
      initPage();
      initBarba();
    });
});

// --- CURSOR ---
const cursor = document.querySelector('.cursor-follower');
document.addEventListener('mousemove', (e) => {
  gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0.5 });
});
