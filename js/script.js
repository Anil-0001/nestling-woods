const body = document.body;
const menuToggle = document.querySelector(".menu-toggle");
const mobilePanel = document.querySelector(".mobile-panel");

function trackEvent(eventName, params = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventName,
    project: "Nestling Woods",
    page_type: "landing_page",
    ...params
  });
}

function setMenu(open) {
  body.classList.toggle("nav-open", open);
  menuToggle?.setAttribute("aria-expanded", String(open));
  mobilePanel?.setAttribute("aria-hidden", String(!open));
}

menuToggle?.addEventListener("click", () => {
  setMenu(!body.classList.contains("nav-open"));
});

document.querySelectorAll(".mobile-panel a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

document.querySelectorAll("[data-track]").forEach((element) => {
  element.addEventListener("click", () => {
    trackEvent(element.dataset.track, {
      cta_text: element.textContent.trim(),
      section: element.dataset.section || "unknown"
    });
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});

const counters = document.querySelectorAll(".count[data-count]");

function animateCounter(counter) {
  const target = Number(counter.dataset.count || 0);
  const duration = 1100;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    counter.textContent = Math.round(target * eased);

    if (progress < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

if (counters.length) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const counter = entry.target;
      if (counter.dataset.done === "true") return;

      counter.dataset.done = "true";
      animateCounter(counter);
      observer.unobserve(counter);
    });
  }, { threshold: 0.55 });

  counters.forEach((counter) => observer.observe(counter));
}

const aboutToggle = document.querySelector("[data-about-toggle]");
const aboutCopy = document.querySelector("[data-about-copy]");
const aboutContent = aboutToggle?.closest(".about-content");

function isAboutCopyAtBottom() {
  if (!aboutCopy) return false;
  return aboutCopy.scrollTop + aboutCopy.clientHeight >= aboutCopy.scrollHeight - 2;
}

function updateAboutToggleVisibility() {
  if (!aboutToggle || !aboutCopy) return;
  const isExpanded = aboutToggle.getAttribute("aria-expanded") === "true";

  if (!isExpanded) {
    aboutToggle.classList.remove("is-hidden");
    return;
  }

  aboutToggle.classList.toggle("is-hidden", !isAboutCopyAtBottom());
}

aboutToggle?.addEventListener("click", () => {
  const isExpanded = aboutToggle.getAttribute("aria-expanded") === "true";
  const nextState = !isExpanded;

  aboutToggle.setAttribute("aria-expanded", String(nextState));
  aboutToggle.textContent = nextState ? "Read Less" : "Read More";
  aboutContent?.classList.toggle("is-expanded", nextState);

  if (aboutCopy) {
    aboutCopy.scrollTop = 0;
  }

  if (nextState && !isAboutCopyAtBottom()) {
    aboutToggle.classList.add("is-hidden");
  } else {
    aboutToggle.classList.remove("is-hidden");
  }
});

aboutCopy?.addEventListener("scroll", () => {
  updateAboutToggleVisibility();
});


const structSliderSection = document.querySelector(".struct-slider-section");
const structSlides = structSliderSection?.querySelectorAll(".struct-slide") || [];
const structCopies = structSliderSection?.querySelectorAll(".struct-copy") || [];
const structIndexes = structSliderSection?.querySelectorAll(".struct-index") || [];
const structDots = structSliderSection?.querySelectorAll(".struct-dot") || [];


let activeStructSlide = 0;
let structTouchStartY = 0;
let structAnimating = false;
let structLocked = false;
let structReleasedDirection = 0;
let structLastWheelAt = 0;




const updateStructSlide = (nextIndex) => {
  if (!structSlides.length || structAnimating || nextIndex === activeStructSlide) {
    return;
  }

  structAnimating = true;
  structSlides[activeStructSlide]?.classList.remove("is-active");
  structCopies[activeStructSlide]?.classList.remove("is-active");
  structIndexes[activeStructSlide]?.classList.remove("is-active");
  structDots[activeStructSlide]?.classList.remove("is-active");

  activeStructSlide = nextIndex;
  structSlides[activeStructSlide]?.classList.add("is-active");
  structCopies[activeStructSlide]?.classList.add("is-active");
  structIndexes[activeStructSlide]?.classList.add("is-active");
  structDots[activeStructSlide]?.classList.add("is-active");

  window.setTimeout(() => {
    structAnimating = false;
  }, 700);
};

if (structSliderSection && structSlides.length > 1) {
  const canMoveStructSlide = (direction) =>
    (direction > 0 && activeStructSlide < structSlides.length - 1) ||
    (direction < 0 && activeStructSlide > 0);

  const isStructInFocus = () => {
    const rect = structSliderSection.getBoundingClientRect();
    return rect.top < window.innerHeight * 0.72 && rect.bottom > window.innerHeight * 0.28;
  };

  const setStructLock = (shouldLock) => {
    if (shouldLock === structLocked) {
      return;
    }

    structLocked = shouldLock;
    document.body.classList.toggle("struct-slider-locked", shouldLock);

    if (shouldLock) {
      structSliderSection.scrollIntoView({ block: "start" });
    }
  };

  const syncStructLock = () => {
    if (!isStructInFocus()) {
      structReleasedDirection = 0;
      setStructLock(false);
      return;
    }

    if (
      (structReleasedDirection === 1 && activeStructSlide === structSlides.length - 1) ||
      (structReleasedDirection === -1 && activeStructSlide === 0)
    ) {
      setStructLock(false);
      return;
    }

    setStructLock(true);
  };

  const handleStructDirection = (direction, event) => {
    if (!isStructInFocus()) {
      syncStructLock();
      return;
    }

    if (structAnimating) {
      event.preventDefault();
      return;
    }

    if (canMoveStructSlide(direction)) {
      event.preventDefault();
      structReleasedDirection = 0;
      setStructLock(true);
      updateStructSlide(activeStructSlide + direction);
      return;
    }

    structReleasedDirection = direction;
    setStructLock(false);
  };

  const handleStructWheel = (event) => {
    if (Math.abs(event.deltaY) <= 12) {
      return;
    }

    const now = performance.now();
    if (isStructInFocus() && now - structLastWheelAt < 920) {
      event.preventDefault();
      return;
    }

    handleStructDirection(event.deltaY > 0 ? 1 : -1, event);

    if (event.defaultPrevented) {
      structLastWheelAt = now;
    }
  };

  const handleStructTouchStart = (event) => {
    structTouchStartY = event.touches[0]?.clientY || 0;
  };

  const handleStructTouchMove = (event) => {
    if (!isStructInFocus()) {
      return;
    }

    const currentY = event.touches[0]?.clientY || 0;
    const deltaY = structTouchStartY - currentY;
    if (Math.abs(deltaY) > 16) {
      handleStructDirection(deltaY > 0 ? 1 : -1, event);
      structTouchStartY = currentY;
    }
  };

  const handleStructKeydown = (event) => {
    if (!isStructInFocus()) {
      return;
    }

    if (["ArrowDown", "PageDown", "Space"].includes(event.code)) {
      handleStructDirection(1, event);
    } else if (["ArrowUp", "PageUp"].includes(event.code)) {
      handleStructDirection(-1, event);
    }
  };

  window.addEventListener("scroll", syncStructLock, { passive: true });
  window.addEventListener("wheel", handleStructWheel, { passive: false });
  window.addEventListener("touchstart", handleStructTouchStart, { passive: true });
  window.addEventListener("touchmove", handleStructTouchMove, { passive: false });
  window.addEventListener("keydown", handleStructKeydown);
  syncStructLock();
}
