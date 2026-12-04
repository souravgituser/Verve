/**
 * VerveHealth — Interactive Header & Hero Banner Logic
 */
document.addEventListener("DOMContentLoaded", () => {
  initAnnouncementBar();
  initHeaderScrollAndMenus();
  initMobileDrawer();
  initHeroSlider();
  initCareCarousel();
  initAssistantWidget();
  initTrustCounters();
  initProgramsSlider();
  initTrackShowcase();
  initSpecialtyProducts();
  initHowItWorks();
  initPosterShopSlider();
  initJourneyScrollAndPillars();
  initReviewsBento();
  initFaqSection();
  initNewsletterForm();
  initFooterForm();
  initScrollChoreography();
  initRichMotionEffects();
});

/* --------------------------------------------------------------------------
   1. Dismissible Announcement Slider Bar
   -------------------------------------------------------------------------- */
function initAnnouncementBar() {
  const bar = document.getElementById("announcementBar");
  const textEl = document.getElementById("announcementText");
  const prevBtn = document.getElementById("announcementPrev");
  const nextBtn = document.getElementById("announcementNext");
  const closeBtn = document.getElementById("closeAnnouncement");
  if (!bar || !textEl || !closeBtn) return;

  const announcements = [
    {
      text: "Same-day virtual visits now open across all 50 states — Most major insurance accepted.",
      linkLabel: "Check coverage",
      href: "pricing.html",
    },
    {
      text: "Save up to 20% on quarterly GLP-1 & Vitality Rx plans with free discreet cold-pack shipping.",
      linkLabel: "Explore Rx plans",
      href: "products.html",
    },
    {
      text: "HSA & FSA cards welcome — Transparent monthly care with zero hidden clinic fees.",
      linkLabel: "See pricing FAQs",
      href: "pricing.html",
    },
  ];

  let idx = 0;
  let timer = null;

  const renderSlide = (nextIdx) => {
    idx = (nextIdx + announcements.length) % announcements.length;
    const item = announcements[idx];

    textEl.classList.add("is-sliding-out");
    window.setTimeout(() => {
      textEl.innerHTML = `${item.text}<a href="${item.href}" class="announcement-link">${item.linkLabel}</a>`;
      textEl.classList.remove("is-sliding-out");
      textEl.classList.add("is-sliding-in");
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          textEl.classList.remove("is-sliding-in");
        });
      });
    }, 180);
  };

  const startAutoSlide = () => {
    if (timer) window.clearInterval(timer);
    timer = window.setInterval(() => renderSlide(idx + 1), 4800);
  };

  const stopAutoSlide = () => {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
    }
  };

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      renderSlide(idx - 1);
      startAutoSlide();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      renderSlide(idx + 1);
      startAutoSlide();
    });
  }

  bar.addEventListener("mouseenter", stopAutoSlide);
  bar.addEventListener("mouseleave", startAutoSlide);
  bar.addEventListener("focusin", stopAutoSlide);
  bar.addEventListener("focusout", startAutoSlide);

  closeBtn.addEventListener("click", () => {
    stopAutoSlide();
    bar.classList.add("is-hidden");
  });

  startAutoSlide();
}

/* --------------------------------------------------------------------------
   2. Header Scroll State & Accessible Dropdown Menus
   -------------------------------------------------------------------------- */
function initHeaderScrollAndMenus() {
  const header = document.getElementById("siteHeader");
  const dropdownItems = Array.from(document.querySelectorAll(".nav-item.has-dropdown"));

  const updateScrollState = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };

  window.addEventListener("scroll", updateScrollState, { passive: true });
  updateScrollState();

  function closeAllDropdowns(exceptItem = null) {
    dropdownItems.forEach((item) => {
      if (item !== exceptItem) {
        item.classList.remove("is-open");
        const trigger = item.querySelector(".nav-trigger");
        if (trigger) trigger.setAttribute("aria-expanded", "false");
      }
    });
  }

  dropdownItems.forEach((item) => {
    const trigger = item.querySelector(".nav-trigger");
    if (!trigger) return;

    trigger.addEventListener("click", (event) => {
      event.stopPropagation();
      const willOpen = !item.classList.contains("is-open");
      closeAllDropdowns(item);
      item.classList.toggle("is-open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
    });
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".nav-item.has-dropdown")) {
      closeAllDropdowns();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeAllDropdowns();
    }
  });
}

/* --------------------------------------------------------------------------
   3. Mobile Navigation Drawer
   -------------------------------------------------------------------------- */
function initMobileDrawer() {
  const toggleBtn = document.getElementById("mobileMenuToggle");
  const drawer = document.getElementById("mobileDrawer");
  if (!toggleBtn || !drawer) return;

  const setDrawerState = (open) => {
    toggleBtn.setAttribute("aria-expanded", String(open));
    drawer.hidden = !open;
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = toggleBtn.getAttribute("aria-expanded") === "true";
    setDrawerState(!isOpen);
  });

  drawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setDrawerState(false));
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1080) {
      setDrawerState(false);
    }
  });
}

/* --------------------------------------------------------------------------
   3B. Hero Banner Slider with Segmented Progress Nav
   -------------------------------------------------------------------------- */
