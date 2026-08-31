/**
 * VIJAY GOVIND - PORTFOLIO INTERACTIVITY & RICH ANIMATIONS
 * Vanilla JavaScript (Particle Matrix, Scroll Reveal, Number Counters, Card Glow)
 */

document.addEventListener('DOMContentLoaded', () => {
  initParticleCanvas();
  initNavigation();
  initCodeIdeTabs();
  initScrollReveal();
  initAnimatedCounters();
  initProgressBars();
  initSpotlightGlow();
  initSkillsSearch();
  initProjects();
  initContact();
  initBackToTop();
});

/* --------------------------------------------------------------------------
   1. Interactive Cyber Particle Matrix Canvas (Hero Background)
   -------------------------------------------------------------------------- */
function initParticleCanvas() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let animationFrameId;
  let width, height;
  let particles = [];
  const maxParticles = window.innerWidth < 768 ? 28 : 55;
  const connectionDistance = 120;
  let mouse = { x: null, y: null, radius: 140 };

  function resize() {
    const parent = canvas.parentElement;
    width = canvas.width = parent.offsetWidth;
    height = canvas.height = parent.offsetHeight;
    createParticles();
  }

  function createParticles() {
    particles = [];
    for (let i = 0; i < maxParticles; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.7,
        vy: (Math.random() - 0.5) * 0.7,
        size: Math.random() * 2 + 1,
        color: Math.random() > 0.4 ? 'rgba(255, 87, 34, ' : 'rgba(255, 138, 101, ',
        alpha: Math.random() * 0.6 + 0.2
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    // Update & draw particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      // Mouse gentle interaction
      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          p.x -= (dx / dist) * force * 1.5;
          p.y -= (dy / dist) * force * 1.5;
        }
      }

      // Draw particle dot
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color + p.alpha + ')';
      ctx.shadowBlur = 8;
      ctx.shadowColor = 'rgba(255, 87, 34, 0.8)';
      ctx.fill();

      // Connect with nearby particles
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < connectionDistance) {
          const lineAlpha = (1 - dist / connectionDistance) * 0.25;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(255, 87, 34, ${lineAlpha})`;
          ctx.lineWidth = 0.8;
          ctx.shadowBlur = 0;
          ctx.stroke();
        }
      }
    }

    animationFrameId = requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);

  window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    } else {
      mouse.x = null;
      mouse.y = null;
    }
  });

  window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Pause when offscreen
  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      cancelAnimationFrame(animationFrameId);
      draw();
    } else {
      cancelAnimationFrame(animationFrameId);
    }
  }, { threshold: 0 });

  observer.observe(canvas);
  resize();
}

/* --------------------------------------------------------------------------
   2. Scroll Reveal Animations
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length === 0) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        obs.unobserve(entry.target); // Trigger once
      }
    });
  }, {
    rootMargin: '0px 0px -40px 0px',
    threshold: 0.08
  });

  reveals.forEach(el => observer.observe(el));
}

/* --------------------------------------------------------------------------
   3. Animated Number Counters
   -------------------------------------------------------------------------- */
function initAnimatedCounters() {
  const counterCards = document.querySelectorAll('[data-counter-target]');
  if (counterCards.length === 0) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const card = entry.target;
        const targetVal = parseInt(card.getAttribute('data-counter-target'), 10);
        const prefix = card.getAttribute('data-counter-prefix') || '';
        const suffix = card.getAttribute('data-counter-suffix') || '';
        const valueSpan = card.querySelector('.counter-value');

        if (valueSpan && !card.classList.contains('counted')) {
          card.classList.add('counted');
          animateCount(valueSpan, targetVal, prefix, suffix);
        }
        obs.unobserve(card);
      }
    });
  }, { threshold: 0.3 });

  counterCards.forEach(card => observer.observe(card));

  function animateCount(el, target, prefix, suffix) {
    let start = 0;
    const duration = 1600; // ms
    const startTime = performance.now();

    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out expo
      const current = Math.floor(progress === 1 ? target : target * (1 - Math.pow(2, -10 * progress)));
      
      const formatted = (prefix && current < 10 ? '0' : '') + current;
      el.textContent = formatted;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = (prefix && target < 10 ? '0' : '') + target;
      }
    }

    requestAnimationFrame(update);
  }
}

/* --------------------------------------------------------------------------
   4. Animated Capability Progress Bars
   -------------------------------------------------------------------------- */
function initProgressBars() {
  const progressSection = document.getElementById('about-skills-progress');
  if (!progressSection) return;

  const progressFills = progressSection.querySelectorAll('.progress-fill');

  const observer = new IntersectionObserver((entries, obs) => {
    if (entries[0].isIntersecting) {
      progressFills.forEach((fill, index) => {
        const targetWidth = fill.getAttribute('data-progress') || '80%';
        setTimeout(() => {
          fill.style.width = targetWidth;
          fill.classList.add('animated');
        }, index * 180);
      });
      obs.unobserve(progressSection);
    }
  }, { threshold: 0.25 });

  observer.observe(progressSection);
}

/* --------------------------------------------------------------------------
   5. Interactive Spotlight Glow on Cards
   -------------------------------------------------------------------------- */
function initSpotlightGlow() {
  const cards = document.querySelectorAll('.spotlight-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

/* --------------------------------------------------------------------------
   6. Code IDE Multi-Tab Switcher
   -------------------------------------------------------------------------- */
function initCodeIdeTabs() {
  const tabs = document.querySelectorAll('.ide-tab');
  const snippets = document.querySelectorAll('.code-snippet');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      snippets.forEach(s => s.classList.remove('active'));

      tab.classList.add('active');
      const targetId = tab.getAttribute('data-tab');
      const targetSnippet = document.getElementById(targetId);
      if (targetSnippet) {
        targetSnippet.classList.add('active');
      }
    });
  });
}

/* --------------------------------------------------------------------------
   7. Navigation & Scroll Spy
   -------------------------------------------------------------------------- */
function initNavigation() {
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      const isOpen = navMenu.classList.contains('open');
      mobileToggle.setAttribute('aria-expanded', isOpen);
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
      });
    });

    document.addEventListener('click', (e) => {
      if (!navMenu.contains(e.target) && !mobileToggle.contains(e.target) && navMenu.classList.contains('open')) {
        navMenu.classList.remove('open');
      }
    });
  }

  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -70% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const currentId = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${currentId}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => observer.observe(section));
}

/* --------------------------------------------------------------------------
   8. Skills Search & Highlight
   -------------------------------------------------------------------------- */
function initSkillsSearch() {
  const searchInput = document.getElementById('skills-search');
  const allBadges = document.querySelectorAll('.skill-badge');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const term = e.target.value.trim().toLowerCase();

      allBadges.forEach(badge => {
        const text = badge.textContent.trim().toLowerCase();
        if (!term) {
          badge.classList.remove('highlight');
          badge.style.opacity = '1';
        } else if (text.includes(term)) {
          badge.classList.add('highlight');
          badge.style.opacity = '1';
        } else {
          badge.classList.remove('highlight');
          badge.style.opacity = '0.3';
        }
      });
    });
  }
}

/* --------------------------------------------------------------------------
   9. Projects Data & Modal System
   -------------------------------------------------------------------------- */
const projectsData = {
  pos: {
    title: 'Point of Sale (POS) System',
    category: 'Enterprise / Commercial Software',
    summary: 'Designed and built a comprehensive POS system automating invoicing, inventory management, and transaction accounting, reducing manual errors by 25% and boosting business operational efficiency.',
    challenge: 'Retail and commercial operations required high transaction throughput, automated billing, reliable stock deductions, and real-time ledger accounting without manual discrepancies.',
    solution: 'Engineered a scalable Python & Django backend utilizing Django REST Framework (DRF) with optimized PostgreSQL queries for ACID-compliant transactions. Designed an intuitive Angular frontend for high-speed counter checkout, multi-item barcode scanning, and invoice printing.',
    highlights: [
      'Automated invoicing and instantaneous stock reconciliation.',
      'Optimized database queries and transaction locks to handle high-frequency checkout operations.',
      'Reduced operational accounting and inventory errors by 25%.'
    ],
    stack: ['Python', 'Django', 'Django REST Framework', 'Angular', 'PostgreSQL', 'AWS EC2', 'Linux']
  },
  crm_bi: {
    title: 'CRM & Business Intelligence Platform',
    category: 'Enterprise Analytics & Reporting',
    summary: 'Developed a high-performance CRM/BI system equipped with interactive data visualization and analytical reporting tools, reducing client inquiry response time by 25% and enabling data-driven executive decision-making.',
    challenge: 'Enterprises lacked unified visibility into sales funnels, customer ticket lifecycles, and performance KPIs across disparate departments.',
    solution: 'Architected robust RESTful API endpoints in Django DRF to aggregate cross-departmental metrics. Built interactive dashboards in Angular using PrimeNG components and charting libraries, providing rapid visual slicing and customized reporting.',
    highlights: [
      'Automated analytical report generation and real-time KPI metrics.',
      'Reduced client inquiry response times by 25% through centralized customer interaction logs.',
      'Implemented clean role-based data visibility for sales and managerial teams.'
    ],
    stack: ['Python', 'Django', 'Django REST Framework', 'Angular', 'PrimeNG', 'PostgreSQL', 'RESTful APIs']
  },
  hrms: {
    title: 'Human Resource Management System (HRMS)',
    category: 'Enterprise Workforce Management',
    summary: 'Built an end-to-end HRMS platform for complete employee record management, attendance tracking, automated payroll processing, and performance evaluation, reducing manual HR administrative workload by 30%.',
    challenge: 'Manual attendance collation, leave balancing, and payroll calculations were time-consuming, prone to human error, and delayed month-end disbursements.',
    solution: 'Designed automated payroll calculation engines and asynchronous background task workflows with Celery and Django. Created clean Angular Material interfaces for employee self-service, manager approvals, and performance reviews.',
    highlights: [
      'Automated end-to-end payroll calculations and statutory compliance records.',
      'Cut manual HR administrative processing time by 30% via automated attendance and leave workflows.',
      'Integrated comprehensive employee performance evaluation modules.'
    ],
    stack: ['Python', 'Django', 'Celery', 'Angular', 'Angular Material', 'PostgreSQL', 'uWSGI']
  },
  vacb: {
    title: 'VACB Management System (Vigilance Anti-Corruption Bureau)',
    category: 'Government & Public Sector Platform',
    summary: 'Developed a secure, centralized case management system for FIR registration and General Diary (GD) tracking, significantly improving departmental coordination and record accuracy for a government client.',
    challenge: 'Government vigilance departments needed high security, strict audit logging, tamper-proof record retention, and seamless inter-departmental case progression without file bottlenecks.',
    solution: 'Implemented strict role-based access control (RBAC), immutable audit logging, and streamlined workflow states for FIR filing, evidence cataloging, and GD diary tracking on Python/Django and PostgreSQL. Deployed with hardened Nginx and Linux server security.',
    highlights: [
      'Centralized case registration and General Diary (GD) lifecycle tracking.',
      'Standardized legal and case document records across regional departments.',
      'Ensured strict data integrity, audit trails, and government-grade access control.'
    ],
    stack: ['Python', 'Django', 'Django REST Framework', 'Angular', 'PostgreSQL', 'Linux', 'Nginx']
  },
  booking_portal: {
    title: 'Booking Portal & Back-Office Management System',
    category: 'Web Booking & Financial Operations',
    summary: 'Built a web-based vessel booking platform featuring secure online payment processing and an automated agent commission calculation module, enhancing payout accuracy and operational efficiency.',
    challenge: 'Manual vessel seat reservation, multi-tier agent commissions, and offline payment reconciliation caused booking delays and financial discrepancies.',
    solution: 'Architected an intuitive passenger and agent booking interface with real-time seat inventory locks, integrated secure online payment gateways, and engineered an automated multi-tier commission payout engine.',
    highlights: [
      'Real-time vessel seat inventory locking to prevent double bookings.',
      'Automated agent commission calculations and transparent financial payout ledgers.',
      'Streamlined back-office management for schedules, ticket cancellations, and refunds.'
    ],
    stack: ['Python', 'Django', 'Angular', 'PostgreSQL', 'Payment Gateway APIs', 'AWS']
  },
  enquiry_track: {
    title: 'Enquiry Track',
    category: 'Client & Business Management',
    summary: 'Developed a client and business lead management application that boosted sales inquiries by 30% and cut client response turnaround time by 25% through optimized lead-routing workflows.',
    challenge: 'Inbound sales inquiries from multiple channels were often lost, delayed, or untracked, directly impacting revenue conversion rates.',
    solution: 'Built a unified multi-channel inquiry capture pipeline with automated assignment rules, follow-up reminders, and status pipelines. Integrated with cross-platform mobile views using Ionic Framework for on-the-go sales rep access.',
    highlights: [
      'Increased sales inquiry capture and conversions by 30%.',
      'Reduced average customer response time by 25% with automated routing.',
      'Mobile-ready responsive workflows built with Angular and Ionic Framework.'
    ],
    stack: ['Python', 'Django', 'Django REST Framework', 'Angular', 'Ionic Framework', 'PostgreSQL']
  }
};

function initProjects() {
  const filterBtns = document.querySelectorAll('.projects-filter-nav .filter-btn');
  const projectCards = document.querySelectorAll('.project-card-wrapper');
  const modalOverlay = document.getElementById('project-modal');
  const modalCloseBtn = document.getElementById('modal-close');
  const modalBody = document.getElementById('modal-body');
  const modalTitle = document.getElementById('modal-title');

  if (filterBtns.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.getAttribute('data-filter');

        projectCards.forEach(card => {
          const category = card.getAttribute('data-category');
          if (filter === 'all' || category === filter) {
            card.style.display = 'block';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  document.querySelectorAll('.open-project-modal').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const projectId = btn.getAttribute('data-project');
      const project = projectsData[projectId];
      if (!project) return;

      modalTitle.textContent = project.title;
      modalBody.innerHTML = `
        <span class="project-category-tag">${project.category}</span>
        <h4>Project Overview</h4>
        <p>${project.summary}</p>
        
        <h4>The Challenge</h4>
        <p>${project.challenge}</p>

        <h4>Engineering Solution</h4>
        <p>${project.solution}</p>

        <h4>Key Deliverables & Impact</h4>
        <ul style="padding-left: 1.25rem; margin-bottom: 1.25rem; list-style-type: disc;">
          ${project.highlights.map(h => `<li style="color: var(--text-secondary); margin-bottom: 0.4rem; font-size: 0.9375rem;">${h}</li>`).join('')}
        </ul>

        <h4>Technology Stack</h4>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.75rem;">
          ${project.stack.map(tech => `<span class="tech-tag">${tech}</span>`).join('')}
        </div>
      `;

      modalOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  function closeModal() {
    if (modalOverlay) {
      modalOverlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay && modalOverlay.classList.contains('active')) {
      closeModal();
    }
  });
}

/* --------------------------------------------------------------------------
   10. Contact Info Copy & Form Handling
   -------------------------------------------------------------------------- */
function initContact() {
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const textToCopy = btn.getAttribute('data-copy');
      if (navigator.clipboard && textToCopy) {
        navigator.clipboard.writeText(textToCopy).then(() => {
          showToast(`Copied "${textToCopy}" to clipboard!`);
        }).catch(() => {
          fallbackCopy(textToCopy);
        });
      } else {
        fallbackCopy(textToCopy);
      }
    });
  });

  function fallbackCopy(text) {
    const tempInput = document.createElement('input');
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
    showToast(`Copied to clipboard!`);
  }

  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');
  const statusBox = document.getElementById('form-status');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const nameInput = document.getElementById('form-name');
      const emailInput = document.getElementById('form-email');
      const messageInput = document.getElementById('form-message');
      
      let isValid = true;

      if (!nameInput.value.trim()) {
        showFieldError(nameInput, 'Please provide your name.');
        isValid = false;
      } else {
        clearFieldError(nameInput);
      }

      if (!emailInput.value.trim() || !isValidEmail(emailInput.value.trim())) {
        showFieldError(emailInput, 'Please enter a valid email address.');
        isValid = false;
      } else {
        clearFieldError(emailInput);
      }

      if (!messageInput.value.trim()) {
        showFieldError(messageInput, 'Please enter your message.');
        isValid = false;
      } else {
        clearFieldError(messageInput);
      }

      if (!isValid) return;

      // Set Loading State
      if (submitBtn) {
        submitBtn.classList.add('loading');
        submitBtn.innerHTML = `
          <span class="btn-spinner"></span>
          <span>Sending message...</span>
        `;
      }
      if (statusBox) {
        statusBox.style.display = 'none';
        statusBox.className = 'form-status-msg';
      }

      const formData = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        message: messageInput.value.trim(),
        _subject: `New Portfolio Inquiry from ${nameInput.value.trim()}`,
        _template: 'table',
        _captcha: 'false'
      };

      try {
        const response = await fetch('https://formsubmit.co/ajax/vijaygovind1519@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (response.ok && (data.success === 'true' || data.success === true || data.message)) {
          if (statusBox) {
            statusBox.style.display = 'flex';
            statusBox.className = 'form-status-msg success';
            statusBox.innerHTML = `
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span>Thank you! Your message has been sent directly to Vijay Govind (vijaygovind1519@gmail.com).</span>
            `;
          }
          showToast('✓ Message sent successfully to Vijay Govind!');
          contactForm.reset();
        } else {
          throw new Error(data.message || 'Submission failed');
        }
      } catch (err) {
        console.warn('FormSubmit fallback:', err);
        if (statusBox) {
          statusBox.style.display = 'flex';
          statusBox.className = 'form-status-msg error';
          statusBox.innerHTML = `
            <span>Could not deliver automatically. <a href="mailto:vijaygovind1519@gmail.com?subject=Portfolio%20Inquiry%20from%20${encodeURIComponent(nameInput.value)}&body=${encodeURIComponent(messageInput.value)}" style="text-decoration: underline; color: #ffffff; font-weight: 600;">Click here to send directly via email client</a></span>
          `;
        }
        showToast('Notice: You can also email directly to vijaygovind1519@gmail.com');
      } finally {
        if (submitBtn) {
          submitBtn.classList.remove('loading');
          submitBtn.innerHTML = `
            <span class="btn-text">Send Message</span>
            <svg class="btn-icon-svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          `;
        }
      }
    });
  }
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showFieldError(input, message) {
  input.style.borderColor = '#ff5252';
  let feedback = input.nextElementSibling;
  if (feedback && feedback.classList.contains('form-feedback')) {
    feedback.textContent = message;
    feedback.classList.add('error');
  }
}

function clearFieldError(input) {
  input.style.borderColor = '';
  let feedback = input.nextElementSibling;
  if (feedback && feedback.classList.contains('form-feedback')) {
    feedback.textContent = '';
    feedback.classList.remove('error');
  }
}

/* --------------------------------------------------------------------------
   11. Toast Notification System
   -------------------------------------------------------------------------- */
function showToast(message) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'toast show';
  toast.innerHTML = `
    <svg class="toast-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  }, 3500);
}

/* --------------------------------------------------------------------------
   12. Back to Top Button
   -------------------------------------------------------------------------- */
function initBackToTop() {
  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }
}
