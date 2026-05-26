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

const productTabs = document.querySelectorAll("[data-product-tab]");
const productImage = document.getElementById("productImage");
const productTag = document.getElementById("productTag");
const productTitle = document.getElementById("productTitle");
const productCaption = document.getElementById("productCaption");
const productType = document.getElementById("productType");
const productBuyer = document.getElementById("productBuyer");

const productContent = {
  studio: {
    image: "assets/images/studiosection8.webp",
    alt: "Furnished Studio Suite living room interior",
    tag: "Studio Suite",
    title: "Furnished Studio Suite",
    caption: "Compact, ready-to-use holiday home for short stays, personal escapes and rental-friendly ownership.",
    product: "Studio Holiday Home",
    buyer: "Couples / Investors"
  },
  onebhk: {
    image: "assets/images/1bhksection8.webp",
    alt: "Furnished 1 BHK Suite bedroom interior",
    tag: "1 BHK Suite",
    title: "Furnished 1 BHK Suite",
    caption: "A more spacious holiday-home format for family stays, longer weekends and premium second-home comfort.",
    product: "1 BHK Holiday Home",
    buyer: "Families / HNI Buyers"
  }
};

function setProductContent(type) {
  const content = productContent[type];
  if (!content || productTag.textContent === content.tag) return;

  productTabs.forEach((tab) => {
    const isActive = tab.dataset.productTab === type;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });

  productTag.textContent = content.tag;
  productTitle.textContent = content.title;
  productCaption.textContent = content.caption;
  productType.textContent = content.product;
  productBuyer.textContent = content.buyer;

  productImage.classList.add("is-switching");
  window.setTimeout(() => {
    productImage.src = content.image;
    productImage.alt = content.alt;
    productImage.classList.remove("is-switching");
  }, 110);
}

productTabs.forEach((tab) => {
  tab.addEventListener("click", () => setProductContent(tab.dataset.productTab));
});

const planModeTabs = document.querySelectorAll("[data-plan-mode]");
const planVariantTabs = document.querySelectorAll("[data-plan-variant]");
const planToolbar = document.getElementById("planToolbar");
const planCurrentInfo = document.getElementById("planCurrentInfo");
const planBadge = document.getElementById("planBadge");
const planSideTitle = document.getElementById("planSideTitle");
const planSideCopy = document.getElementById("planSideCopy");
const planHighlights = document.getElementById("planHighlights");
const planCanvasBadge = document.getElementById("planCanvasBadge");
const planImage = document.getElementById("planImage");
const planDownload = document.getElementById("planDownload");
const planFooterTitle = document.getElementById("planFooterTitle");
const planFooterCopy = document.getElementById("planFooterCopy");
const planLightbox = document.getElementById("planLightbox");
const planLightboxImage = document.getElementById("planLightboxImage");
const planFullscreenOpen = document.getElementById("planFullscreenOpen");
const planFullscreenClose = document.getElementById("planFullscreenClose");

const planState = {
  mode: "unit",
  variant: "studio"
};

const planContent = {
  unit: {
    studio: {
      info: "Studio Suite | Unit plan selected",
      badge: "Studio Suite Unit Plan",
      title: "Compact furnished hill-home layout",
      copy: "A clean Studio format for weekend use, managed ownership and rental-friendly stays.",
      footerTitle: "Studio Suite Unit Plan",
      footerCopy: "Detailed Studio layout preview for serious buyers. Final dimensions should be verified from approved plan files.",
      list: ["Living / sleeping zone", "Pantry / kitchenette format", "Bathroom + balcony orientation"],
      image: "assets/images/unitstudiosection9.png",
      download: "studio-suite-unit-plan.png",
      alt: "Studio Suite unit plan"
    },
    onebhk: {
      info: "1 BHK Suite | Unit plan selected",
      badge: "1 BHK Suite Unit Plan",
      title: "Comfort-focused furnished 1 BHK layout",
      copy: "A larger holiday-home format for family stays, longer weekends and premium comfort.",
      footerTitle: "1 BHK Suite Unit Plan",
      footerCopy: "Detailed 1 BHK layout preview for serious buyers. Final dimensions should be verified from approved plan files.",
      list: ["Separate bedroom", "Living + dining space", "Kitchenette + balcony planning"],
      image: "assets/images/unit1bhksection9.png",
      download: "1-bhk-suite-unit-plan.png",
      alt: "1 BHK Suite unit plan"
    }
  },
  site: {
    universal: {
      info: "Universal Site Plan | Estate layout selected",
      badge: "Nestling Woods Site Plan",
      title: "Overall 6 bigha estate layout",
      copy: "Site plan explains tower placement, road movement, open areas and amenity orientation.",
      footerTitle: "Universal Project Site Plan",
      footerCopy: "The site plan is universal and applies to the overall Nestling Woods estate.",
      list: ["Tower placement", "Open-area planning", "Amenity and circulation zones"],
      image: "assets/images/sitesection9.png",
      download: "nestling-woods-site-plan.png",
      alt: "Nestling Woods universal project site plan"
    }
  },
  tower: {
    studio: {
      info: "Studio Suite | Tower plan selected",
      badge: "Studio Tower Configuration",
      title: "Studio stack and floor positioning",
      copy: "Tower plan helps buyers understand floor placement, unit stack and building configuration.",
      footerTitle: "Studio Suite Tower Plan",
      footerCopy: "Tower configuration preview for Studio inventory and floor-by-floor placement.",
      list: ["Floor-wise stack", "Lift / core relationship", "Unit orientation"],
      image: "assets/images/towersection9.png",
      download: "studio-suite-tower-plan.png",
      alt: "Studio Suite tower plan"
    },
    onebhk: {
      info: "1 BHK Suite | Tower plan selected",
      badge: "1 BHK Tower Configuration",
      title: "1 BHK stack and floor positioning",
      copy: "Tower plan helps buyers understand 1 BHK placement, views and tower relationship.",
      footerTitle: "1 BHK Suite Tower Plan",
      footerCopy: "Tower configuration preview for 1 BHK inventory and floor-by-floor placement.",
      list: ["Floor-wise stack", "View orientation", "Lift / core relationship"],
      image: "assets/images/tower1bhksetion9.png",
      download: "1-bhk-suite-tower-plan.png",
      alt: "1 BHK Suite tower plan"
    }
  }
};