function initHeroSlider() {
  const hero = document.getElementById("heroBanner");
  const bgImages = Array.from(document.querySelectorAll(".hero-image[data-hero-bg]"));
  const headlineWrap = document.getElementById("heroHeadlineWrap");
  const kickerEl = document.getElementById("heroKickerText");
  const titleEl = document.getElementById("heroTitle");
  const subtitleEl = document.getElementById("heroSubtitle");
  const segments = Array.from(document.querySelectorAll(".hero-segment"));

  if (!hero || !bgImages.length || !segments.length || !titleEl || !subtitleEl) return;

  const slides = [
    {
      kicker: "Evidence-based virtual clinic",
      title: "CARE BUILT<br />AROUND YOU",
      subtitle:
        "Connect with a board-certified clinician in days, not months—with custom lab panels and prescriptions delivered to your door.",
    },
    {
      kicker: "Weight loss & metabolic Rx",
      title: "LASTING RESULTS<br />ON YOUR TERMS",
      subtitle:
        "Clinician-guided weekly GLP-1 injections and daily metabolic capsules tailored to your labs and real lifestyle.",
    },
    {
      kicker: "Private vitality & energy care",
      title: "FEEL LIKE<br />YOURSELF AGAIN",
      subtitle:
        "Discreet hormone, stamina, and sexual vitality protocols prescribed online and shipped straight to your home.",
    },
  ];

  const duration = 6000;
  let activeIndex = 0;
  let elapsed = 0;
  let lastTick = performance.now();
  let isPaused = false;
  let rafId = null;

  function applySlide(nextIdx) {
    activeIndex = (nextIdx + slides.length) % slides.length;
    elapsed = 0;
    lastTick = performance.now();

    bgImages.forEach((img, idx) => {
      img.classList.toggle("is-active", idx === activeIndex);
    });

    segments.forEach((seg, idx) => {
      const isCurrent = idx === activeIndex;
      seg.classList.toggle("is-active", isCurrent);
      seg.setAttribute("aria-selected", String(isCurrent));
      const fill = seg.querySelector(".hero-segment-fill");
      if (fill) {
        fill.style.transform = idx < activeIndex ? "scaleX(1)" : "scaleX(0)";
      }
    });

    const data = slides[activeIndex];
    if (headlineWrap) headlineWrap.classList.add("is-fading");
    window.setTimeout(() => {
      if (kickerEl) kickerEl.textContent = data.kicker;
      titleEl.innerHTML = data.title;
      subtitleEl.textContent = data.subtitle;
      if (headlineWrap) headlineWrap.classList.remove("is-fading");
    }, 170);
  }

  function tick(now) {
    const dt = now - lastTick;
    lastTick = now;

    if (!isPaused) {
      elapsed += dt;
      const progress = Math.min(1, elapsed / duration);
      const activeFill = segments[activeIndex]?.querySelector(".hero-segment-fill");
      if (activeFill) {
        activeFill.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      if (elapsed >= duration) {
        applySlide(activeIndex + 1);
      }
    }

    rafId = window.requestAnimationFrame(tick);
  }

  segments.forEach((seg) => {
    seg.addEventListener("click", () => {
      const idx = Number(seg.dataset.heroSlide);
      if (Number.isFinite(idx)) {
        applySlide(idx);
      }
    });
  });

  hero.addEventListener("mouseenter", () => {
    isPaused = true;
  });

  hero.addEventListener("mouseleave", () => {
    isPaused = false;
    lastTick = performance.now();
  });

  applySlide(0);
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    rafId = window.requestAnimationFrame(tick);
  } else {
    const firstFill = segments[0]?.querySelector(".hero-segment-fill");
    if (firstFill) firstFill.style.transform = "scaleX(1)";
  }
}

/* --------------------------------------------------------------------------
   4. Hero Care Plan Story Carousel
   -------------------------------------------------------------------------- */
function initCareCarousel() {
  const quoteEl = document.getElementById("careQuote");
  const gridEl = document.getElementById("careItemsGrid");
  const dotsEl = document.getElementById("careDots");
  const prevBtn = document.getElementById("prevSlide");
  const nextBtn = document.getElementById("nextSlide");

  if (!quoteEl || !gridEl || !dotsEl || !prevBtn || !nextBtn) return;

  const stories = [
    {
      quote: "“I finally had a doctor connect my fatigue, sleep, and lab results in a single visit.”",
      items: [
        {
          title: "Comprehensive Lab Panel",
          image: "assets/images/plan-labs.jpg",
          alt: "At-home comprehensive biomarker lab testing kit",
        },
        {
          title: "Daily Vitamin & Cortisol Drop",
          image: "assets/images/plan-supplement.jpg",
          alt: "Amber dropper bottle and daily supplement formulation",
        },
        {
          title: "1:1 Video Clinician Follow-Up",
          image: "assets/images/plan-consult.jpg",
          alt: "Doctor speaking with patient on a virtual video consultation",
        },
      ],
    },
    {
      quote: "“No waiting rooms or rushed 7-minute appointments—my care plan actually evolves with me.”",
      items: [
        {
          title: "Same-Day Virtual Consult",
          image: "assets/images/plan-consult.jpg",
          alt: "Doctor on a telehealth video screen",
        },
        {
          title: "Metabolic & Thyroid Check",
          image: "assets/images/plan-labs.jpg",
          alt: "Diagnostic lab panel box",
        },
        {
          title: "Targeted Micronutrient Rx",
          image: "assets/images/plan-supplement.jpg",
          alt: "Daily wellness supplement packaging",
        },
      ],
    },
    {
      quote: "“Everything from insurance verification to lab follow-up happened effortlessly from home.”",
      items: [
        {
          title: "Personalized Daily Support",
          image: "assets/images/plan-supplement.jpg",
          alt: "Daily wellness supplement formulation",
        },
        {
          title: "Dedicated Care Messaging",
          image: "assets/images/plan-consult.jpg",
          alt: "Telehealth clinician video visit",
        },
        {
          title: "Quarterly Progress Labs",
          image: "assets/images/plan-labs.jpg",
          alt: "Home lab screening kit",
        },
      ],
    },
  ];

  let activeIndex = 0;

  function renderDots() {
    dotsEl.innerHTML = "";
    stories.forEach((_, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `care-dot${idx === activeIndex ? " is-active" : ""}`;
      dot.setAttribute("aria-label", `Show care story ${idx + 1}`);
      dot.addEventListener("click", () => goToSlide(idx));
      dotsEl.appendChild(dot);
    });
  }

  function renderSlideContent(index) {
    const story = stories[index];
    quoteEl.textContent = story.quote;

    gridEl.innerHTML = story.items
      .map(
        (item) => `
          <article class="care-tile">
            <div class="care-tile-media">
              <img src="${item.image}" alt="${item.alt}" loading="eager" />
            </div>
            <h3 class="care-tile-title">${item.title}</h3>
          </article>
        `
      )
      .join("");

    renderDots();
  }

  function goToSlide(nextIndex) {
    activeIndex = (nextIndex + stories.length) % stories.length;
    quoteEl.classList.add("is-fading");
    gridEl.classList.add("is-fading");

    window.setTimeout(() => {
      renderSlideContent(activeIndex);
      quoteEl.classList.remove("is-fading");
      gridEl.classList.remove("is-fading");
    }, 160);
  }

  prevBtn.addEventListener("click", () => goToSlide(activeIndex - 1));
  nextBtn.addEventListener("click", () => goToSlide(activeIndex + 1));

  renderSlideContent(activeIndex);
}

