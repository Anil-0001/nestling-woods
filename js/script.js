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
    label: "Selected Product Price",
    lockedValue: "Locked",
    unlockedValue: "\u20B92.37 Cr*",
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

const specCards = [...document.querySelectorAll("[data-spec-index]")];
const specDots = [...document.querySelectorAll("[data-spec-dot]")];
const specCarousel = document.getElementById("specCarousel");
const specModal = document.getElementById("specModal");
const specModalClose = document.getElementById("specModalClose");
const specModalImage = document.getElementById("specModalImage");
const specModalKicker = document.getElementById("specModalKicker");
const specModalTitle = document.getElementById("specModalTitle");
const specModalDescription = document.getElementById("specModalDescription");
const specModalBrands = document.getElementById("specModalBrands");

let activeSpecIndex = specCards.findIndex((card) => card.classList.contains("is-active"));
let specAutoTimer;

function getSpecCard(index) {
  return specCards.find((card) => Number(card.dataset.specIndex) === Number(index));
}

function setSpec(index, shouldTrack = false) {
  const nextCard = getSpecCard(index);
  if (!nextCard) return;

  activeSpecIndex = Number(nextCard.dataset.specIndex);

  specCards.forEach((card) => {
    const cardIndex = Number(card.dataset.specIndex);
    const isActive = cardIndex === activeSpecIndex;
    const isPrev = cardIndex === (activeSpecIndex - 1 + specCards.length) % specCards.length;
    const isNext = cardIndex === (activeSpecIndex + 1) % specCards.length;
    card.classList.toggle("is-active", isActive);
    card.classList.toggle("is-prev", isPrev && !isActive);
    card.classList.toggle("is-next", isNext && !isActive);
    card.classList.toggle("is-hidden", !isActive && !isPrev && !isNext);
    card.setAttribute("aria-current", String(isActive));
  });

  specDots.forEach((dot) => {
    const isActive = Number(dot.dataset.specDot) === activeSpecIndex;
    dot.classList.toggle("is-active", isActive);
    dot.setAttribute("aria-current", String(isActive));
  });

  if (shouldTrack) {
    trackEvent("specification_slide_click", {
      section: "quality-proof",
      slide_title: nextCard.dataset.title || ""
    });
  }
}

function openSpecModal(card) {
  if (!card || !specModal) return;

  const image = card.dataset.image || card.querySelector("img")?.src || "";
  const title = card.dataset.title || "Specification Preview";
  const description = card.dataset.description || "";

  if (specModalImage) {
    specModalImage.src = image;
    specModalImage.alt = `${title} detail`;
  }
  if (specModalKicker) specModalKicker.textContent = card.dataset.kicker || card.dataset.chip || "Specification Preview";
  if (specModalTitle) specModalTitle.textContent = title;
  if (specModalDescription) specModalDescription.textContent = description;
  if (specModalBrands) specModalBrands.textContent = card.dataset.brands || "Detailed specification visuals and material information can be shared on request.";

  specModal.classList.add("is-open");
  specModal.setAttribute("aria-hidden", "false");
  body.classList.add("spec-modal-open");
  trackEvent("specification_detail_open", {
    section: "quality-proof",
    slide_title: title
  });
}

function closeSpecModal() {
  specModal?.classList.remove("is-open");
  specModal?.setAttribute("aria-hidden", "true");
  body.classList.remove("spec-modal-open");
}

function restartSpecAuto() {
  window.clearInterval(specAutoTimer);
  if (specCards.length < 2) return;

  specAutoTimer = window.setInterval(() => {
    setSpec((activeSpecIndex + 1) % specCards.length);
  }, 3800);
}

if (specCards.length) {
  if (activeSpecIndex < 0) activeSpecIndex = 0;

  specCards.forEach((card) => {
    card.addEventListener("click", () => {
      const cardIndex = Number(card.dataset.specIndex);
      if (cardIndex !== activeSpecIndex) {
        setSpec(cardIndex, true);
        restartSpecAuto();
      }
      openSpecModal(card);
    });

    card.querySelector(".spec-fullscreen")?.addEventListener("click", (event) => {
      event.stopPropagation();
      setSpec(card.dataset.specIndex);
      restartSpecAuto();
      openSpecModal(card);
    });
  });

  specDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      setSpec(dot.dataset.specDot, true);
      restartSpecAuto();
    });
  });

  specCarousel?.addEventListener("mouseenter", () => window.clearInterval(specAutoTimer));
  specCarousel?.addEventListener("mouseleave", restartSpecAuto);
  specModalClose?.addEventListener("click", closeSpecModal);
  specModal?.addEventListener("click", (event) => {
    if (event.target === specModal) closeSpecModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && specModal?.classList.contains("is-open")) closeSpecModal();
  });

  setSpec(activeSpecIndex);
  restartSpecAuto();
}