let planSwapTimer;

function renderPlanSelection() {
  const isSitePlan = planState.mode === "site";
  const content = isSitePlan ? planContent.site.universal : planContent[planState.mode][planState.variant];
  const [selection, modeText] = content.info.split(" | ");

  planModeTabs.forEach((tab) => {
    const isActive = tab.dataset.planMode === planState.mode;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });

  planVariantTabs.forEach((tab) => {
    const isActive = tab.dataset.planVariant === planState.variant;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });

  planToolbar.classList.toggle("is-site", isSitePlan);
  planToolbar.hidden = isSitePlan;
  planCurrentInfo.innerHTML = `<strong>${selection}</strong> &middot; ${modeText}`;
  planBadge.textContent = content.badge;
  planSideTitle.textContent = content.title;
  planSideCopy.textContent = content.copy;
  planHighlights.innerHTML = content.list.map((item) => `<li>${item}</li>`).join("");
  planCanvasBadge.textContent = content.badge;
  planFooterTitle.textContent = content.footerTitle;
  planFooterCopy.textContent = content.footerCopy;
  planDownload.href = content.image;
  planDownload.download = content.download;

  window.clearTimeout(planSwapTimer);
  planImage.classList.add("is-switching");
  planSwapTimer = window.setTimeout(() => {
    planImage.src = content.image;
    planImage.alt = content.alt;
    planLightboxImage.src = content.image;
    planLightboxImage.alt = `${content.alt} fullscreen`;
    planImage.classList.remove("is-switching");
  }, 100);
}

planModeTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    planState.mode = tab.dataset.planMode;
    renderPlanSelection();
  });
});

planVariantTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    planState.variant = tab.dataset.planVariant;
    renderPlanSelection();
  });
});

function setPlanLightbox(open) {
  planLightbox.classList.toggle("is-open", open);
  planLightbox.setAttribute("aria-hidden", String(!open));
  body.classList.toggle("plan-modal-open", open);
}

planFullscreenOpen?.addEventListener("click", () => setPlanLightbox(true));
planFullscreenClose?.addEventListener("click", () => setPlanLightbox(false));
planLightbox?.addEventListener("click", (event) => {
  if (event.target === planLightbox) setPlanLightbox(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && planLightbox?.classList.contains("is-open")) setPlanLightbox(false);
});

const pricingTabs = document.querySelectorAll("[data-pricing-product]");
const priceOptionButtons = document.querySelectorAll("[data-price-option]");
const pricingSection = document.querySelector(".pricing-section");
const pricingImage = document.getElementById("pricingImage");
const pricingImageTag = document.getElementById("pricingImageTag");
const pricingTitle = document.getElementById("pricingTitle");
const pricingCaption = document.getElementById("pricingCaption");
const pricingProduct = document.getElementById("pricingProduct");
const selectedPrice = document.getElementById("selectedPrice");
const selectedPriceMeta = document.getElementById("selectedPriceMeta");
const selectedPriceLabel = document.getElementById("selectedPriceLabel");
const pricingUnlockButton = document.querySelector(".pricing-unlock-button");
const priceModal = document.getElementById("priceModal");
const priceModalClose = document.getElementById("priceModalClose");
const priceUnlockForm = document.getElementById("priceUnlockForm");