/* --------------------------------------------------------------------------
   5. Floating Ask Verve Popover
   -------------------------------------------------------------------------- */
function initAssistantWidget() {
  const toggleBtn = document.getElementById("assistantToggle");
  const popover = document.getElementById("assistantPopover");
  const closeBtn = document.getElementById("closeAssistant");
  if (!toggleBtn || !popover || !closeBtn) return;

  const setOpen = (isOpen) => {
    popover.hidden = !isOpen;
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  };

  toggleBtn.addEventListener("click", () => {
    setOpen(popover.hidden);
  });

  closeBtn.addEventListener("click", () => setOpen(false));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !popover.hidden) {
      setOpen(false);
    }
  });
}

/* --------------------------------------------------------------------------
   6. Trust Strip Subtle Count-Up Animation
   -------------------------------------------------------------------------- */
function initTrustCounters() {
  const counters = Array.from(document.querySelectorAll("[data-count]"));
  if (!counters.length) return;

  const animateCount = (el) => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target) || el.dataset.animated === "true") return;
    el.dataset.animated = "true";

    const duration = 900;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = String(target);
      }
    };

    window.requestAnimationFrame(step);
  };

  if (!("IntersectionObserver" in window)) {
    counters.forEach(animateCount);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.25 }
  );

  counters.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   7. Care Programs Horizontal Slider
   -------------------------------------------------------------------------- */
function initProgramsSlider() {
  const track = document.getElementById("programsTrack");
  const prevBtn = document.getElementById("programsPrev");
  const nextBtn = document.getElementById("programsNext");
  if (!track || !prevBtn || !nextBtn) return;

  const getStepWidth = () => {
    const firstCard = track.querySelector(".program-card");
    if (!firstCard) return 380;
    const styles = window.getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap || "20") || 20;
    return firstCard.getBoundingClientRect().width + gap;
  };

  const updateControls = () => {
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const current = track.scrollLeft;

    prevBtn.disabled = current <= 4;
    nextBtn.disabled = current >= maxScroll - 4;
  };

  prevBtn.addEventListener("click", () => {
    track.scrollBy({ left: -getStepWidth(), behavior: "smooth" });
  });

  nextBtn.addEventListener("click", () => {
    track.scrollBy({ left: getStepWidth(), behavior: "smooth" });
  });

  track.addEventListener("scroll", updateControls, { passive: true });
  window.addEventListener("resize", updateControls);

  // Desktop mouse drag-to-scroll support + card click navigation
  let isDown = false;
  let hasDragged = false;
  let startX = 0;
  let startScroll = 0;

  track.addEventListener("mousedown", (event) => {
    if (event.target.closest("a, button")) return;
    isDown = true;
    hasDragged = false;
    startX = event.pageX;
    startScroll = track.scrollLeft;
    track.classList.add("is-dragging");
  });

  window.addEventListener("mouseup", () => {
    if (!isDown) return;
    isDown = false;
    track.classList.remove("is-dragging");
  });

  track.addEventListener("mousemove", (event) => {
    if (!isDown) return;
    if (Math.abs(event.pageX - startX) > 6) {
      hasDragged = true;
    }
    event.preventDefault();
    const walk = (event.pageX - startX) * 1.15;
    track.scrollLeft = startScroll - walk;
  });

  track.querySelectorAll(".program-card[data-blog-url]").forEach((card) => {
    card.addEventListener("click", (event) => {
      if (hasDragged || event.target.closest("a, button")) return;
      window.location.href = card.dataset.blogUrl;
    });
  });

  track.scrollLeft = 0;
  updateControls();
}

/* --------------------------------------------------------------------------
   8. Interactive Personalized Care Tracker Showcase
   -------------------------------------------------------------------------- */