const showcaseTabs = [...document.querySelectorAll("[data-showcase-tab]")];
const showcaseGrid = document.getElementById("showcaseGrid");
const showcaseDescription = document.getElementById("showcaseDescription");
const showcaseModal = document.getElementById("showcaseModal");
const showcaseModalClose = document.getElementById("showcaseModalClose");
const showcaseModalMedia = document.getElementById("showcaseModalMedia");
const showcaseModalTitle = document.getElementById("showcaseModalTitle");

const showcaseExpandIcon = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4.5 9V4.5H9"></path>
    <path d="M15 4.5h4.5V9"></path>
    <path d="M19.5 15v4.5H15"></path>
    <path d="M9 19.5H4.5V15"></path>
    <path d="M8.5 8.5 4.8 4.8"></path>
    <path d="m15.5 8.5 3.7-3.7"></path>
    <path d="m15.5 15.5 3.7 3.7"></path>
    <path d="m8.5 15.5-3.7 3.7"></path>
  </svg>`;

const showcaseData = {
  sample: {
    description: "<strong>Sample Flat:</strong> Furnished Studio and 1 BHK mood visuals showing kitchen, lounge, bedroom and bath quality for holiday-home buyers.",
    items: [
      ["Modular Island Kitchen", "assets/images/sampleflatkitchensection12.png", "image"],
      ["Sunlit Living Lounge", "assets/images/sampleflatsunlightsection12.webp", "image"],
      ["Luxury Bathroom Suite", "assets/images/sampleflatbathroomsection12.webp", "image"],
      ["Family Living Area", "assets/images/sampleflatfamilysection12.webp", "image"],
      ["Premium Lounge Interior", "assets/images/sampleflatluxuryinteriorsection12.webp", "image"],
      ["Classic Bedroom Finish", "assets/images/sampleflatbedroomsection12.webp", "image"]
    ]
  },
  walkthrough: {
    description: "<strong>Walkthrough:</strong> A guided visual journey from arrival to suite interiors, amenities and owner experience.",
    items: [
      ["Project Walkthrough Preview", "assets/images/projectWalkThrough.mp4", "video"]
    ]
  },
  exterior: {
    description: "<strong>Exterior:</strong> Elevation, tower language, landscape mood, arrival and outdoor experience around Nestling Woods.",
    items: [
      ["Forest-Facing Elevation", "assets/images/extiriorsection.webp", "image"],
      ["Arrival Driveway", "assets/images/extiriorsection2.webp", "image"],
      ["Tower & Landscape View", "assets/images/extiriorsection3.webp", "image"],
      ["Evening Exterior Mood", "assets/images/extiriorsection4.webp", "image"],
      ["Clubhouse Outside View", "assets/images/extiriorsection5.webp", "image"],
      ["Misty Kasauli Setting", "assets/images/extiriorsection6.webp", "image"]
    ]
  },
  construction: {
    description: "<strong>Construction:</strong> Progress visuals, site status, structure updates and milestone documentation for trust-building.",
    update: "Last Updated: May 15, 2026 - 85% Construction Complete",
    items: [
      ["Current Site Progress", "assets/images/construction1.webp", "image"],
      ["Tower Work Update", "assets/images/construction2.webp", "image"],
      ["Structure Progress", "assets/images/construction3.webp", "image"],
      ["Site Activity View", "assets/images/construction4.webp", "image"],
      ["Milestone Documentation", "assets/images/construction5.webp", "image"],
      ["Construction Status Proof", "assets/images/construction6.webp", "image"]
    ]
  }
};

function createShowcaseCard([title, src, type]) {
  const media = type === "video"
    ? `<video src="${src}" muted playsinline preload="metadata"></video><span class="showcase-play" aria-hidden="true"></span>`
    : `<img src="${src}" alt="${title}">`;

  return `
    <article class="showcase-card ${type === "video" ? "showcase-card-video" : ""}" data-showcase-title="${title}" data-showcase-src="${src}" data-showcase-type="${type}" tabindex="0">
      ${media}
      <div class="showcase-caption">
        <strong>${title}</strong>
        <button type="button" aria-label="Open ${title}">${showcaseExpandIcon}</button>
      </div>
    </article>`;
}

function openShowcaseModal(title, src, type) {
  if (!showcaseModal || !showcaseModalMedia || !showcaseModalTitle) return;

  showcaseModalMedia.innerHTML = type === "video"
    ? `<video src="${src}" controls autoplay playsinline></video>`
    : `<img src="${src}" alt="${title}">`;
  showcaseModalTitle.textContent = title;
  showcaseModal.classList.add("is-open");
  showcaseModal.setAttribute("aria-hidden", "false");
  body.classList.add("showcase-modal-open");
}

function closeShowcaseModal() {
  showcaseModal?.classList.remove("is-open");
  showcaseModal?.setAttribute("aria-hidden", "true");
  body.classList.remove("showcase-modal-open");
  if (showcaseModalMedia) showcaseModalMedia.innerHTML = "";
}

function bindShowcaseCards() {
  document.querySelectorAll(".showcase-card").forEach((card) => {
    const open = () => openShowcaseModal(card.dataset.showcaseTitle, card.dataset.showcaseSrc, card.dataset.showcaseType);
    card.addEventListener("click", open);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter") open();
    });
  });
}

function renderShowcase(type) {
  const data = showcaseData[type];
  if (!data || !showcaseGrid || !showcaseDescription) return;

  showcaseTabs.forEach((tab) => {
    const isActive = tab.dataset.showcaseTab === type;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });

  showcaseDescription.innerHTML = data.description;
  showcaseGrid.classList.toggle("is-video-grid", type === "walkthrough");
  showcaseGrid.innerHTML = `${data.update ? `<div class="showcase-update">${data.update}</div>` : ""}${data.items.map(createShowcaseCard).join("")}`;
  bindShowcaseCards();
}

showcaseTabs.forEach((tab) => {
  tab.addEventListener("click", () => renderShowcase(tab.dataset.showcaseTab));
});
showcaseModalClose?.addEventListener("click", closeShowcaseModal);
showcaseModal?.addEventListener("click", (event) => {
  if (event.target === showcaseModal) closeShowcaseModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && showcaseModal?.classList.contains("is-open")) closeShowcaseModal();
});
bindShowcaseCards();


/* ============================================================
   NESTLING WOODS — LOCATION SECTION JS
   Handles:
   1. Location Map / Google Map tab toggle
   2. Fullscreen lightbox (open / close / keyboard)
   3. "View detailed area map" button → opens fullscreen
   4. Body scroll lock when lightbox is open
   ============================================================ */

(function () {
  'use strict';

  // ── Wait for DOM ──────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', initLocationSection);

  // Also init immediately in case DOM is already ready
  if (document.readyState === 'interactive' || document.readyState === 'complete') {
    initLocationSection();
  }

  function initLocationSection () {
    // Prevent double-init
    if (document.body.dataset.nwLocInit) return;
    document.body.dataset.nwLocInit = 'true';

    // ── Element references ──────────────────────────────────
    const tabs         = document.querySelectorAll('[data-nw-loc-tab]');
    const panelIllus   = document.getElementById('nwLocPanelIllustration');
    const panelGoogle  = document.getElementById('nwLocPanelGoogle');
    const lightbox     = document.getElementById('nwLocLightbox');
    const lightboxImg  = document.getElementById('nwLocLightboxImg');
    const lightboxClose= document.getElementById('nwLocLightboxClose');
    const fsOpenIllus  = document.getElementById('nwLocFullscreenOpen');
    const fsOpenGoogle = document.getElementById('nwLocFullscreenOpenGoogle');
    const detailLink   = document.getElementById('nwLocDetailMap');

    // ── Guard: exit if section not present on this page ─────
    if (!panelIllus && !panelGoogle) return;

    // ── 1. TAB TOGGLE ────────────────────────────────────────
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var targetView = tab.dataset.nwLocTab;

        // Update tab states
        tabs.forEach(function (t) {
          t.classList.toggle('nw-loc-tab--active', t.dataset.nwLocTab === targetView);
          t.setAttribute('aria-selected', t.dataset.nwLocTab === targetView ? 'true' : 'false');
        });

        // Show/hide panels
        if (targetView === 'illustration') {
          showPanel(panelIllus);
          hidePanel(panelGoogle);
        } else {
          showPanel(panelGoogle);
          hidePanel(panelIllus);
        }
      });
    });

    function showPanel (el) {
      if (!el) return;
      el.classList.add('nw-loc-panel--active');
      el.removeAttribute('aria-hidden');
    }

    function hidePanel (el) {
      if (!el) return;
      el.classList.remove('nw-loc-panel--active');
      el.setAttribute('aria-hidden', 'true');
    }

    // ── 2. FULLSCREEN LIGHTBOX ───────────────────────────────
    function openLightbox (imgSrc) {
      if (!lightbox) return;

      // Use provided src or fallback to the illustration image
      if (imgSrc && lightboxImg) {
        lightboxImg.src = imgSrc;
      }

      lightbox.classList.add('nw-loc-lightbox--open');
      lightbox.removeAttribute('aria-hidden');
      document.body.classList.add('nw-loc-modal-open');
    }

    function closeLightbox () {
      if (!lightbox) return;
      lightbox.classList.remove('nw-loc-lightbox--open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('nw-loc-modal-open');
    }

    // Open from illustration panel fullscreen button
    if (fsOpenIllus) {
      fsOpenIllus.addEventListener('click', function () {
        // Use the actual illustration image src
        var imgEl = document.querySelector('.nw-loc-illus-img');
        var src   = imgEl ? imgEl.src : 'assets/images/locationMapsection13';
        openLightbox(src);
      });
    }

    // Open from Google Map panel fullscreen button
    if (fsOpenGoogle) {
      fsOpenGoogle.addEventListener('click', function () {
        // For Google Map panel, show illustration image in lightbox
        var imgEl = document.querySelector('.nw-loc-illus-img');
        var src   = imgEl ? imgEl.src : 'assets/images/locationMapsection13';
        openLightbox(src);
      });
    }

    // "View detailed area map" link → opens lightbox
    if (detailLink) {
      detailLink.addEventListener('click', function () {
        var imgEl = document.querySelector('.nw-loc-illus-img');
        var src   = imgEl ? imgEl.src : 'assets/images/locationMapsection13';
        openLightbox(src);
      });
    }

    // Close button
    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }

    // Click outside image to close
    if (lightbox) {
      lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox) closeLightbox();
      });
    }

    // Keyboard: Escape closes lightbox
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lightbox && lightbox.classList.contains('nw-loc-lightbox--open')) {
        closeLightbox();
      }
    });

    // ── 3. FALLBACK MAP IMAGE ERROR HANDLER ─────────────────
    // (onerror on the <img> handles showing fallback, but ensure
    //  fallback div is set to display:flex if needed)
    var illustImg   = document.querySelector('.nw-loc-illus-img');
    var illusFallback = document.getElementById('nwLocIllusFallback');

    if (illustImg && illusFallback) {
      illustImg.addEventListener('error', function () {
        illustImg.style.display = 'none';
        illusFallback.style.display = 'flex';
        // Also remove the absolute positioning requirement for fallback
        illusFallback.style.position = 'relative';
        illusFallback.style.minHeight = '500px';
      });

      // If already broken on load
      if (illustImg.complete && illustImg.naturalWidth === 0) {
        illustImg.dispatchEvent(new Event('error'));
      }
    }

    // ── 4. INTERSECTION OBSERVER — Card reveal animation ─────
    if ('IntersectionObserver' in window) {
      var distCards = document.querySelectorAll('.nw-loc-dist-card');

      distCards.forEach(function (card) {
        card.style.opacity = '0';
        card.style.transform = 'translateY(22px)';
        card.style.transition = 'opacity .60s ease, transform .60s ease';
      });

      var cardObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry, i) {
          if (entry.isIntersecting) {
            var el = entry.target;
            // Stagger delay based on card position in grid
            var cards = Array.from(distCards);
            var index = cards.indexOf(el);
            var delay = (index % 3) * 80; // 80ms stagger per column

            setTimeout(function () {
              el.style.opacity = '1';
              el.style.transform = 'translateY(0)';
            }, delay);

            cardObserver.unobserve(el);
          }
        });
      }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });

      distCards.forEach(function (card) {
        cardObserver.observe(card);
      });
    }

    // ── 5. MAP STAGE reveal on scroll ────────────────────────
    if ('IntersectionObserver' in window) {
      var stage = document.querySelector('.nw-loc-stage');
      if (stage) {
        stage.style.opacity = '0';
        stage.style.transform = 'translateY(30px)';
        stage.style.transition = 'opacity .70s ease, transform .70s ease';

        var stageObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.style.opacity = '1';
              entry.target.style.transform = 'translateY(0)';
              stageObserver.unobserve(entry.target);
            }
          });
        }, { threshold: 0.10 });

        stageObserver.observe(stage);
      }
    }
  }

})();


/* ============================================================
   Section 14 Amenities tabs
   ============================================================ */
(function () {
  const grid = document.getElementById("nwAmenitiesGrid");
  const tabs = document.querySelectorAll("[data-amenity-tab]");
  if (!grid || !tabs.length) return;

  const amenityData = {
    all: [
      {
        title: "Clubhouse Lounge",
        icon: "fa-house-chimney-window",
        img: "assets/images/partysection14.png",
        alt: "Nestling Woods clubhouse lounge"
      },
      {
        title: "Fitness Studio",
        icon: "fa-dumbbell",
        img: "assets/images/gymsection14.png",
        alt: "Nestling Woods fitness studio"
      },
      {
        title: "Landscaped Gardens",
        icon: "fa-tree",
        img: "assets/images/hillssection14.jpg",
        alt: "Nestling Woods landscaped gardens"
      },
      {
        title: "Kids Play Zone",
        icon: "fa-child-reaching",
        img: "assets/images/kidssection14.png",
        alt: "Nestling Woods kids play zone"
      },
      {
        title: "Indoor Pool / Spa",
        icon: "fa-water-ladder",
        img: "assets/images/swimmingsection14.png",
        alt: "Nestling Woods indoor pool and spa"
      },
      {
        title: "Security & Convenience",
        icon: "fa-shield-halved",
        img: "assets/images/securitysection14.jpg",
        alt: "Nestling Woods security and convenience"
      }
    ],
    wellness: [
      {
        title: "Fitness Studio",
        icon: "fa-dumbbell",
        img: "assets/images/gymsection14.png",
        alt: "Nestling Woods fitness studio"
      },
      {
        title: "Indoor Pool / Spa",
        icon: "fa-water-ladder",
        img: "assets/images/swimmingsection14.png",
        alt: "Nestling Woods indoor pool and spa"
      }
    ],
    recreation: [
      {
        title: "Clubhouse Lounge",
        icon: "fa-house-chimney-window",
        img: "assets/images/partysection14.png",
        alt: "Nestling Woods clubhouse lounge"
      },
      {
        title: "Kids Play Zone",
        icon: "fa-child-reaching",
        img: "assets/images/kidssection14.png",
        alt: "Nestling Woods kids play zone"
      },
      {
        title: "Landscaped Gardens",
        icon: "fa-tree",
        img: "assets/images/hillssection14.jpg",
        alt: "Nestling Woods landscaped gardens"
      }
    ],
    security: [
      {
        title: "Security & Convenience",
        icon: "fa-shield-halved",
        img: "assets/images/securitysection14.jpg",
        alt: "Nestling Woods security and convenience"
      }
    ]
  };

  function renderAmenities(type) {
    const items = amenityData[type] || amenityData.all;

    tabs.forEach((tab) => {
      const active = tab.dataset.amenityTab === type;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    grid.innerHTML = items.map((item) => `
      <article class="nw-amenity-card">
        <img src="${item.img}" alt="${item.alt}" loading="lazy">
        <div class="nw-amenity-card-caption">
          <i class="fa-solid ${item.icon}" aria-hidden="true"></i>
          <span>${item.title}</span>
        </div>
      </article>
    `).join("");
  }

  tabs.forEach((tab) => {
    const activate = () => renderAmenities(tab.dataset.amenityTab);
    tab.addEventListener("click", activate);
    tab.addEventListener("click", activate);
    tab.addEventListener("focus", activate);
  });

  renderAmenities("all");
})();


/* ============================================================
   Ring animation on scroll into view
   ============================================================ */
(function () {
  const ringFill = document.querySelector('.ring-fill');
  if (!ringFill) return;
 
  const r      = 88;
  const circ   = 2 * Math.PI * r;          // ≈ 552.92
  const pct    = 75;
  const filled = (pct / 100) * circ;       // ≈ 414.69
 
  // Start at 0
  ringFill.style.strokeDasharray  = `0 ${circ}`;
  ringFill.style.strokeDashoffset = '0';
  ringFill.style.transition       = 'stroke-dasharray 1.4s cubic-bezier(.2,.8,.2,1)';
 
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        requestAnimationFrame(() => {
          ringFill.style.strokeDasharray = `${filled} ${circ}`;
        });
        observer.disconnect();
      }
    });
  }, { threshold: 0.3 });
 
  observer.observe(document.querySelector('.milestone-section'));
 
  /* Bank items staggered reveal */
  const bankItems = [...document.querySelectorAll('.bank-item')];
  const bObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      bankItems.forEach((item, i) => {
        item.style.opacity  = '0';
        item.style.transform = 'translateY(14px)';
        item.style.transition = `opacity .5s ease ${i * 60}ms, transform .5s ease ${i * 60}ms`;
        setTimeout(() => {
          item.style.opacity   = '1';
          item.style.transform = 'translateY(0)';
        }, 80 + i * 60);
      });
      bObs.disconnect();
    });
  }, { threshold: 0.2 });
 
  bObs.observe(document.querySelector('.trust-panel'));
})();


/* ============================================================
   Subtle parallax on background image on mouse move
   (desktop only, respects reduced-motion)
   ============================================================ */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.innerWidth < 768) return;
 
  const section = document.querySelector('.cta-section');
  const bg      = document.querySelector('.cta-bg');
  if (!section || !bg) return;
 
  let raf = null;
 
  section.addEventListener('mousemove', (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      const rect = section.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;  // -0.5 → 0.5
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      const moveX = x * 14;
      const moveY = y * 10;
      bg.style.transform = `translate(${moveX}px, ${moveY}px) scale(1.04)`;
      bg.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)';
      raf = null;
    });
  });
 
  section.addEventListener('mouseleave', () => {
    bg.style.transform = 'translate(0,0) scale(1)';
    bg.style.transition = 'transform 1s cubic-bezier(.2,.8,.2,1)';
  });
})();
 
/* ============================================================
   Card entrance animation on load
   ============================================================ */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 
  const card = document.querySelector('.cta-card');
  if (!card) return;
 
  card.style.opacity   = '0';
  card.style.transform = 'translateY(28px)';
  card.style.transition = 'opacity .9s cubic-bezier(.2,.8,.2,1), transform .9s cubic-bezier(.2,.8,.2,1)';
 
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      card.style.opacity   = '1';
      card.style.transform = 'translateY(0)';
      obs.disconnect();
    });
  }, { threshold: 0.2 });
 
  obs.observe(card);
})();


const nwTestimonialsSlider = document.getElementById('nwTestimonialsSlider');
const nwTestimonialsProgress = document.getElementById('nwTestimonialsProgress');
const nwTestimonialsPrev = document.getElementById('nwTestimonialsPrev');
const nwTestimonialsNext = document.getElementById('nwTestimonialsNext');
const TOTAL_CARDS = 4;

function getCardStep() {
  const card = nwTestimonialsSlider.querySelector('.nw-testimonial-card');
  if (!card) return 492;
  const gap = parseFloat(window.getComputedStyle(nwTestimonialsSlider).columnGap || '22');
  return card.getBoundingClientRect().width + gap;
}

function updateTestimonialsProgress() {
  const max = nwTestimonialsSlider.scrollWidth - nwTestimonialsSlider.clientWidth;
  if (max <= 0) {
    nwTestimonialsProgress.style.transform = 'none';
    return;
  }
  const ratio = nwTestimonialsSlider.scrollLeft / max;
  const thumbPct = 100 / TOTAL_CARDS;
  nwTestimonialsProgress.style.width = thumbPct + '%';
  nwTestimonialsProgress.style.transform = 'translateX(' + (ratio * (TOTAL_CARDS - 1) * 100) + '%)';
}

nwTestimonialsPrev.addEventListener('click', () => {
  nwTestimonialsSlider.scrollBy({ left: -getCardStep(), behavior: 'smooth' });
});

nwTestimonialsNext.addEventListener('click', () => {
  nwTestimonialsSlider.scrollBy({ left: getCardStep(), behavior: 'smooth' });
});

nwTestimonialsSlider.addEventListener('scroll', updateTestimonialsProgress);
window.addEventListener('resize', updateTestimonialsProgress);
updateTestimonialsProgress();

let isDown = false;
let startX = 0;
let scrollStart = 0;

nwTestimonialsSlider.addEventListener('mousedown', (e) => {
  isDown = true;
  nwTestimonialsSlider.classList.add('is-dragging');
  startX = e.pageX;
  scrollStart = nwTestimonialsSlider.scrollLeft;
});

window.addEventListener('mouseup', () => {
  isDown = false;
  nwTestimonialsSlider.classList.remove('is-dragging');
});

nwTestimonialsSlider.addEventListener('mouseleave', () => {
  isDown = false;
  nwTestimonialsSlider.classList.remove('is-dragging');
});

nwTestimonialsSlider.addEventListener('mousemove', (e) => {
  if (!isDown) return;
  const delta = e.pageX - startX;
  nwTestimonialsSlider.scrollLeft = scrollStart - delta;
});
const TOTAL = 4;

function updateProgress() {
  const max = slider.scrollWidth - slider.clientWidth;
  if (max <= 0) { fill.style.transform = 'none'; return; }
  const ratio = slider.scrollLeft / max;
  const thumbPct = 100 / TOTAL;
  fill.style.width = thumbPct + '%';
  fill.style.transform = 'translateX(' + (ratio * (TOTAL - 1) * 100) + '%)';
}


const nwFaqData = [
  {
    key: "pricing",
    icon: "₹",
    title: "Price & Ownership",
    faqs: [
      {
        q: "How can I check the current price for Nestling Woods?",
        a: "The final offer may depend on the product type, floor, current availability and any active offer window. Use the Unlock Price or Owner Kit journey to get the latest commercial details from the sales team."
      },
      {
        q: "Is this suitable only for investors, or also for personal use?",
        a: "Nestling Woods is positioned as a fully furnished holiday-home product, so it can appeal to <strong>both</strong> end users looking for a hill retreat and buyers exploring a managed second-home asset."
      },
      {
        q: "Can I receive a written payment plan and complete cost sheet?",
        a: "Yes — the commercial sheet, payment plan and other cost details should be shared as part of the sales follow-up or owner-kit response."
      },
      {
        q: "Are there different options for Studio and 1 BHK units?",
        a: "Yes, the project mix section should guide buyers into the available product configurations. The exact inventory, facing and unit-specific details should come from the latest verified availability sheet."
      }
    ]
  },
  {
    key: "legal",
    icon: "✓",
    title: "Legal & RERA",
    faqs: [
      {
        q: "Is the project documentation and RERA information available?",
        a: "Yes, this FAQ section should reassure buyers that official project documentation, approvals and RERA-related details can be shared by the team. Only verified project data should be published on the live page."
      },
      {
        q: "Can I review documents before planning a site visit?",
        a: "Absolutely. Buyers who are evaluating from Chandigarh, NCR or outside the region may first request the Owner Kit, brochure, approvals and relevant project documents before visiting in person."
      },
      {
        q: "Will the team help explain ownership structure and paperwork?",
        a: "Yes. The page should communicate advisory support clearly — especially for outstation and second-home buyers who may need help understanding paperwork, booking flow and documentation requirements."
      }
    ]
  },
  {
    key: "furnishing",
    icon: "⌂",
    title: "Furnishing & Holiday Use",
    faqs: [
      {
        q: "Are the units fully furnished?",
        a: "Nestling Woods is positioned around fully furnished holiday homes. The exact furnishing inclusions should be shown in the furnishing/specification sections and backed by the official furnishing list."
      },
      {
        q: "Will the product feel ready-to-use for family stays?",
        a: "That is the intent. The website should communicate that the project is designed to feel practical for short stays, weekend use and relaxed hill-home living rather than an unfinished shell product."
      },
      {
        q: "Can I get furnishing details on WhatsApp or in the Owner Kit?",
        a: "Yes. A strong conversion flow is to send furnishing highlights, sample interior visuals and the broader owner kit through WhatsApp or gated lead capture."
      }
    ]
  },
  {
    key: "location",
    icon: "⌖",
    title: "Location & Site Visit",
    faqs: [
      {
        q: "Can I book a guided site visit for Nestling Woods?",
        a: "Yes. A site-visit CTA should remain visible throughout the landing page. The FAQ can reinforce that interested buyers may request guided site visits, travel guidance and appointment support."
      },
      {
        q: "Is this meant for local buyers only?",
        a: "No. The product positioning should support local, outstation, NRI and second-home buyers who want a clearer understanding of the project before travelling."
      },
      {
        q: "Can the team help with route guidance and location clarity?",
        a: "Yes. The location section plus advisor support should help buyers understand the approach, surroundings, convenience and site-visit planning."
      },
      {
        q: "Can I first explore the project remotely and then decide on a visit?",
        a: "Yes. The ideal flow is: explore the page, request the owner kit, review essentials like plans, visuals and documentation, then decide whether to schedule a private site visit."
      }
    ]
  }
];

let activeFaqCategory = "pricing";

const nwFaqTopicsEl = document.getElementById("nwFaqTopics");
const nwFaqListEl = document.getElementById("nwFaqList");

function renderFaqTopics() {
  nwFaqTopicsEl.innerHTML = nwFaqData.map(group => `
    <button
      class="nw-faq-topic ${group.key === activeFaqCategory ? 'active' : ''}"
      type="button"
      data-faq-topic="${group.key}"
    >
      <div class="nw-faq-topic-icon">${group.icon}</div>
      <div class="nw-faq-topic-title">${group.title}</div>
      <div class="nw-faq-topic-count">${group.faqs.length}</div>
    </button>
  `).join("");

  document.querySelectorAll("[data-faq-topic]").forEach(btn => {
    btn.addEventListener("click", () => {
      activeFaqCategory = btn.dataset.faqTopic;
      renderFaqTopics();
      renderFaqList();
    });
  });
}

function renderFaqList() {
  const group = nwFaqData.find(item => item.key === activeFaqCategory);
  if (!group) return;

  nwFaqListEl.innerHTML = group.faqs.map((item, index) => `
    <article class="nw-faq-item ${index === 0 ? 'open' : ''}">
      <button
        class="nw-faq-question"
        type="button"
        aria-expanded="${index === 0 ? 'true' : 'false'}"
      >
        <span>${item.q}</span>
        <i>+</i>
      </button>
      <div class="nw-faq-answer" style="${index === 0 ? 'max-height: 280px;' : ''}">
        <div class="nw-faq-answer-inner">${item.a}</div>
      </div>
    </article>
  `).join("");

  attachFaqEvents();
}

function attachFaqEvents() {
  document.querySelectorAll(".nw-faq-item").forEach(item => {
    const trigger = item.querySelector(".nw-faq-question");
    const answer = item.querySelector(".nw-faq-answer");

    trigger.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");

      // Close all
      document.querySelectorAll(".nw-faq-item").forEach(other => {
        other.classList.remove("open");
        other.querySelector(".nw-faq-question").setAttribute("aria-expanded", "false");
        other.querySelector(".nw-faq-answer").style.maxHeight = null;
      });

      // Open clicked if it was closed
      if (!isOpen) {
        item.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    });
  });
}

// Init
renderFaqTopics();
renderFaqList();


/* =========================
SECTION 18 JS
========================= */

const essentialsItems = document.querySelectorAll('.essentials-item');
const essentialsImages = document.querySelectorAll('.essentials-image');

essentialsItems.forEach(item => {

    item.addEventListener('mouseenter', () => {

        const target = item.dataset.target;

        essentialsItems.forEach(btn => {
            btn.classList.remove('active');
        });

        item.classList.add('active');

        essentialsImages.forEach(img => {

            img.classList.remove('active');

            if(img.dataset.preview === target){
                img.classList.add('active');
            }

        });

    });

});


/* =========================
   SECTION 20 JS
========================= */

const glow = document.querySelector(".glow");

document.addEventListener("mousemove", (e) => {

  const x = e.clientX / window.innerWidth;
  const y = e.clientY / window.innerHeight;

  glow.style.transform =
  `translate(-50%,-50%)
   translate(${x * 40}px, ${y * 40}px)`;

});


/* =========================
   SECTION 21 JS
========================= */

document.addEventListener("DOMContentLoaded", () => {

  const readMoreBtn =
    document.querySelector(".section21-btn");

  const modal =
    document.getElementById("section21Modal");

  const closeBtn =
    document.getElementById("section21Close");

  const overlay =
    document.querySelector(".section21-modal-overlay");

  /* open modal */

  readMoreBtn.addEventListener("click", (e) => {

    e.preventDefault();

    modal.classList.add("active");

    document.body.style.overflow = "hidden";
  });

  /* close modal */

  const closeModal = () => {

    modal.classList.remove("active");

    document.body.style.overflow = "";
  };

  /* close btn */

  closeBtn.addEventListener("click", closeModal);

  /* overlay click */

  overlay.addEventListener("click", closeModal);

  /* esc key */

  document.addEventListener("keydown", (e) => {

    if(e.key === "Escape"){
      closeModal();
    }

  });

});