const pricingState = {
  product: "studio",
  option: "current",
  unlocked: false
};

const pricingContent = {
  studio: {
    image: "assets/images/studiosection10.png",
    alt: "Studio Suite furnished interior",
    tag: "Studio Suite \u00b7 Current Offer",
    title: "Studio Suite",
    caption: "Furnished holiday-home format for compact ownership and weekend stays.",
    product: "Studio Holiday Home",
    vault: "Unlock Studio Suite price, payment plan and availability."
  },
  onebhk: {
    image: "assets/images/1bhksection10.png",
    alt: "1 BHK Suite furnished interior",
    tag: "1 BHK Suite \u00b7 Current Offer",
    title: "1 BHK Suite",
    caption: "A more spacious furnished hill-home format for family stays and premium second-home use.",
    product: "1 BHK Holiday Home",
    vault: "Unlock 1 BHK Suite price, payment plan and availability."
  }
};

const priceOptionContent = {
  current: {
    label: "Selected Product Price",
    lockedValue: "Locked",
    unlockedValue: "\u20B91.37 Cr*",
    text: "Current base offer visible after owner-kit unlock."
  },
  payment: {
    label: "Payment Plan",
    lockedValue: "Locked",
    unlockedValue: "Payment Plan Ready",
    text: "Owner-kit flow includes latest payment structure."
  },
  availability: {
    label: "Availability",
    lockedValue: "Locked",
    unlockedValue: "Available Units",
    text: "Unit availability is shared privately after form submission."
  },
  rental: {
    label: "Rental Details",
    lockedValue: "Locked",
    unlockedValue: "Rental Details",
    text: "Rental projections and terms must be verified from official documents."
  }
};

let pricingSwapTimer;

function updateSelectedPrice() {
  const option = priceOptionContent[pricingState.option] || priceOptionContent.current;
  const product = pricingContent[pricingState.product];
  selectedPriceLabel.textContent = option.label;
  selectedPrice.textContent = pricingState.unlocked ? option.unlockedValue : option.lockedValue;
  selectedPriceMeta.textContent = pricingState.unlocked ? `${product.title} \u00b7 ${option.text}` : product.vault;
}

function renderPriceOptions() {
  priceOptionButtons.forEach((button) => {
    const label = pricingState.unlocked ? button.dataset.unlockedLabel : button.dataset.lockedLabel;
    const strong = button.querySelector("strong");
    if (strong && label) strong.textContent = label;
    button.classList.toggle("is-locked", !pricingState.unlocked && button.dataset.priceOption !== "current");
    button.classList.toggle("is-active", button.dataset.priceOption === pricingState.option);
  });
  pricingSection?.classList.toggle("is-unlocked", pricingState.unlocked);
}

function setPriceModal(open) {
  priceModal?.classList.toggle("is-open", open);
  priceModal?.setAttribute("aria-hidden", String(!open));
  body.classList.toggle("price-modal-open", open);
}

function renderPricingProduct(type) {
  const content = pricingContent[type];
  if (!content) return;

  pricingState.product = type;
  pricingTabs.forEach((tab) => {
    const isActive = tab.dataset.pricingProduct === type;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });

  pricingImageTag.textContent = content.tag;
  pricingTitle.textContent = content.title;
  pricingCaption.textContent = content.caption;
  pricingProduct.textContent = content.product;
  renderPriceOptions();
  updateSelectedPrice();

  window.clearTimeout(pricingSwapTimer);
  pricingImage.classList.add("is-switching");
  pricingSwapTimer = window.setTimeout(() => {
    pricingImage.src = content.image;
    pricingImage.alt = content.alt;
    pricingImage.classList.remove("is-switching");
  }, 100);
}

pricingTabs.forEach((tab) => {
  tab.addEventListener("click", () => renderPricingProduct(tab.dataset.pricingProduct));
});

priceOptionButtons.forEach((button) => {
  button.addEventListener("click", () => {
    pricingState.option = button.dataset.priceOption || "current";
    renderPriceOptions();
    updateSelectedPrice();
  });
});

pricingUnlockButton?.addEventListener("click", () => setPriceModal(true));
priceModalClose?.addEventListener("click", () => setPriceModal(false));
priceModal?.addEventListener("click", (event) => {
  if (event.target === priceModal) setPriceModal(false);
});
priceUnlockForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  pricingState.unlocked = true;
  renderPriceOptions();
  updateSelectedPrice();
  setPriceModal(false);
  pricingUnlockButton.innerHTML = '<i class="fa-solid fa-unlock" aria-hidden="true"></i>All Prices Unlocked';
  trackEvent("price_unlock_form_submit", {
    section: "price",
    product: pricingContent[pricingState.product].title
  });
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && priceModal?.classList.contains("is-open")) setPriceModal(false);
});

renderPriceOptions();
updateSelectedPrice();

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