function initTrackShowcase() {
  const tabs = Array.from(document.querySelectorAll(".track-tab"));
  const hudCard = document.querySelector(".hud-card");
  const labelEl = document.getElementById("hudLabel");
  const statusEl = document.getElementById("hudStatus");
  const metricEl = document.getElementById("hudMetric");
  const periodEl = document.getElementById("hudPeriod");
  const key1El = document.getElementById("hudKey1");
  const val1El = document.getElementById("hudVal1");
  const key2El = document.getElementById("hudKey2");
  const val2El = document.getElementById("hudVal2");
  const pathEl = document.getElementById("hudPath");
  const areaEl = document.getElementById("hudArea");
  const dotEl = document.getElementById("hudDot");

  if (!tabs.length || !hudCard || !labelEl || !metricEl) return;

  const tracks = {
    metabolic: {
      label: "Metabolic Progress",
      status: "Optimal",
      metric: "-18 lbs",
      period: "6 months",
      key1: "Monthly pace",
      val1: "-3.5 lbs avg",
      key2: "Next clinician review",
      val2: "May 28",
      path: "M4 14 C 46 14, 72 34, 114 40 C 140 44, 158 46, 172 47",
      area: "M4 14 C 46 14, 72 34, 114 40 C 140 44, 158 46, 172 47 L 172 60 L 4 60 Z",
      dotY: "47",
    },
    hormone: {
      label: "Hormone & Energy",
      status: "Balanced",
      metric: "+34%",
      period: "90-day score",
      key1: "Free thyroid & cortisol",
      val1: "In range",
      key2: "Follow-up lab panel",
      val2: "June 12",
      path: "M4 46 C 42 44, 78 30, 118 22 C 144 17, 160 15, 172 13",
      area: "M4 46 C 42 44, 78 30, 118 22 C 144 17, 160 15, 172 13 L 172 60 L 4 60 Z",
      dotY: "13",
    },
    sleep: {
      label: "Sleep Recovery",
      status: "Steady",
      metric: "7h 48m",
      period: "14-day avg",
      key1: "Deep sleep gain",
      val1: "+42 min/night",
      key2: "Rx adjustment check",
      val2: "May 30",
      path: "M4 42 C 44 38, 80 28, 116 24 C 144 21, 160 19, 172 17",
      area: "M4 42 C 44 38, 80 28, 116 24 C 144 21, 160 19, 172 17 L 172 60 L 4 60 Z",
      dotY: "17",
    },
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const data = tracks[tab.dataset.track];
      if (!data) return;

      tabs.forEach((btn) => {
        const isSelected = btn === tab;
        btn.classList.toggle("is-active", isSelected);
        btn.setAttribute("aria-selected", String(isSelected));
      });

      hudCard.classList.add("is-updating");
      window.setTimeout(() => {
        labelEl.textContent = data.label;
        statusEl.textContent = data.status;
        metricEl.textContent = data.metric;
        periodEl.textContent = data.period;
        key1El.textContent = data.key1;
        val1El.textContent = data.val1;
        key2El.textContent = data.key2;
        val2El.textContent = data.val2;
        if (pathEl) pathEl.setAttribute("d", data.path);
        if (areaEl) areaEl.setAttribute("d", data.area);
        if (dotEl) dotEl.setAttribute("cy", data.dotY);
        animateSvgPathDraw(pathEl);
        hudCard.classList.remove("is-updating");
      }, 120);
    });
  });
}

/* --------------------------------------------------------------------------
   9. Weight Loss & Sexual Vitality Rx Product Explorer
   -------------------------------------------------------------------------- */
