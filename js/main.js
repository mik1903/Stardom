/**
 * Stratum MEP Engineering
 * Interactive JavaScript Components
 * Website: stratum-engineering.com
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- 0. Set Active Navigation Link based on Current Page ---
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinksAll = document.querySelectorAll('.nav-link, .drawer-link');
  navLinksAll.forEach(link => {
    const href = link.getAttribute('href');
    if (href && (href === currentPath || (currentPath === '' && href === 'index.html'))) {
      link.classList.add('active');
    }
  });

  // --- 1. Sticky Header with Zero-Stutter Scroll Effect ---
  const header = document.querySelector('.site-header');
  const backToTop = document.querySelector('.back-to-top');

  if (header) {
    let isHeaderTicking = false;

    const onScrollUpdate = () => {
      const scrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop;

      // Hysteresis buffer (50px add, 15px remove) prevents any threshold flicker/oscillation
      if (scrollY > 50) {
        header.classList.add('scrolled');
      } else if (scrollY < 15) {
        header.classList.remove('scrolled');
      }

      if (backToTop) {
        if (scrollY > 450) {
          backToTop.classList.add('show');
        } else if (scrollY < 380) {
          backToTop.classList.remove('show');
        }
      }

      isHeaderTicking = false;
    };

    window.addEventListener('scroll', () => {
      if (!isHeaderTicking) {
        window.requestAnimationFrame(onScrollUpdate);
        isHeaderTicking = true;
      }
    }, { passive: true });

    // Initial check in case page loaded scrolled down
    onScrollUpdate();
  }

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // --- 2. Mobile Drawer Navigation ---
  const mobileToggle = document.querySelector('.mobile-toggle');
  const mobileDrawer = document.querySelector('.mobile-drawer');
  const drawerCloseBtn = document.querySelector('.drawer-close-btn');
  // Keep the profile download a separate CTA, not a navigation list item.
  const drawerCta = mobileDrawer?.querySelector('.drawer-cta-box');
  if (drawerCta) {
    let profileLink = mobileDrawer.querySelector('[data-company-profile-download]');
    if (!profileLink) {
      profileLink = document.createElement('a');
      profileLink.setAttribute('data-company-profile-download', '');
    }
    profileLink.href = 'assets/documents/stratum-engineering-profile.pdf';
    profileLink.download = 'Stratum Engineering Profile.pdf';
    profileLink.className = 'btn btn-outline drawer-profile-download';
    profileLink.textContent = 'Download Company Profile (PDF) ↓';
    const enquireButton = drawerCta.querySelector('.drawer-enquiry');
    if (enquireButton) enquireButton.after(profileLink);
    else drawerCta.prepend(profileLink);
  }
  const drawerLinks = document.querySelectorAll('.drawer-link');
  const drawerOverlay = document.querySelector('.drawer-overlay');

  const closeDrawer = () => {
    mobileDrawer.classList.remove('open');
    drawerOverlay?.classList.remove('active');
    document.body.style.overflow = '';
  };

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      mobileDrawer.classList.add('open');
      if (drawerOverlay) drawerOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    });

    if (drawerCloseBtn) {
      drawerCloseBtn.addEventListener('click', closeDrawer);
    }

    if (drawerOverlay) {
      drawerOverlay.addEventListener('click', closeDrawer);
    }

    drawerLinks.forEach(link => {
      link.addEventListener('click', closeDrawer);
    });
  }

  // --- 3. Services Filter Tabs ---
  const serviceTabBtns = document.querySelectorAll('.service-tab-btn');
  const serviceCards = document.querySelectorAll('.service-card');

  if (serviceTabBtns.length > 0) {
    serviceTabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        serviceTabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.getAttribute('data-filter');

        serviceCards.forEach(card => {
          if (filter === 'all' || card.getAttribute('data-category') === filter) {
            card.style.display = 'flex';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // --- 4. Portfolio Filters (Two-Section Showcase + Roster) ---
  const filterBtns = document.querySelectorAll('.filter-btn');

  // Company-profile metadata, escaped for both gallery and directory cards.
  function profileMetadata(p) {
    const entries = Array.isArray(p.profileEntries) ? p.profileEntries : [];
    if (!p.client) return '';
    const profile = entries.length > 1
      ? '<details class="profile-zones"><summary>' + entries.length + ' projects in the company profile</summary><ul>' + entries.map(e => '<li>' + escapeHtml(e.title) + '</li>').join('') + '</ul></details>'
      : entries.length === 1 && entries[0].title !== p.title
        ? '<span class="profile-listing">Profile listing: ' + escapeHtml(entries[0].title) + '</span>' : '';
    return '<div class="project-profile-meta"><span class="project-client"><strong>Client:</strong> ' + escapeHtml(p.client) + '</span>' + profile + '</div>';
  }

  function updatePortfolioSummary() {
    const cards = [...document.querySelectorAll('.portfolio-card, .project-roster-item')];
    if (!cards.length) return;
    const weight = card => Number(card.dataset.projectCount) || 1;
    const set = (key, value) => { const el = document.querySelector('[data-summary="' + key + '"]'); if (el) el.textContent = value; };
    set('projects', cards.reduce((total, card) => total + weight(card), 0));
    set('galleries', document.querySelectorAll('.portfolio-card').length);
    set('directory', document.querySelectorAll('.project-roster-item').length);
    filterBtns.forEach(btn => {
      const category = btn.dataset.filter;
      const count = cards.filter(card => category === 'all' || card.dataset.category === category).reduce((total, card) => total + weight(card), 0);
      btn.textContent = btn.textContent.replace(/\s*\(\d+\)$/, '') + ' (' + count + ')';
    });
  }

  function applyPortfolioFilter(filter) {
    updatePortfolioSummary();
    const showcaseSection = document.getElementById('featured-projects');
    const directorySection = document.getElementById('project-directory');
    const photoBadge = document.getElementById('photoProjectsCount');
    const listBadge = document.getElementById('listProjectsCount');

    let photoVisible = 0;
    let totalPhotosVisible = 0;
    document.querySelectorAll('.portfolio-card').forEach(card => {
      if (filter === 'all' || card.getAttribute('data-category') === filter) {
        card.style.setProperty('display', 'flex', 'important');
        photoVisible++;
        try {
          const g = JSON.parse(card.getAttribute('data-gallery') || '[]');
          totalPhotosVisible += Array.isArray(g) && g.length ? g.length : 1;
        } catch (e) {
          totalPhotosVisible += 1;
        }
      } else {
        card.style.setProperty('display', 'none', 'important');
      }
    });

    let listVisible = 0;
    document.querySelectorAll('.project-roster-item').forEach(item => {
      if (filter === 'all' || item.getAttribute('data-category') === filter) {
        item.style.setProperty('display', 'grid', 'important');
        listVisible++;
      } else {
        item.style.setProperty('display', 'none', 'important');
      }
    });

    if (showcaseSection) {
      showcaseSection.style.display = photoVisible > 0 ? 'block' : 'none';
    }
    if (directorySection) {
      directorySection.style.display = listVisible > 0 ? 'block' : 'none';
      if (directorySection) {
        directorySection.style.marginTop = photoVisible > 0 ? '' : '0';
        directorySection.style.paddingTop = photoVisible > 0 ? '' : '12px';
        directorySection.style.borderTop = photoVisible > 0 ? '' : 'none';
      }
    }
    if (photoBadge) {
      photoBadge.textContent = `${photoVisible} Galler${photoVisible === 1 ? 'y' : 'ies'} \u2022 ${totalPhotosVisible} Photo${totalPhotosVisible === 1 ? '' : 's'}`;
    }
    if (listBadge) {
      listBadge.textContent = `${listVisible} Project${listVisible === 1 ? '' : 's'}`;
    }
  }

  if (filterBtns.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        applyPortfolioFilter(btn.getAttribute('data-filter') || 'all');
      });
    });
  }

  if (filterBtns.length) updatePortfolioSummary();

  // --- 5. FAQ Accordion ---
  const faqItems = document.querySelectorAll('.faq-item');

  if (faqItems.length > 0) {
    faqItems.forEach(item => {
      const question = item.querySelector('.faq-question');
      question.addEventListener('click', () => {
        const isActive = item.classList.contains('active');

        // Close all items
        faqItems.forEach(i => {
          i.classList.remove('active');
          i.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        });

        // Toggle current item
        if (!isActive) {
          item.classList.add('active');
          question.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  // --- 6. Animated Counter on Viewport Enter ---
  const statNumbers = document.querySelectorAll('.stat-num[data-target]');
  let hasCounted = false;

  const runCounter = () => {
    statNumbers.forEach(stat => {
      const target = +stat.getAttribute('data-target');
      const suffix = stat.getAttribute('data-suffix') || '+';
      const duration = 1800;
      const stepTime = 20;
      const totalSteps = duration / stepTime;
      const increment = target / totalSteps;
      let current = 0;

      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          stat.innerHTML = `${target}<span class="plus">${suffix}</span>`;
          clearInterval(timer);
        } else {
          stat.innerHTML = `${Math.floor(current)}<span class="plus">${suffix}</span>`;
        }
      }, stepTime);
    });
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !hasCounted) {
        hasCounted = true;
        runCounter();
      }
    });
  }, { threshold: 0.3 });

  const statsSection = document.querySelector('.stats-strip');
  if (statsSection) {
    observer.observe(statsSection);
  }

  // Profile counters retain final values with JS disabled or reduced motion.
  const profileSection = document.querySelector('.profile-experience');
  if (profileSection && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const counters = [...profileSection.querySelectorAll('[data-profile-target]')];
    const counterObserver = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      counterObserver.disconnect();
      const start = performance.now();
      const animate = now => {
        const t = Math.min((now - start) / 1400, 1);
        counters.forEach(el => { el.textContent = String(Math.round(Number(el.dataset.profileTarget) * (1 - Math.pow(1 - t, 3)))); });
        if (t < 1) requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
    }, { threshold: 0.15 });
    counterObserver.observe(profileSection);
  }

  // --- 7. Modal Open & Close ---
  const modal = document.querySelector('#quoteModal');
  if (modal) {
    const closeModalButton = modal.querySelector('.modal-close-btn');
    let returnFocus;

    const closeModal = () => {
      modal.classList.remove('open');
      document.body.style.overflow = '';
      // Portfolio loading can replace the card that opened the dialog.
      const focusTarget = returnFocus?.isConnected ? returnFocus : document.querySelector('.filter-btn.active');
      focusTarget?.focus();
    };

    document.addEventListener('click', event => {
      const trigger = event.target.closest('.trigger-modal');
      if (!trigger) return;

      event.preventDefault();
      returnFocus = trigger;
      if (mobileDrawer?.contains(trigger)) {
        closeDrawer();
        returnFocus = mobileToggle;
      }

      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      closeModalButton.focus({ preventScroll: true });
    });

    closeModalButton.addEventListener('click', closeModal);
    modal.addEventListener('click', event => {
      if (event.target === modal) closeModal();
    });

    document.addEventListener('keydown', event => {
      if (!modal.classList.contains('open')) return;
      if (event.key === 'Escape') {
        closeModal();
        return;
      }
      if (event.key !== 'Tab') return;

      const controls = [...modal.querySelectorAll('button, a[href], input, textarea')]
        .filter(control => !control.disabled && control.getClientRects().length);
      const first = controls[0];
      const last = controls[controls.length - 1];
      const focused = document.activeElement;
      if (!modal.contains(focused) || focused === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    });
  }

  // Project enquiry forms - Direct transmission to Stratum Engineering official email
  const enquiryForms = [...document.querySelectorAll('form.project-form')];

  // Configurable email dispatch endpoints (Formspree / Web3Forms / Google Apps Script)
  const STRATUM_MAIL_CONFIG = {
    recipientEmail: 'info@stratumengineerings.com',
    // Set your Formspree Form ID or Google Apps Script URL here for 1-click serverless dispatch:
    formspreeEndpoint: '', // e.g., 'https://formspree.io/f/YOUR_FORM_ID'
    web3FormsKey: '',      // e.g., 'YOUR_ACCESS_KEY'
    googleAppsScriptUrl: '' // e.g., 'https://script.google.com/macros/s/.../exec'
  };

  enquiryForms.forEach(form => {
    // Ensure form is always visible and submit button is enabled on all hosts
    form.removeAttribute('hidden');
    form.style.display = 'block';
    const submitButton = form.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = false;
    const status = form.querySelector('.inquiry-status');

    form.addEventListener('submit', async event => {
      event.preventDefault();
      const fields = new FormData(form);
      const name = (fields.get('name') || '').toString().trim();
      const email = (fields.get('email') || '').toString().trim();
      const firm = (fields.get('firm') || '').toString().trim();
      const phone = (fields.get('phone') || '').toString().trim();
      const location = (fields.get('location') || '').toString().trim();
      const buildingType = (fields.get('building_type') || '').toString().trim();
      const services = fields.getAll('service');
      const details = (fields.get('details') || '').toString().trim();

      if (!name || !email) {
        if (status) {
          status.style.color = '#EF4444';
          status.textContent = 'Please fill in your name and email address.';
        }
        return;
      }

      const originalBtnText = submitButton ? submitButton.textContent : 'Send enquiry';
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = 'Sending to info@stratumengineerings.com…';
      }
      if (status) {
        status.style.color = '#FA6B05';
        status.textContent = 'Transmitting brief to info@stratumengineerings.com…';
      }

      const recipientEmail = STRATUM_MAIL_CONFIG.recipientEmail;
      const projectSubject = `Stratum Project Enquiry - ${name}${firm ? ` (${firm})` : ''}`;

      const emailPayload = {
        _subject: projectSubject,
        _template: 'table',
        _captcha: 'false',
        _replyto: email,
        name: name,
        email: email,
        phone: phone || 'Not provided',
        firm: firm || 'Not provided',
        location: location || 'Not specified',
        building_type: buildingType || 'Not specified',
        services: services.length ? services.join(', ') : 'General Consultation',
        details: details || 'N/A',
        'Submitted At': new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
      };

      let sent = false;

      // 1. Try Configured Dedicated Endpoint (Formspree / Google Apps Script)
      const primaryEndpoint = STRATUM_MAIL_CONFIG.formspreeEndpoint || STRATUM_MAIL_CONFIG.googleAppsScriptUrl;
      if (primaryEndpoint) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 6000);
          const res = await fetch(primaryEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(emailPayload),
            signal: controller.signal
          });
          clearTimeout(timeoutId);
          if (res.ok) sent = true;
        } catch (e) {
          console.warn('Primary form endpoint error:', e);
        }
      }

      // 2. Try Web3Forms if key configured
      if (!sent && STRATUM_MAIL_CONFIG.web3FormsKey) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 6000);
          const res = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({ access_key: STRATUM_MAIL_CONFIG.web3FormsKey, ...emailPayload }),
            signal: controller.signal
          });
          clearTimeout(timeoutId);
          if (res.ok) sent = true;
        } catch (e) {
          console.warn('Web3Forms error:', e);
        }
      }

      // 3. Fallback: FormSubmit with strict 4.5s timeout (prevents hanging)
      if (!sent) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 4500);
          const formSubmitRes = await fetch(`https://formsubmit.co/ajax/${recipientEmail}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify(emailPayload),
            signal: controller.signal
          });
          clearTimeout(timeoutId);
          if (formSubmitRes.ok) {
            const data = await formSubmitRes.json().catch(() => ({}));
            if (data.success === true || data.success === 'true' || (data.message && data.message.toLowerCase().includes('success'))) {
              sent = true;
            }
          }
        } catch (err) {
          console.warn('FormSubmit AJAX attempt timed out or failed:', err);
        }
      }

      // 4. Dual-save to local server API if running on Node
      try {
        await fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            email,
            phone,
            firm,
            details: `Building: ${buildingType} | Loc: ${location} | Services: ${services.join(', ')}\n\n${details}`,
            type: 'Consultation'
          })
        });
      } catch (_) {}

      // URLs for multiple delivery channels
      const mailSubject = encodeURIComponent(projectSubject);
      const mailBody = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\nCompany: ${firm || 'N/A'}\nLocation: ${location || 'N/A'}\nBuilding Type: ${buildingType || 'N/A'}\nServices: ${services.join(', ') || 'General Consultation'}\n\nProject Brief:\n${details}`
      );
      const mailtoUrl = `mailto:${recipientEmail}?subject=${mailSubject}&body=${mailBody}`;
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${recipientEmail}&su=${mailSubject}&body=${mailBody}`;
      const whatsappMsg = `*Stratum MEP Project Enquiry*\n\n` +
        `*Name:* ${name}\n` +
        `*Email:* ${email}\n` +
        `*Phone:* ${phone || 'Not provided'}\n` +
        `*Company:* ${firm || 'Not provided'}\n` +
        `*Location:* ${location || 'Not specified'}\n` +
        `*Building Type:* ${buildingType || 'Not specified'}\n` +
        `*Services:* ${services.join(', ') || 'General Consultation'}\n\n` +
        `*Project Brief:*\n${details}`;
      const whatsappUrl = `https://wa.me/919099855212?text=${encodeURIComponent(whatsappMsg)}`;

      if (sent) {
        form.reset();
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = 'Enquiry Sent Successfully ✓';
          submitButton.style.background = '#10B981';
          submitButton.style.borderColor = '#10B981';
          submitButton.style.color = '#FFFFFF';
        }
        if (status) {
          status.style.color = '#34D399';
          status.innerHTML = `
            <div style="background:rgba(16,185,129,0.12); border:1px solid rgba(16,185,129,0.4); border-radius:8px; padding:16px; margin-top:14px; text-align:left;">
              <div style="font-weight:700; font-size:14px; margin-bottom:6px; color:#34D399;">✓ Thank you, ${name}! Your enquiry has been sent.</div>
              <p style="color:#D1D5DB; font-size:12.5px; line-height:1.5; margin:0;">
                Our engineering team has received your project brief at <strong>${recipientEmail}</strong>. We will review your requirements and respond promptly.
              </p>
            </div>`;
        }
      } else {
        // Attempt direct mailto invocation so client mail opens with pre-filled content
        try {
          const mailLink = document.createElement('a');
          mailLink.href = mailtoUrl;
          mailLink.style.display = 'none';
          document.body.appendChild(mailLink);
          mailLink.click();
          setTimeout(() => mailLink.remove(), 200);
        } catch (_) {}

        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = originalBtnText;
        }
        if (status) {
          status.innerHTML = `
            <div style="background:rgba(250,107,5,0.08); border:1px solid rgba(250,107,5,0.3); border-radius:10px; padding:18px; margin-top:16px; text-align:left;">
              <div style="color:var(--color-copper); font-weight:700; font-size:14px; margin-bottom:8px;">
                Direct Email Dispatch to ${recipientEmail}
              </div>
              <p style="color:#D4D4D8; font-size:13px; line-height:1.5; margin:0 0 14px 0;">
                Your project brief has been formatted. Click below to deliver it directly to our engineering team at <strong>${recipientEmail}</strong>:
              </p>
              <div style="display:flex; flex-wrap:wrap; gap:10px;">
                <a href="${mailtoUrl}" style="display:inline-flex; align-items:center; gap:6px; background:#FA6B05; color:#FFFFFF; font-weight:700; font-size:13px; padding:10px 18px; border-radius:9999px; text-decoration:none;">
                  <span>✉️ Send Direct Email</span>
                </a>
                <a href="${gmailUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-flex; align-items:center; gap:6px; background:#EA4335; color:#FFFFFF; font-weight:700; font-size:13px; padding:10px 18px; border-radius:9999px; text-decoration:none;">
                  <span>✉️ Open in Gmail</span>
                </a>
                <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-flex; align-items:center; gap:6px; background:#25D366; color:#FFFFFF; font-weight:700; font-size:13px; padding:10px 18px; border-radius:9999px; text-decoration:none;">
                  <span>💬 Send via WhatsApp</span>
                </a>
              </div>
            </div>`;
        }
      }
    });
  });

  // --- 10. Dynamic Portfolio Hydration & Gallery Lightbox ---
  const portfolioGrid = document.querySelector('.portfolio-grid');
  const rosterList = document.querySelector('.project-roster-list');

  if (portfolioGrid) {
    // A public, project-only catalogue avoids exposing unrelated server configuration.
    // If an API is available, keep its edits and supplement with the profile register.
    const readProjects = url => fetch(url).then(res => {
      if (!res.ok) throw new Error('Project catalogue unavailable');
      return res.json();
    }).then(value => Array.isArray(value) ? value : []).catch(() => []);
    Promise.all([readProjects('/api/projects'), readProjects('data/profile-projects.json')])
      .then(([apiProjects, profileProjects]) => {
        const merged = new Map(profileProjects.map(p => [p.id, p]));
        apiProjects.forEach(p => {
          const profile = merged.get(p.id);
          merged.set(p.id, profile ? { ...profile, ...p, client: profile.client, profileEntries: profile.profileEntries, projectCount: profile.projectCount } : p);
        });
        const projects = [...merged.values()];
        if (Array.isArray(projects) && projects.length > 0) {
          const photoProjects = projects.filter(p => p.hasPhotos !== false && p.image);
          const listProjects = projects.filter(p => p.hasPhotos === false || !p.image);

          if (photoProjects.length > 0) {
            portfolioGrid.innerHTML = photoProjects.map((p, idx) => {
              const tags = Array.isArray(p.tags) ? p.tags : [];
              const gallery = Array.isArray(p.gallery) && p.gallery.length > 0
                ? p.gallery
                : [{ src: p.image, caption: p.title }];
              const photoCount = gallery.length;
              const numLabel = String(p.portfolioNo || idx + 1).padStart(2, '0');
              const galleryAttr = escapeHtml(JSON.stringify(gallery));
              return `
                <div class="portfolio-card" data-category="${escapeHtml(p.category || 'residential')}" data-project-count="${Number(p.projectCount) || 1}" data-project-title="${escapeHtml(p.title)}" data-project-location="${escapeHtml(p.location || 'India')}" data-gallery="${galleryAttr}">
                  <div class="portfolio-img-box has-gallery">
                    <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" loading="lazy">
                    <span class="portfolio-tag-overlay">${escapeHtml(p.sector || p.category || 'Engineering')}</span>
                    <span class="portfolio-photo-count">
                      <svg viewBox="0 0 24 24"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>
                      <span>${photoCount} ${photoCount === 1 ? 'Photo' : 'Photos'}</span>
                    </span>
                    <div class="portfolio-location-tag">
                      <svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
                      <span>${escapeHtml(p.location || 'India')}</span>
                    </div>
                  </div>
                  <div class="portfolio-details">
                    <div class="portfolio-header-area">
                      <div class="portfolio-subloc">
                        <svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
                        <span>Portfolio #${numLabel} &bull; ${escapeHtml(p.location || 'India')}</span>
                      </div>
                      <h3>${escapeHtml(p.title)}</h3>
                      ${profileMetadata(p)}
                    </div>
                    <p>${escapeHtml(p.description)}</p>
                    <div class="project-meta-chips">
                      ${tags.map(t => `<span class="meta-chip">${escapeHtml(t)}</span>`).join('')}
                    </div>
                    <div class="portfolio-card-actions">
                      <button type="button" class="btn-gallery trigger-gallery">View ${photoCount === 1 ? 'Photo' : 'Photos'} (${photoCount})</button>
                      <button type="button" class="btn btn-outline trigger-modal">Enquire &rarr;</button>
                    </div>
                  </div>
                </div>
              `;
            }).join('');
          }

          if (rosterList && listProjects.length > 0) {
            rosterList.innerHTML = listProjects.map((p, idx) => {
              const tags = Array.isArray(p.tags) ? p.tags : [];
              const numLabel = String(p.portfolioNo || idx + 1).padStart(2, '0');
              const isHealthcare = (p.category || '').toLowerCase() === 'healthcare';
              const iconSvg = isHealthcare
                ? '<svg viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-1.99.9-1.99 2L3 19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4z"/></svg>'
                : '<svg viewBox="0 0 24 24"><path d="M4 10v7h3v-7H4zm6 0v7h3v-7h-3zM2 22h19v-3H2v3zm14-12v7h3v-7h-3zm-4.5-9L2 6v2h19V6l-9.5-5z"/></svg>';
              return `
                <article class="project-roster-item" data-category="${escapeHtml(p.category || 'healthcare')}" data-project-count="${Number(p.projectCount) || 1}">
                  <div class="roster-badge-col">
                    <div class="roster-icon-box" aria-hidden="true">${iconSvg}</div>
                    <span class="roster-ref-no">#${numLabel}</span>
                  </div>
                  <div class="roster-main-col">
                    <div class="roster-top-meta">
                      <span class="roster-sector-pill">${escapeHtml(p.sector || p.category || 'Engineering')}</span>
                      <span class="roster-location">
                        <svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
                        ${escapeHtml(p.location || 'India')}
                      </span>
                    </div>
                    <h3 class="roster-title">${escapeHtml(p.title)}</h3>
                    ${profileMetadata(p)}
                    <p class="roster-desc">${escapeHtml(p.description)}</p>
                    <div class="roster-tags">
                      ${tags.map(t => `<span class="meta-chip">${escapeHtml(t)}</span>`).join('')}
                    </div>
                  </div>
                  <div class="roster-actions-col">
                    <button type="button" class="btn btn-outline trigger-modal">Discuss similar project &rarr;</button>
                  </div>
                </article>
              `;
            }).join('');
          }

          const activeFilterBtn = document.querySelector('.filter-btn.active');
          if (activeFilterBtn) {
            applyPortfolioFilter(activeFilterBtn.getAttribute('data-filter') || 'all');
          }
        }
      })
      .catch(() => console.log('Serving default portfolio view'));
  }

  // Interactive Project Photo Gallery Lightbox
  const galleryModal = document.getElementById('projectGalleryLightbox');
  if (galleryModal) {
    const galleryTitle = document.getElementById('galleryLightboxTitle');
    const galleryMeta = document.getElementById('galleryLightboxMeta');
    const galleryMainImg = document.getElementById('galleryMainImage');
    const galleryCaption = document.getElementById('galleryCaptionText');
    const galleryCounter = document.getElementById('galleryCounterText');
    const galleryThumbs = document.getElementById('galleryThumbs');
    const galleryCloseBtn = document.getElementById('galleryLightboxClose');
    const galleryPrevBtn = document.getElementById('galleryPrevBtn');
    const galleryNextBtn = document.getElementById('galleryNextBtn');

    let currentPhotos = [];
    let currentIndex = 0;

    function renderGallerySlide(index) {
      if (!currentPhotos.length) return;
      currentIndex = (index + currentPhotos.length) % currentPhotos.length;
      const item = currentPhotos[currentIndex];
      galleryMainImg.src = item.src;
      galleryMainImg.alt = `${galleryTitle.textContent} - ${item.caption || ''}`;
      galleryCaption.textContent = item.caption || '';
      galleryCounter.textContent = `${currentIndex + 1} / ${currentPhotos.length}`;

      const hasMulti = currentPhotos.length > 1;
      galleryPrevBtn.style.display = hasMulti ? 'inline-flex' : 'none';
      galleryNextBtn.style.display = hasMulti ? 'inline-flex' : 'none';
      galleryThumbs.style.display = hasMulti ? 'flex' : 'none';

      galleryThumbs.querySelectorAll('.gallery-thumb-btn').forEach((btn, i) => {
        btn.classList.toggle('is-active', i === currentIndex);
        if (i === currentIndex) {
          btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      });
    }

    function openProjectGallery(photos, title, location) {
      if (!Array.isArray(photos) || !photos.length) return;
      currentPhotos = photos;
      galleryTitle.textContent = title || 'Project Photos';
      galleryMeta.textContent = location ? `${location} \u2022 ${photos.length} Photo${photos.length === 1 ? '' : 's'}` : '';

      galleryThumbs.innerHTML = photos.map((p, i) => `
        <button type="button" class="gallery-thumb-btn${i === 0 ? ' is-active' : ''}" data-thumb-index="${i}" aria-label="View photo ${i + 1}: ${escapeHtml(p.caption || '')}">
          <img src="${escapeHtml(p.src)}" alt="${escapeHtml(p.caption || '')}" loading="lazy">
        </button>
      `).join('');

      renderGallerySlide(0);
      galleryModal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      galleryCloseBtn.focus({ preventScroll: true });
    }

    function closeProjectGallery() {
      galleryModal.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    document.addEventListener('click', event => {
      const trigger = event.target.closest('.trigger-gallery, .portfolio-img-box.has-gallery');
      if (!trigger) return;
      const card = trigger.closest('.portfolio-card');
      if (!card) return;

      event.preventDefault();
      try {
        const photos = JSON.parse(card.getAttribute('data-gallery') || '[]');
        const title = card.getAttribute('data-project-title') || card.querySelector('h3')?.textContent || 'Project Photos';
        const location = card.getAttribute('data-project-location') || '';
        openProjectGallery(photos, title, location);
      } catch (e) {}
    });

    galleryThumbs.addEventListener('click', event => {
      const thumb = event.target.closest('.gallery-thumb-btn');
      if (!thumb) return;
      renderGallerySlide(Number(thumb.getAttribute('data-thumb-index') || 0));
    });

    galleryPrevBtn.addEventListener('click', () => renderGallerySlide(currentIndex - 1));
    galleryNextBtn.addEventListener('click', () => renderGallerySlide(currentIndex + 1));
    galleryCloseBtn.addEventListener('click', closeProjectGallery);
    galleryModal.addEventListener('click', event => {
      if (event.target === galleryModal) closeProjectGallery();
    });

    document.addEventListener('keydown', event => {
      if (!galleryModal.classList.contains('is-open')) return;
      if (event.key === 'Escape') closeProjectGallery();
      else if (event.key === 'ArrowLeft') renderGallerySlide(currentIndex - 1);
      else if (event.key === 'ArrowRight') renderGallerySlide(currentIndex + 1);
    });
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // --- 11. Modern Architectural Scroll-Driven Reveals ---
  const revealTargets = document.querySelectorAll(
    '.section-headline, .section-eyebrow, .services-header-split, .highlight-box, ' +
    '.discipline-card, .drawing-sheet-card, .software-cresto-card, .why-pill-badge, ' +
    '.project-cresto-card, .portfolio-card, .testimonials-three-grid, .testimonials-reviews-grid, ' +
    '.testimonial-card-cresto, .industry-pill, ' +
    '.process-cresto-row, .step-card, .blog-four-grid, .faq-item, .cta-cresto-banner, ' +
    '.inquiry-grid, .value-prop-visual, .value-prop-content, .subpage-card, .stepper-step'
  );

  if ('IntersectionObserver' in window && revealTargets.length > 0) {
    revealTargets.forEach(el => el.classList.add('reveal-on-scroll'));

    const scrollObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.06
    });

    revealTargets.forEach(el => scrollObserver.observe(el));
  }

  // --- 12. Dynamic Architectural Stepper Controller ---
  const dynamicStepper = document.getElementById('dynamicStepper');
  if (dynamicStepper) {
    const steps = dynamicStepper.querySelectorAll('.stepper-step');
    const detailBadge = document.getElementById('stepperDetailBadge');
    const detailBody = document.getElementById('stepperDetailBody');
    const counter = document.getElementById('stepperCounter');
    const prevBtn = document.getElementById('stepperPrevBtn');
    const nextBtn = document.getElementById('stepperNextBtn');

    const phaseData = [
      {
        phase: 'PHASE 01',
        title: 'Scope Definition & Statutory Scrutiny',
        badge: 'STAGE 01 &bull; INTAKE &amp; FEASIBILITY',
        summary: 'Reviewing architectural plans, structural grids, and statutory compliance standards before calculating equipment capacities.',
        tasks: [
          'Scrutiny of architectural CAD floor plans, elevations, and structural column grid spacing.',
          'Statutory compliance benchmark analysis adhering to NBC, IPC, IS standards, ASHRAE, and NFPA.',
          'Occupancy classification, diversity factors, and emergency egress routing.',
          'Establishment of the formal Design Basis Report (DBR) and project drawing register.'
        ],
        outputs: 'Design Basis Report (DBR), Spatial MEP Allocation Schematics, Milestones Schedule',
        formats: 'AutoCAD (.dwg), Searchable PDF (.pdf), Excel Schedules (.xlsx)',
        codes: 'NBC 2016 Part 4 & 8, IPC, IS Standards, ASHRAE, NFPA, ECBC',
        turnaround: '3 to 5 Business Days'
      },
      {
        phase: 'PHASE 02',
        title: 'Engineering Calculations & System Sizing',
        badge: 'STAGE 02 &bull; SIZING &amp; SPECIFICATIONS',
        summary: 'Rigorous engineering math sizing HVAC thermal loads, electrical transformers, hydro-pneumatic pumping, and fire hydraulic networks.',
        tasks: [
          'Room-by-room thermal cooling load calculation via ASHRAE RTS / HAP Carrier simulations.',
          'Electrical connected & maximum demand load sheets, transformer, DG backup, and busduct sizing.',
          'Hydro-pneumatic pumping head calculations, domestic/flushing storage tanks, and STP sizing.',
          'Preparation of single line diagrams (SLDs), equipment schedules, and schematic risers.'
        ],
        outputs: 'Heat Load Calculations, Electrical SLDs, Equipment Schedules, Plumbing Schematics',
        formats: 'AutoCAD (.dwg), Engineering Spreadsheets (.xlsx), Schematic PDF (.pdf)',
        codes: 'ASHRAE Fundamentals, IS Standards, NBC 2016 Part 9, CEA Norms, IPC',
        turnaround: '5 to 7 Business Days'
      },
      {
        phase: 'PHASE 03',
        title: 'Coordinate Layouts',
        badge: 'STAGE 03 &bull; INTEGRATED 2D MEP COORDINATION',
        summary: 'Prepare integrated 2D MEP coordination layouts for HVAC ducts, plumbing pipes, electrical cable trays, and fire-fighting services, ensuring proper routing, clearances, and coordination with architectural and structural drawings.',
        tasks: [
          'Preparation of integrated 2D MEP coordination layouts across HVAC, plumbing, electrical, and fire protection.',
          'Cross-trade composite MEP coordination drawings and clash elimination prior to site fabrication.',
          'Coordinated overlays aligned against structural column grids, drop beams, and architectural partitions.',
          'Shaft clearances, service riser allocation, and maintenance access verification.'
        ],
        outputs: 'Integrated 2D Layouts, MEP Coordination Drawings, Coordinated Overlays, Shaft Clearances',
        formats: 'AutoCAD (.dwg), High-Res Coordinated PDF (.pdf)',
        codes: 'NBC 2016 Coordination Guidelines, NFPA Standards, IS Standards, ASHRAE',
        turnaround: '7 to 10 Business Days'
      },
      {
        phase: 'PHASE 04',
        title: 'GFC Release & Statutory Approvals',
        badge: 'STAGE 04 &bull; GFC ISSUANCE &amp; TENDER',
        summary: 'Final issuance of Good For Construction (GFC) sets, sleeve cutout locations, statutory submission sets, and comprehensive BOQ.',
        tasks: [
          'Final release of Good For Construction (GFC) sheets with dimensioned sleeve & core-cut coordinates.',
          'Statutory submission sets formatted strictly adhering to NBC Part 4 Fire & Life Safety, Fire NOC, and national building bylaws.',
          'Preparation of itemized Bill of Quantities (BOQ) with unit rates and technical tender specifications.',
          'Site coordination handover and contractor technical RFI resolution support.'
        ],
        outputs: 'Stamped GFC Drawing Packages, Sleeve & Opening Cutout Drawings, Tender BOQ',
        formats: 'Stamped PDF Sets, High-Res AutoCAD (.dwg), Itemized BOQ (.xlsx)',
        codes: 'NBC 2016 Part 4 Fire & Life Safety, NFPA, IS Standards, National Building Bylaws',
        turnaround: 'Immediate Site Release & Handover'
      }
    ];

    let currentStep = 0;

    function renderStep(idx) {
      currentStep = idx;
      const data = phaseData[idx];

      // Update Step Classes and Connector Fill Bars
      steps.forEach((step, i) => {
        const fill = step.querySelector('.stepper-connector-fill');
        step.classList.remove('is-active', 'is-completed');
        if (i < idx) {
          step.classList.add('is-completed');
          if (fill) fill.style.width = '100%';
        } else if (i === idx) {
          step.classList.add('is-active');
          if (fill) fill.style.width = '100%';
        } else {
          if (fill) fill.style.width = '0%';
        }
      });

      // Update Panel Below
      if (detailBadge) {
        detailBadge.innerHTML = `<span style="width:8px;height:8px;border-radius:50%;background:var(--color-copper);display:inline-block;"></span> ${data.badge}`;
      }
      if (counter) {
        counter.textContent = `Phase ${idx + 1} of ${phaseData.length}`;
      }

      if (detailBody) {
        detailBody.innerHTML = `
          <div class="stepper-panel-grid">
            <div>
              <h3 class="stepper-panel-heading">${data.title}</h3>
              <p class="stepper-panel-summary">${data.summary}</p>
              <ul class="stepper-panel-tasks-list">
                ${data.tasks.map(t => `<li><span class="stepper-task-dot"></span><span>${t}</span></li>`).join('')}
              </ul>
            </div>
            <div>
              <div class="stepper-meta-card">
                <div class="stepper-meta-item">
                  <span class="stepper-meta-label">Primary Deliverables</span>
                  <span class="stepper-meta-value">${data.outputs}</span>
                </div>
                <div class="stepper-meta-item">
                  <span class="stepper-meta-label">File Formats Issued</span>
                  <span class="stepper-meta-value" style="font-family:var(--font-main);font-size:12px;color:#A1A1AA;">${data.formats}</span>
                </div>
                <div class="stepper-meta-item">
                  <span class="stepper-meta-label">Standards Applied</span>
                  <span class="stepper-meta-value" style="color:var(--color-copper);font-family:var(--font-main);font-size:11.5px;">${data.codes}</span>
                </div>
                <div class="stepper-meta-item">
                  <span class="stepper-meta-label">Typical Stage Duration</span>
                  <span class="stepper-meta-value">${data.turnaround}</span>
                </div>
              </div>
            </div>
          </div>
        `;
      }
    }

    // Hover & Click Handlers: Hovering instantly updates, and last hovered step remains shown below!
    steps.forEach((step, idx) => {
      step.addEventListener('mouseenter', () => {
        renderStep(idx);
      });
      step.addEventListener('click', () => {
        renderStep(idx);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const prev = (currentStep - 1 + phaseData.length) % phaseData.length;
        renderStep(prev);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const next = (currentStep + 1) % phaseData.length;
        renderStep(next);
      });
    }

    // Initial render: Step 01
    renderStep(0);
  }

  // --- 13. Reviews Horizontal Carousel & Continuous Auto-Scroll Controller ---
  const reviewsTrack = document.getElementById('reviewsSliderTrack');
  const reviewsWrapper = document.getElementById('reviewsCarouselWrap');
  const reviewDots = document.querySelectorAll('.review-dot');
  const reviewsPrevBtn = document.getElementById('reviewsPrevBtn');
  const reviewsNextBtn = document.getElementById('reviewsNextBtn');
  const testimonialsSection = document.getElementById('testimonials');

  if (reviewsTrack) {
    // Clone all child review cards to build an endless seamless infinite track
    const originalChildren = Array.from(reviewsTrack.children);
    const originalCount = originalChildren.length;
    originalChildren.forEach(card => {
      const clone = card.cloneNode(true);
      clone.classList.add('review-clone');
      clone.setAttribute('aria-hidden', 'true');
      reviewsTrack.appendChild(clone);
    });

    let isPaused = false;
    let isSectionInView = true;
    let isProgrammatic = false;
    let rafId = null;
    let resumeTimeout = null;
    const SPEED = 0.85; // px per frame (ultra-smooth ~50px/sec)

    function getHalfWidth() {
      return reviewsTrack.scrollWidth / 2;
    }

    function updateActiveDot() {
      if (!reviewDots.length || originalCount === 0) return;
      const halfWidth = getHalfWidth();
      if (!halfWidth) return;
      const normalizedScroll = reviewsTrack.scrollLeft % halfWidth;
      const activeIdx = Math.min(
        originalCount - 1,
        Math.floor((normalizedScroll / halfWidth) * originalCount)
      );
      reviewDots.forEach((dot, i) => {
        if (i === activeIdx) {
          dot.classList.add('is-active');
        } else {
          dot.classList.remove('is-active');
        }
      });
    }

    function loop() {
      if (!isPaused && isSectionInView && !isProgrammatic) {
        const halfWidth = getHalfWidth();
        reviewsTrack.scrollLeft += SPEED;

        // When first set finishes, seamlessly wrap back to start
        if (reviewsTrack.scrollLeft >= halfWidth) {
          reviewsTrack.scrollLeft -= halfWidth;
        }

        updateActiveDot();
      }
      rafId = requestAnimationFrame(loop);
    }

    // Start continuous infinite animation loop
    rafId = requestAnimationFrame(loop);

    // Hover handling: pause so user can comfortably read any review
    const container = reviewsWrapper || reviewsTrack;
    container.addEventListener('mouseenter', () => {
      isPaused = true;
    });

    container.addEventListener('mouseleave', () => {
      isPaused = false;
    });

    // Touch support for phones & tablets
    container.addEventListener('touchstart', () => {
      isPaused = true;
      clearTimeout(resumeTimeout);
    }, { passive: true });

    container.addEventListener('touchend', () => {
      resumeTimeout = setTimeout(() => {
        isPaused = false;
      }, 1000);
    }, { passive: true });

    // Arrow controls: smoothly step forward / backward by 1 card
    function getStepSize() {
      const firstSlide = reviewsTrack.querySelector('.review-slide');
      return (firstSlide ? firstSlide.offsetWidth : 350) + 24;
    }

    if (reviewsNextBtn) {
      reviewsNextBtn.addEventListener('click', () => {
        isProgrammatic = true;
        const halfWidth = getHalfWidth();
        let target = reviewsTrack.scrollLeft + getStepSize();
        if (target >= halfWidth) {
          reviewsTrack.scrollLeft -= halfWidth;
          target = reviewsTrack.scrollLeft + getStepSize();
        }
        reviewsTrack.scrollTo({ left: target, behavior: 'smooth' });
        setTimeout(() => {
          isProgrammatic = false;
        }, 450);
      });
    }

    if (reviewsPrevBtn) {
      reviewsPrevBtn.addEventListener('click', () => {
        isProgrammatic = true;
        const halfWidth = getHalfWidth();
        let target = reviewsTrack.scrollLeft - getStepSize();
        if (target < 0) {
          reviewsTrack.scrollLeft += halfWidth;
          target = reviewsTrack.scrollLeft - getStepSize();
        }
        reviewsTrack.scrollTo({ left: target, behavior: 'smooth' });
        setTimeout(() => {
          isProgrammatic = false;
        }, 450);
      });
    }

    // Interactive Dot Navigation
    reviewDots.forEach(dot => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.getAttribute('data-index'), 10);
        const halfWidth = getHalfWidth();
        const target = (idx / originalCount) * halfWidth;
        isProgrammatic = true;
        reviewsTrack.scrollTo({ left: target, behavior: 'smooth' });
        setTimeout(() => {
          isProgrammatic = false;
        }, 450);
      });
    });

    // Page visibility pause (saves CPU/battery when tab is inactive)
    document.addEventListener('visibilitychange', () => {
      isPaused = document.hidden;
    });

    // Viewport Intersection Observer: run only when section is in view
    if (testimonialsSection && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          isSectionInView = entry.isIntersecting;
        });
      }, { threshold: [0, 0.1] });
      observer.observe(testimonialsSection);
    }
  }

  // --- 14. Hero Scanner HUD Indicator Switcher (Phase-Locked to CSS Animation) ---
  const laserBeam = document.querySelector('.spotlight-laser-beam');
  const heroScanLabel = document.getElementById('heroScanLabel');
  const laserTagText = document.querySelector('.laser-tag-text');

  if (laserBeam && heroScanLabel) {
    let anim = null;
    const getAnim = () => {
      if (!anim && laserBeam.getAnimations) {
        const anims = laserBeam.getAnimations();
        if (anims.length > 0) anim = anims[0];
      }
      return anim;
    };

    let lastMode = '';
    const updateHUD = () => {
      const activeAnim = getAnim();
      let isDownSweep = true;
      if (activeAnim && typeof activeAnim.currentTime === 'number') {
        const cycle = activeAnim.currentTime % 6500;
        isDownSweep = cycle < 3250;
      } else {
        isDownSweep = (Date.now() % 6500) < 3250;
      }

      const currentMode = isDownSweep ? 'skeleton' : 'exterior';
      if (currentMode !== lastMode) {
        lastMode = currentMode;
        if (isDownSweep) {
          heroScanLabel.innerHTML = '<span class="hud-mode-dot" style="background:#00E5FF;box-shadow:0 0 8px #00E5FF;"></span><span>SCAN: MEP ENGINEERING SKELETON</span>';
          if (laserTagText) laserTagText.textContent = 'MEP SCAN ACTIVE';
        } else {
          heroScanLabel.innerHTML = '<span class="hud-mode-dot" style="background:var(--color-copper);box-shadow:0 0 8px var(--color-copper);"></span><span>SCAN: ARCHITECTURAL EXTERIOR</span>';
          if (laserTagText) laserTagText.textContent = 'EXTERIOR RESTORE';
        }
      }
    };

    setInterval(updateHUD, 100);
  }

  // --- 15. Dark / Light Mode Switcher with Circular Reveal Animation ---
  const applyTheme = (themeName, persist = true) => {
    const isLight = themeName === 'light';
    if (isLight) {
      document.documentElement.classList.add('light-theme');
      document.body.classList.add('light-theme');
      if (persist) { try { localStorage.setItem('stratum_theme', 'light'); } catch (e) {} }
    } else {
      document.documentElement.classList.remove('light-theme');
      document.body.classList.remove('light-theme');
      if (persist) { try { localStorage.setItem('stratum_theme', 'dark'); } catch (e) {} }
    }

    // Synchronize standalone logo images if any don't use dual classes
    const logos = document.querySelectorAll('img[src*="stratum-official-logo"]:not(.logo-dark):not(.logo-light)');
    logos.forEach(img => {
      const isBlack = img.src.includes('stratum-official-logo-black');
      if (isLight && !isBlack) {
        img.src = img.src.replace('stratum-official-logo.png', 'stratum-official-logo-black.png');
      } else if (!isLight && isBlack) {
        img.src = img.src.replace('stratum-official-logo-black.png', 'stratum-official-logo.png');
      }
    });

    // Update button accessibility labels
    document.querySelectorAll('.theme-toggle-btn, .drawer-theme-toggle-btn').forEach(btn => {
      const label = isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode';
      btn.setAttribute('title', label);
      btn.setAttribute('aria-label', label);
    });
  };

  const toggleThemeWithCircle = (event, triggerBtn) => {
    const isCurrentLight = document.documentElement.classList.contains('light-theme');
    const targetTheme = isCurrentLight ? 'dark' : 'light';

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;

    if (triggerBtn) {
      const rect = triggerBtn.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    } else if (event && typeof event.clientX === 'number' && event.clientX > 0) {
      x = event.clientX;
      y = event.clientY;
    }

    // 1. Trigger button animation & circular sonar pulse ("animation like a circle over there")
    if (triggerBtn) {
      triggerBtn.classList.add('theme-btn-animating');
      setTimeout(() => triggerBtn.classList.remove('theme-btn-animating'), 700);

      const sonar = document.createElement('span');
      sonar.className = 'theme-btn-sonar-ring';
      triggerBtn.appendChild(sonar);
      setTimeout(() => {
        if (sonar.parentNode) sonar.parentNode.removeChild(sonar);
      }, 700);
    }

    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    // 2. Visible glowing expanding circular shockwave wave ring
    const wave = document.createElement('div');
    wave.className = 'theme-circle-wave';
    wave.style.left = `${x}px`;
    wave.style.top = `${y}px`;
    document.body.appendChild(wave);

    requestAnimationFrame(() => {
      wave.style.width = `${endRadius * 2.2}px`;
      wave.style.height = `${endRadius * 2.2}px`;
      wave.style.opacity = '0';
    });
    setTimeout(() => {
      if (wave.parentNode) wave.parentNode.removeChild(wave);
    }, 750);

    // 3. Set CSS properties for CSS keyframes view-transition
    document.documentElement.style.setProperty('--circle-x', `${x}px`);
    document.documentElement.style.setProperty('--circle-y', `${y}px`);
    document.documentElement.style.setProperty('--circle-radius', `${endRadius}px`);

    // 4. View Transitions API execution
    const canViewTransition = typeof document.startViewTransition === 'function' &&
                              !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (canViewTransition) {
      try {
        const transition = document.startViewTransition(() => {
          applyTheme(targetTheme);
        });

        transition.ready.then(() => {
          try {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${endRadius}px at ${x}px ${y}px)`
                ]
              },
              {
                duration: 650,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)'
              }
            );
          } catch (e) {
            // CSS keyframe handles it in Safari / browsers without WAAPI pseudoElement
          }
        }).catch(() => {
          applyTheme(targetTheme);
        });
        return;
      } catch (err) {
        // Fall through to fallback
      }
    }

    // 5. Fallback circular ripple for browsers without View Transitions
    const ripple = document.createElement('div');
    ripple.className = 'theme-circle-ripple';
    ripple.style.background = targetTheme === 'light' ? '#FFFFFF' : '#0B0B0C';
    ripple.style.clipPath = `circle(0px at ${x}px ${y}px)`;
    document.body.appendChild(ripple);

    requestAnimationFrame(() => {
      ripple.style.clipPath = `circle(${endRadius}px at ${x}px ${y}px)`;
    });

    setTimeout(() => {
      applyTheme(targetTheme);
      setTimeout(() => {
        if (ripple.parentNode) ripple.parentNode.removeChild(ripple);
      }, 100);
    }, 450);
  };

  // Bind Header & Drawer Theme Toggle Buttons
  const themeToggleBtns = document.querySelectorAll('.theme-toggle-btn, .drawer-theme-toggle-btn');
  themeToggleBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      toggleThemeWithCircle(e, btn);
    });
  });

  // Synchronize the early page theme without saving a new preference.
  applyTheme(document.documentElement.classList.contains('light-theme') ? 'light' : 'dark', false);
});