function initSpecialtyProducts() {
  const listEl = document.getElementById("rxSelectorList");
  const detailCard = document.getElementById("rxDetailCard");
  const categoryChip = document.getElementById("rxCategoryChip");
  const imageEl = document.getElementById("rxProductImage");
  const titleEl = document.getElementById("rxDetailTitle");
  const descEl = document.getElementById("rxDetailDesc");
  const specsEl = document.getElementById("rxSpecs");
  const priceEl = document.getElementById("rxPrice");
  const ctaBtn = document.getElementById("rxCtaBtn");
  const formatTabs = Array.from(document.querySelectorAll(".format-pill"));

  if (!listEl || !detailCard || !titleEl || !descEl || !specsEl) return;

  const icons = {
    "glp1-injection": `
      <svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M13.5 3.5l3 3M11 6l3 3-6.5 6.5H4.5v-3L11 6zM3.5 16.5L6 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    `,
    "metabolic-capsule": `
      <svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M10.4 3.2c.2 2.4 3.1 3.7 3.1 6.7a4.5 4.5 0 11-9 0c0-2 1.2-3.6 2.5-4.7-.1 1.4.8 2.2 1.7 2.2.8 0 1.4-.9 1.7-4.2z" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" />
      </svg>
    `,
    "lipo-b12-injection": `
      <svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M11 2.5L4.8 11h4.8l-.6 6.5L15.2 9h-4.8l.6-6.5z" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" />
      </svg>
    `,
    "vitality-capsule": `
      <svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M10 16.5s-6-3.8-6-8.2A3.5 3.5 0 0110 5.7a3.5 3.5 0 016 2.6c0 4.4-6 8.2-6 8.2z" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" />
        <path d="M7 10h1.6l1-2 1.3 4 1-2H13" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    `,
    "peptide-libido-injection": `
      <svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M10 3.2S5.2 8.6 5.2 12.1a4.8 4.8 0 009.6 0C14.8 8.6 10 3.2 10 3.2z" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" />
        <circle cx="8.5" cy="12.5" r="1" fill="currentColor" />
      </svg>
    `,
    "stamina-drive-capsule": `
      <svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M10 2.8l5.5 2.3v4.4c0 3.7-2.4 6.6-5.5 7.7-3.1-1.1-5.5-4-5.5-7.7V5.1L10 2.8z" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" />
        <path d="M7.6 10l1.6 1.6 3.3-3.3" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    `,
  };

  const products = [
    {
      id: "glp1-injection",
      category: "Weight Loss",
      format: "injection",
      formatLabel: "Injection",
      name: "GLP-1 Weekly Injection",
      shortMeta: "Weight Loss · Weekly Injection",
      title: "Lose weight with weekly GLP-1 precision",
      desc: "Clinician-prescribed once-weekly metabolic injection engineered to quiet food noise, steady glucose, and support lasting fat reduction.",
      image: "assets/images/product-injection.jpg",
      imageAlt: "Precision weekly metabolic injection vial and dosing pen",
      specs: ["1x Weekly Micro-Dose", "30-Day Cold-Pack Kit", "Unlimited Clinician Check-Ins"],
      price: "From $129/mo",
      ctaText: "Start weight consult →",
    },
    {
      id: "metabolic-capsule",
      category: "Weight Loss",
      format: "capsule",
      formatLabel: "Capsule",
      name: "Metabolic Burn Capsules",
      shortMeta: "Weight Loss · Daily Capsule",
      title: "Needle-free daily appetite & metabolic capsules",
      desc: "Prescription oral weight-management capsules formulated to curb late-night cravings, elevate resting energy, and fit effortlessly into your morning routine.",
      image: "assets/images/product-capsule.jpg",
      imageAlt: "Matte dark-pine prescription weight management capsule bottle",
      specs: ["Daily Oral Capsule", "Zero Needles Required", "Lab Progress Included"],
      price: "From $79/mo",
      ctaText: "Start weight consult →",
    },
    {
      id: "lipo-b12-injection",
      category: "Weight Loss",
      format: "injection",
      formatLabel: "Injection",
      name: "Lipotropic B12 Injection",
      shortMeta: "Weight Loss · Energy Injection",
      title: "Accelerate fat metabolism & cellular energy",
      desc: "Targeted MIC amino acids paired with methylcobalamin B12 to support liver fat processing, workout recovery, and clean daily stamina.",
      image: "assets/images/product-b12-injection.jpg",
      imageAlt: "Verve B12 Lipo metabolic injection vial and syringe",
      specs: ["2x Weekly Support", "MIC + Vitamin B12", "Fast Discreet Shipping"],
      price: "From $89/mo",
      ctaText: "Start metabolic consult →",
    },
    {
      id: "vitality-capsule",
      category: "Sex Booster",
      format: "capsule",
      formatLabel: "Capsule",
      name: "Vitality Booster Capsules",
      shortMeta: "Sexual Health · Oral Capsule",
      title: "Confidence & performance on your schedule",
      desc: "Fast-acting or daily physician-prescribed sexual booster capsules supporting peak blood flow, endurance, and spontaneous readiness without clinic visits.",
      image: "assets/images/product-vitality-capsule.jpg",
      imageAlt: "Verve Vitality Rx capsule jar and capsules",
      specs: ["On-Demand or Daily", "30-Min Rapid Onset", "Discreet Unmarked Box"],
      price: "From $49/mo",
      ctaText: "Start private consult →",
    },
    {
      id: "peptide-libido-injection",
      category: "Sex Booster",
      format: "injection",
      formatLabel: "Injection",
      name: "Peptide Libido Injection",
      shortMeta: "Sexual Health · Peptide Injection",
      title: "Direct pathway arousal & drive peptide",
      desc: "Micro-dosed clinical peptide injection tailored for men and women seeking enhanced desire, heightened responsiveness, and reliable vitality.",
      image: "assets/images/product-peptide-injection.jpg",
      imageAlt: "Verve Peptide Libido Rx clinical kit",
      specs: ["Micro-Dosed Peptide", "For Men & Women", "Private MD Review"],
      price: "From $119/mo",
      ctaText: "Start private consult →",
    },
    {
      id: "stamina-drive-capsule",
      category: "Sex Booster",
      format: "capsule",
      formatLabel: "Capsule",
      name: "Hormone & Stamina Capsules",
      shortMeta: "Sexual Health · Daily Capsule",
      title: "Restore natural drive, vigor & stamina",
      desc: "Daily prescription-grade vitality capsule protocol designed to support healthy testosterone balance, mood, and sustained intimate performance.",
      image: "assets/images/product-stamina-capsule.jpg",
      imageAlt: "Verve Stamina Rx daily capsule bottle",
      specs: ["Daily Morning Capsule", "Hormone Lab Option", "Ongoing MD Adjustments"],
      price: "From $69/mo",
      ctaText: "Start private consult →",
    },
  ];

  let activeFormat = "all";
  let activeId = products[0].id;

  function getFilteredProducts() {
    return activeFormat === "all"
      ? products
      : products.filter((item) => item.format === activeFormat);
  }

  function renderDetail(product) {
    detailCard.classList.add("is-switching");
    window.setTimeout(() => {
      if (categoryChip) categoryChip.textContent = `${product.category} · ${product.formatLabel}`;
      if (imageEl) {
        imageEl.src = product.image;
        imageEl.alt = product.imageAlt;
      }
      titleEl.textContent = product.title;
      descEl.textContent = product.desc;
      specsEl.innerHTML = product.specs
        .map((spec) => `<span class="rx-spec-chip">${spec}</span>`)
        .join("");
      if (priceEl) priceEl.textContent = product.price;
      if (ctaBtn) ctaBtn.textContent = product.ctaText;
      detailCard.classList.remove("is-switching");
    }, 110);
  }

  function renderList() {
    const visible = getFilteredProducts();
    if (!visible.some((item) => item.id === activeId)) {
      activeId = visible[0].id;
    }

    listEl.innerHTML = visible
      .map((item) => {
        const isSelected = item.id === activeId;
        const icon = icons[item.id] || icons["glp1-injection"];
        return `
          <button
            type="button"
            class="rx-option${isSelected ? " is-active" : ""}"
            role="option"
            aria-selected="${isSelected}"
            data-product-id="${item.id}"
          >
            <span class="rx-option-left">
              <span class="rx-option-icon">${icon}</span>
              <span class="rx-option-text">
                <span class="rx-option-name">${item.name}</span>
                <span class="rx-option-meta">${item.shortMeta}</span>
              </span>
            </span>
            <span class="rx-option-arrow" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3.5 8h9m0 0L9 4.5M12.5 8L9 11.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
          </button>
        `;
      })
      .join("");

    listEl.querySelectorAll(".rx-option").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeId = btn.dataset.productId;
        const selected = products.find((item) => item.id === activeId);
        renderList();
        if (selected) renderDetail(selected);
      });
    });

    const activeProduct = products.find((item) => item.id === activeId);
    if (activeProduct) renderDetail(activeProduct);
  }

  formatTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeFormat = tab.dataset.format || "all";
      formatTabs.forEach((btn) => {
        const isCurrent = btn === tab;
        btn.classList.toggle("is-active", isCurrent);
        btn.setAttribute("aria-selected", String(isCurrent));
      });
      renderList();
    });
  });

  renderList();
}

/* --------------------------------------------------------------------------
   10. Portrait Clinical Product Cards Slider
   -------------------------------------------------------------------------- */
function initPosterShopSlider() {
  const track = document.getElementById("posterShopTrack");
  const prevBtn = document.getElementById("posterShopPrev");
  const nextBtn = document.getElementById("posterShopNext");
  if (!track || !prevBtn || !nextBtn) return;

  const getStep = () => {
    const card = track.querySelector(".poster-card");
    if (!card) return 308;
    const styles = window.getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap || "18") || 18;
    return card.getBoundingClientRect().width + gap;
  };

  const updateControls = () => {
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const current = track.scrollLeft;
    prevBtn.disabled = current <= 4;
    nextBtn.disabled = current >= maxScroll - 4;
  };

  prevBtn.addEventListener("click", () => {
    track.scrollBy({ left: -getStep(), behavior: "smooth" });
  });

  nextBtn.addEventListener("click", () => {
    track.scrollBy({ left: getStep(), behavior: "smooth" });
  });

  track.addEventListener("scroll", updateControls, { passive: true });
  window.addEventListener("resize", updateControls);

  let isDown = false;
  let startX = 0;
  let startScroll = 0;

  track.addEventListener("mousedown", (event) => {
    isDown = true;
    startX = event.pageX;
    startScroll = track.scrollLeft;
    track.classList.add("is-dragging");
  });

  window.addEventListener("mouseup", () => {
    if (!isDown) return;
    isDown = false;
    track.classList.remove("is-dragging");
  });

  track.addEventListener("mousemove", (event) => {
    if (!isDown) return;
    event.preventDefault();
    const walk = (event.pageX - startX) * 1.15;
    track.scrollLeft = startScroll - walk;
  });

  track.scrollLeft = 0;
  updateControls();
}

/* --------------------------------------------------------------------------
   11. Interactive 3-Step How Verve Works Section
   -------------------------------------------------------------------------- */
function initHowItWorks() {
  const steps = Array.from(document.querySelectorAll(".how-step"));
  const imageEl = document.getElementById("howWorksImage");
  const badgeTextEl = document.getElementById("howWorksBadgeText");
  if (!steps.length || !imageEl || !badgeTextEl) return;

  const stepMedia = [
    {
      src: "assets/images/card-hormone.jpg",
      alt: "Smiling VerveHealth member in warm natural window light",
      badge: "Step 01 · 5-Min Online Assessment",
    },
    {
      src: "assets/images/plan-consult.jpg",
      alt: "Board-certified doctor smiling during a virtual video consultation",
      badge: "Step 02 · Licensed Clinician Review",
    },
    {
      src: "assets/images/product-capsule.jpg",
      alt: "Verve Daily Rx prescription bottle packaged for doorstep delivery",
      badge: "Step 03 · Free Discreet Delivery",
    },
  ];

  function selectStep(index) {
    const media = stepMedia[index];
    if (!media) return;

    steps.forEach((stepEl, idx) => {
      const isSelected = idx === index;
      stepEl.classList.toggle("is-active", isSelected);
      stepEl.setAttribute("aria-pressed", String(isSelected));
    });

    imageEl.classList.add("is-fading");
    window.setTimeout(() => {
      imageEl.src = media.src;
      imageEl.alt = media.alt;
      badgeTextEl.textContent = media.badge;
      imageEl.classList.remove("is-fading");
    }, 130);
  }

  steps.forEach((stepEl, idx) => {
    stepEl.addEventListener("click", () => selectStep(idx));
    stepEl.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectStep(idx);
      }
    });
  });
}

/* --------------------------------------------------------------------------
   12. Scroll Curtain Reveal & 3-Pillar Showcase
   -------------------------------------------------------------------------- */
function initJourneyScrollAndPillars() {
  const stage = document.getElementById("journeyStage");
  const sticky = document.getElementById("journeySticky");
  const curtain = document.getElementById("journeyCurtain");
  const photo = document.getElementById("journeyPhoto");

  if (stage && sticky && curtain) {
    let ticking = false;

    const updateReveal = () => {
      ticking = false;
      const rect = stage.getBoundingClientRect();
      const stickyOffset = parseFloat(window.getComputedStyle(sticky).top) || 0;
      const scrollable = Math.max(1, stage.offsetHeight - sticky.offsetHeight);
      const rawProgress = (stickyOffset - rect.top) / scrollable;
      const progress = Math.min(1, Math.max(0, rawProgress));

      // Reveal photo curtain smoothly across 0 -> 0.82 of the sticky scroll distance
      const revealProgress = Math.min(1, progress / 0.82);
      const clipTop = (1 - revealProgress) * 100;
      curtain.style.setProperty("--reveal-top", `${clipTop.toFixed(2)}%`);

      if (photo) {
        const scale = 1.07 - revealProgress * 0.07;
        photo.style.setProperty("--img-scale", scale.toFixed(4));
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateReveal);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateReveal);
    updateReveal();
  }

  // Interactive 3-Pillar Tabs
  const track = document.getElementById("pillarsTrack");
  const tabs = Array.from(document.querySelectorAll(".pillar-tab"));
  if (!track || !tabs.length) return;

  function goToPillar(index) {
    track.style.transform = `translateX(-${index * 100}%)`;
    tabs.forEach((tab, idx) => {
      const isCurrent = idx === index;
      tab.classList.toggle("is-active", isCurrent);
      tab.setAttribute("aria-selected", String(isCurrent));
    });
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const idx = Number(tab.dataset.pillar);
      if (Number.isFinite(idx)) goToPillar(idx);
    });
  });
}

/* --------------------------------------------------------------------------
   13. Patient Reviews & Clinical Outcomes Bento
   -------------------------------------------------------------------------- */
function initReviewsBento() {
  const ring = document.getElementById("outcomeRing");
  const percentEl = document.getElementById("outcomePercent");
  const captionEl = document.getElementById("outcomeCaption");
  const prevBtn = document.getElementById("outcomePrev");
  const nextBtn = document.getElementById("outcomeNext");

  if (ring && percentEl && captionEl && prevBtn && nextBtn) {
    const circumference = 2 * Math.PI * 50; // r = 50 -> 314.16
    const metrics = [
      {
        percent: 84,
        caption: "report sustained weight & appetite control after 12 weeks of Verve GLP-1 care.*",
      },
      {
        percent: 79,
        caption: "report noticeably improved energy, confidence, and stamina within 60 days.*",
      },
      {
        percent: 92,
        caption: "say their Verve clinician built a clear, personalized care plan that fits their life.*",
      },
    ];

    let idx = 0;

    const renderMetric = (i) => {
      const item = metrics[i];
      const offset = circumference * (1 - item.percent / 100);
      ring.style.strokeDasharray = circumference.toFixed(2);
      ring.style.strokeDashoffset = offset.toFixed(2);
      percentEl.textContent = `${item.percent}%`;
      captionEl.textContent = item.caption;
    };

    prevBtn.addEventListener("click", () => {
      idx = (idx - 1 + metrics.length) % metrics.length;
      renderMetric(idx);
    });

    nextBtn.addEventListener("click", () => {
      idx = (idx + 1) % metrics.length;
      renderMetric(idx);
    });

    renderMetric(idx);
  }

  // Member Spotlight Video Audio & Story Caption Toggle
  const spotlightVideo = document.getElementById("spotlightVideo");
  const toggleBtn = document.getElementById("spotlightToggle");
  const btnLabel = document.getElementById("spotlightBtnLabel");
  const captionBox = document.getElementById("spotlightCaption");

  if (toggleBtn && captionBox && btnLabel) {
    toggleBtn.addEventListener("click", () => {
      const willShow = captionBox.hidden;
      captionBox.hidden = !willShow;
      toggleBtn.setAttribute("aria-pressed", String(willShow));
      btnLabel.textContent = willShow ? "Hide story" : "Read story";
      if (spotlightVideo) {
        spotlightVideo.muted = !willShow;
      }
    });
  }
}

/* --------------------------------------------------------------------------
   14. FAQ Accordion & Topic Filter
   -------------------------------------------------------------------------- */
function initFaqSection() {
  const items = Array.from(document.querySelectorAll(".faq-item"));
  const filterBtns = Array.from(document.querySelectorAll(".faq-filter-pill"));
  const openAssistantBtn = document.getElementById("faqOpenAssistant");
  if (!items.length) return;

  items.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    if (!trigger) return;

    trigger.addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");

      // Single-open accordion behavior for clean reading
      items.forEach((other) => {
        if (other !== item) {
          other.classList.remove("is-open");
          const otherTrigger = other.querySelector(".faq-trigger");
          if (otherTrigger) otherTrigger.setAttribute("aria-expanded", "false");
        }
      });

      item.classList.toggle("is-open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
    });
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const topic = btn.dataset.faqFilter || "all";

      filterBtns.forEach((pill) => {
        const isCurrent = pill === btn;
        pill.classList.toggle("is-active", isCurrent);
        pill.setAttribute("aria-selected", String(isCurrent));
      });

      let openedFirstVisible = false;
      items.forEach((item) => {
        const matches = topic === "all" || item.dataset.faqTopic === topic;
        item.hidden = !matches;

        const trigger = item.querySelector(".faq-trigger");
        if (matches && !openedFirstVisible) {
          openedFirstVisible = true;
          item.classList.add("is-open");
          if (trigger) trigger.setAttribute("aria-expanded", "true");
        } else {
          item.classList.remove("is-open");
          if (trigger) trigger.setAttribute("aria-expanded", "false");
        }
      });
    });
  });

  if (openAssistantBtn) {
    openAssistantBtn.addEventListener("click", () => {
      const assistantToggle = document.getElementById("assistantToggle");
      const assistantPopover = document.getElementById("assistantPopover");
      if (assistantToggle && assistantPopover) {
        assistantPopover.hidden = false;
        assistantToggle.setAttribute("aria-expanded", "true");
        assistantPopover.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }
}

/* --------------------------------------------------------------------------
   15. Newsletter Subscription & Topic Selector
   -------------------------------------------------------------------------- */
function initNewsletterForm() {
  const form = document.getElementById("newsletterForm");
  const emailInput = document.getElementById("newsletterEmail");
  const feedbackEl = document.getElementById("newsletterFeedback");
  const topicChips = Array.from(document.querySelectorAll(".topic-chip"));
  if (!form || !emailInput || !feedbackEl) return;

  topicChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const nextState = !chip.classList.contains("is-selected");
      chip.classList.toggle("is-selected", nextState);
      chip.setAttribute("aria-pressed", String(nextState));
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = emailInput.value.trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    feedbackEl.classList.remove("is-success", "is-error");

    if (!emailValid) {
      feedbackEl.classList.add("is-error");
      feedbackEl.textContent = "Please enter a valid email address.";
      emailInput.focus();
      return;
    }

    const chosenTopics = topicChips
      .filter((chip) => chip.classList.contains("is-selected"))
      .map((chip) => chip.dataset.topic)
      .filter(Boolean);

    const topicText = chosenTopics.length ? ` (${chosenTopics.join(", ")})` : "";
    feedbackEl.classList.add("is-success");
    feedbackEl.textContent = `You're subscribed${topicText}! Watch your inbox for this week's Verve Care Dispatch.`;
    emailInput.value = "";
  });
}

/* --------------------------------------------------------------------------
   16. Footer Quick-Subscribe Form
   -------------------------------------------------------------------------- */
function initFooterForm() {
  const form = document.getElementById("footerSubscribeForm");
  const emailInput = document.getElementById("footerEmail");
  const noteEl = document.getElementById("footerFormNote");
  if (!form || !emailInput || !noteEl) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = emailInput.value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    noteEl.classList.remove("is-success", "is-error");
    if (!valid) {
      noteEl.classList.add("is-error");
      noteEl.textContent = "Please enter a valid email address.";
      emailInput.focus();
      return;
    }

    noteEl.classList.add("is-success");
    noteEl.textContent = "Welcome to the Verve community!";
    emailInput.value = "";
  });
}

/* --------------------------------------------------------------------------
   17. Per-Section Scroll Choreography
   -------------------------------------------------------------------------- */
function initScrollChoreography() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targets = Array.from(
    document.querySelectorAll(
      ".trust-strip, .programs-section, .personalized-section, .how-works-section, .poster-shop-section, .pillars-showcase, .reviews-section, .faq-section, .newsletter-section, .site-footer"
    )
  );

  if (!targets.length || reducedMotion || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible", "anim-settled"));
    return;
  }

  // Enable scroll-reveal CSS only after JS & IntersectionObserver are ready
  document.documentElement.classList.add("has-scroll-anim");

  // Assign stagger indices to repeated children inside each section
  const staggerSelectors = [
    ".trust-item",
    ".program-card",
    ".how-step",
    ".poster-card",
    ".pillar-tab",
    ".faq-item",
    ".footer-col",
  ];

  targets.forEach((section) => {
    staggerSelectors.forEach((sel) => {
      section.querySelectorAll(sel).forEach((child, index) => {
        child.style.setProperty("--stagger", String(Math.min(index, 6)));
      });
    });
  });

  const revealSection = (section) => {
    if (section.classList.contains("is-visible")) return;
    section.classList.add("is-visible");
    window.setTimeout(() => {
      section.classList.add("anim-settled");
    }, 1150);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          revealSection(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: "0px 0px -10% 0px",
    }
  );

  targets.forEach((section) => observer.observe(section));
}

/* --------------------------------------------------------------------------
   18. Rich Motion Effects: Scroll Progress, Parallax, SVG Draw & 3D Tilt
   -------------------------------------------------------------------------- */
function animateSvgPathDraw(pathEl) {
  if (!pathEl || typeof pathEl.getTotalLength !== "function") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const length = pathEl.getTotalLength();
  pathEl.style.transition = "none";
  pathEl.style.strokeDasharray = `${length}`;
  pathEl.style.strokeDashoffset = `${length}`;
  pathEl.getBoundingClientRect(); // force layout reflow
  pathEl.style.transition = "stroke-dashoffset 850ms cubic-bezier(0.22, 1, 0.36, 1)";
  pathEl.style.strokeDashoffset = "0";
}

function initRichMotionEffects() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Header Scroll Progress Line + Subtle Parallax Depth
  const progressBar = document.getElementById("scrollProgress");
  const heroMedia = document.querySelector(".hero-media");
  const showcaseImage = document.querySelector(".showcase-image");
  let scrollTicking = false;

  const updateScrollEffects = () => {
    scrollTicking = false;
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));

    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (!reducedMotion) {
      if (heroMedia && window.scrollY < window.innerHeight * 1.2) {
        const yOffset = Math.min(72, window.scrollY * 0.14);
        heroMedia.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0)`;
      }

      if (showcaseImage) {
        const rect = showcaseImage.parentElement?.getBoundingClientRect();
        if (rect && rect.bottom > 0 && rect.top < window.innerHeight) {
          const centerOffset = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
          showcaseImage.style.transform = `scale(1.08) translate3d(0, ${(centerOffset * -24).toFixed(1)}px, 0)`;
        }
      }
    }
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollEffects);
      }
    },
    { passive: true }
  );
  updateScrollEffects();

  if (reducedMotion) return;

  // 2. Draw Sparkline SVG & Animate Reviews Donut Ring When Scrolled Into View
  const hudPath = document.getElementById("hudPath");
  const personalizedSection = document.querySelector(".personalized-section");
  if (hudPath && personalizedSection && "IntersectionObserver" in window) {
    const sparkObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateSvgPathDraw(hudPath);
            sparkObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    sparkObserver.observe(personalizedSection);
  }

  const outcomeRing = document.getElementById("outcomeRing");
  const reviewsSection = document.querySelector(".reviews-section");
  if (outcomeRing && reviewsSection && "IntersectionObserver" in window) {
    const circumference = 2 * Math.PI * 50;
    const targetOffset = outcomeRing.style.strokeDashoffset || (circumference * 0.16).toFixed(2);
    outcomeRing.style.strokeDasharray = circumference.toFixed(2);
    outcomeRing.style.strokeDashoffset = circumference.toFixed(2);

    const ringObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            window.setTimeout(() => {
              outcomeRing.style.strokeDashoffset = targetOffset;
            }, 180);
            ringObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    ringObserver.observe(reviewsSection);
  }

  // 3. Interactive 3D Pointer Tilt on Care Card & Portrait Product Cards
  const tiltCards = Array.from(document.querySelectorAll(".care-card, .poster-card"));
  tiltCards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      if (window.innerWidth < 900) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      const rotateY = (x * 7).toFixed(2);
      const rotateX = (-y * 7).toFixed(2);
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}
