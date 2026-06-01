const body = document.body;
const menuToggle = document.querySelector(".menu-toggle");
const mobilePanel = document.querySelector(".mobile-panel");
const scrollSectionKey = "nestlingWoods:lastSection";

if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

function getCenteredSectionId() {
  const sections = [...document.querySelectorAll("main section[id]")];
  const midpoint = window.innerHeight / 2;
  const current = sections.find((section) => {
    const rect = section.getBoundingClientRect();
    return rect.top <= midpoint && rect.bottom >= midpoint;
  });

  return current?.id || "";
}

function restoreLandingScroll() {
  const navEntry = performance.getEntriesByType("navigation")[0];
  const isReload = navEntry?.type === "reload";
  const savedSection = sessionStorage.getItem(scrollSectionKey);
  const target = isReload && savedSection ? document.getElementById(savedSection) : null;

  if (target) {
    target.scrollIntoView({ block: "start" });
    return;
  }

  if (!isReload && location.hash) {
    history.replaceState(null, "", `${location.pathname}${location.search}`);
  }

  window.scrollTo(0, 0);
}

window.addEventListener("load", () => {
  requestAnimationFrame(restoreLandingScroll);
});

window.addEventListener("beforeunload", () => {
  const sectionId = getCenteredSectionId();
  if (sectionId) sessionStorage.setItem(scrollSectionKey, sectionId);
});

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
const aboutContent = aboutToggle?.closest(".about-content");

aboutToggle?.addEventListener("click", () => {
  const isExpanded = aboutToggle.getAttribute("aria-expanded") === "true";
  const nextState = !isExpanded;

  aboutToggle.setAttribute("aria-expanded", String(nextState));
  aboutToggle.textContent = nextState ? "Read Less" : "Read More";
  aboutContent?.classList.toggle("is-expanded", nextState);
  aboutToggle.classList.remove("is-hidden");
});

document.querySelectorAll("input[name='mobile']").forEach((input) => {
  input.addEventListener("input", () => {
    input.value = input.value.replace(/\D/g, "").slice(0, 10);
  });
});

const enquiryForm = document.querySelector("[data-enquiry-form]");
const enquiryModal = document.getElementById("enquiryModal");
const enquiryModalClose = document.querySelectorAll("[data-enquiry-modal-close]");

function closeEnquiryModal() {
  enquiryModal?.classList.remove("is-open");
  enquiryModal?.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

enquiryForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!enquiryForm.checkValidity()) {
    enquiryForm.reportValidity();
    return;
  }

  enquiryForm.reset();
  enquiryModal?.classList.add("is-open");
  enquiryModal?.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
});

enquiryModalClose.forEach((item) => {
  item.addEventListener("click", closeEnquiryModal);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && enquiryModal?.classList.contains("is-open")) {
    closeEnquiryModal();
  }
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
/* =========================================================
   VISUAL SHOWCASE SECTION JS
   ========================================================= */

const showcaseTabs = [...document.querySelectorAll("[data-showcase-tab]")];
const showcaseGrid = document.getElementById("showcaseGrid");
const showcaseDots = document.getElementById("showcaseDots");
const showcaseDescription = document.getElementById("showcaseDescription");

const showcaseModal = document.getElementById("showcaseModal");
const showcaseModalClose = document.getElementById("showcaseModalClose");
const showcaseModalMedia = document.getElementById("showcaseModalMedia");
const showcaseModalTitle = document.getElementById("showcaseModalTitle");
const showcaseModalText = document.getElementById("showcaseModalText");
const showcaseModalCategory = document.getElementById("showcaseModalCategory");
const showcaseModalViewing = document.getElementById("showcaseModalViewing");

const showcasePrev = document.querySelector(".showcase-prev");
const showcaseNext = document.querySelector(".showcase-next");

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
    category: "Sample Flat",
    description: "<strong>Sample Flat:</strong> Furnished Studio and 1 BHK mood visuals showing kitchen, lounge, bedroom and bath quality for holiday-home buyers.",
    items: [
      ["Modular Island Kitchen", "assets/images/sampleflatkitchensection12.png", "image", "A practical island kitchen visual showing storage, counters and furnished daily-use planning."],
      ["Sunlit Living Lounge", "assets/images/sampleflatsunlightsection12.webp", "image", "A bright living lounge visual with natural light, soft furnishing and holiday-home comfort."],
      ["Luxury Bathroom Suite", "assets/images/sampleflatbathroomsection12.webp", "image", "A premium bath visual showing finish quality, lighting and modern surface detailing."],
      ["Family Living Area", "assets/images/sampleflatfamilysection12.webp", "image", "A spacious family area visual with open proportions and furnished comfort."],
      ["Premium Lounge Interior", "assets/images/sampleflatluxuryinteriorsection12.webp", "image", "A refined lounge view showing material depth, curated lighting and comfortable proportions."],
      ["Classic Bedroom Finish", "assets/images/sampleflatbedroomsection12.webp", "image", "A calm bedroom visual showing ready-to-stay furnishing and soft interior mood."]
    ]
  },
  walkthrough: {
    category: "Walkthrough",
    description: "<strong>Walkthrough:</strong> A guided visual journey from arrival to suite interiors, amenities and owner experience.",
    items: [
      ["Project Walkthrough Preview", "assets/images/projectWalkThrough.mp4", "video", "A guided walkthrough preview for understanding the complete project experience."]
    ]
  },
  exterior: {
    category: "Exterior",
    description: "<strong>Exterior:</strong> Elevation, tower language, landscape mood, arrival and outdoor experience around Nestling Woods.",
    items: [
      ["Forest-Facing Elevation", "assets/images/extiriorsection.webp", "image", "Exterior elevation visual with forest-facing project mood."],
      ["Arrival Driveway", "assets/images/extiriorsection2.webp", "image", "Arrival driveway visual showing approach and entry experience."],
      ["Tower & Landscape View", "assets/images/extiriorsection3.webp", "image", "Tower and landscape view showing project scale and outdoor planning."],
      ["Evening Exterior Mood", "assets/images/extiriorsection4.webp", "image", "Evening exterior visual with warm lighting and premium arrival feel."],
      ["Clubhouse Outside View", "assets/images/extiriorsection5.webp", "image", "Clubhouse exterior view showing lifestyle and amenity presence."],
      ["Misty Kasauli Setting", "assets/images/extiriorsection6.webp", "image", "Misty setting visual showing hill-home atmosphere and surrounding mood."]
    ]
  },
  construction: {
    category: "Construction",
    description: "<strong>Construction:</strong> Progress visuals, site status, structure updates and milestone documentation for trust-building.",
    update: "Last Updated: May 15, 2026 - 85% Construction Complete",
    items: [
      ["Current Site Progress", "assets/images/construction1.webp", "image", "Current construction progress visual for site-status clarity."],
      ["Tower Work Update", "assets/images/construction2.webp", "image", "Tower work update showing ongoing project development."],
      ["Structure Progress", "assets/images/construction3.webp", "image", "Structure progress visual for buyer trust and documentation."],
      ["Site Activity View", "assets/images/construction4.webp", "image", "Active site-work visual showing construction movement."],
      ["Milestone Documentation", "assets/images/construction5.webp", "image", "Milestone documentation visual for progress verification."],
      ["Construction Status Proof", "assets/images/construction6.webp", "image", "Construction status proof visual for buyer confidence."]
    ]
  }
};

let activeShowcaseType = "sample";
let activeMobileSlide = 0;
let showcaseTouchStartX = 0;
let showcaseTouchStartY = 0;
let showcaseSwipeMoved = false;

function isShowcaseMobile() {
  return window.matchMedia("(max-width: 760px)").matches;
}

function createShowcaseCard(item, index) {
  const [title, src, type, text] = item;
  const media = type === "video"
    ? `<video src="${src}" muted playsinline preload="metadata"></video><span class="showcase-play" aria-hidden="true"></span>`
    : `<img src="${src}" alt="${title}" loading="lazy" decoding="async">`;

  return `
    <article class="showcase-card ${index === 0 ? "is-mobile-active" : ""} ${type === "video" ? "showcase-card-video" : ""}"
      data-showcase-title="${title}"
      data-showcase-src="${src}"
      data-showcase-type="${type}"
      data-showcase-text="${text}"
      tabindex="0">
      ${media}
      <div class="showcase-caption">
        <strong>${title}</strong>
        <button type="button" aria-label="Open ${title}">${showcaseExpandIcon}</button>
      </div>
    </article>`;
}

function renderShowcaseDots(count) {
  if (!showcaseDots) return;

  showcaseDots.innerHTML = Array.from({ length: count }, (_, index) => {
    return `<button class="showcase-dot ${index === 0 ? "is-active" : ""}" type="button" aria-label="Show image ${index + 1}" data-showcase-dot="${index}"></button>`;
  }).join("");

  document.querySelectorAll("[data-showcase-dot]").forEach((dot) => {
    dot.addEventListener("click", () => updateMobileSlide(Number(dot.dataset.showcaseDot)));
  });
}

function updateMobileSlide(index) {
  const cards = [...document.querySelectorAll(".showcase-card")];
  if (!cards.length) return;

  activeMobileSlide = (index + cards.length) % cards.length;

  cards.forEach((card, i) => {
    card.classList.toggle("is-mobile-active", i === activeMobileSlide);
  });

  document.querySelectorAll(".showcase-dot").forEach((dot, i) => {
    dot.classList.toggle("is-active", i === activeMobileSlide);
  });
}

function openShowcaseModal(card) {
  const title = card.dataset.showcaseTitle;
  const src = card.dataset.showcaseSrc;
  const type = card.dataset.showcaseType;
  const text = card.dataset.showcaseText || "Full visual preview for this gallery item.";
  const category = showcaseData[activeShowcaseType]?.category || "Project Gallery";

  showcaseModalMedia.innerHTML = type === "video"
    ? `<video src="${src}" controls autoplay playsinline></video>`
    : `<img src="${src}" alt="${title}">`;

  showcaseModalTitle.textContent = title;
  showcaseModalText.textContent = text;
  showcaseModalCategory.textContent = category;
  showcaseModalViewing.textContent = type === "video" ? "Video Preview" : "Full Image";

  showcaseModal.classList.add("is-open");
  showcaseModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("showcase-modal-open");
}

function closeShowcaseModal() {
  showcaseModal.classList.remove("is-open");
  showcaseModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("showcase-modal-open");
  showcaseModalMedia.innerHTML = "";
}

function bindShowcaseCards() {
  document.querySelectorAll(".showcase-card").forEach((card) => {
    card.addEventListener("click", () => {
      if (showcaseSwipeMoved) return;
      openShowcaseModal(card);
    });

    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openShowcaseModal(card);
      }
    });
  });
}

function bindShowcaseSwipe() {
  if (!showcaseGrid) return;

  showcaseGrid.addEventListener("touchstart", (event) => {
    if (!isShowcaseMobile() || showcaseModal?.classList.contains("is-open")) return;
    const touch = event.touches[0];
    showcaseTouchStartX = touch.clientX;
    showcaseTouchStartY = touch.clientY;
    showcaseSwipeMoved = false;
  }, { passive: true });

  showcaseGrid.addEventListener("touchend", (event) => {
    if (!isShowcaseMobile() || showcaseModal?.classList.contains("is-open")) return;
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - showcaseTouchStartX;
    const deltaY = touch.clientY - showcaseTouchStartY;

    if (Math.abs(deltaX) < 42 || Math.abs(deltaX) < Math.abs(deltaY)) return;

    showcaseSwipeMoved = true;
    updateMobileSlide(activeMobileSlide + (deltaX < 0 ? 1 : -1));
    window.setTimeout(() => {
      showcaseSwipeMoved = false;
    }, 180);
  }, { passive: true });
}

function renderShowcase(type = "sample") {
  const data = showcaseData[type];
  if (!data || !showcaseGrid || !showcaseDescription) return;

  activeShowcaseType = type;
  activeMobileSlide = 0;

  showcaseTabs.forEach((tab) => {
    const isActive = tab.dataset.showcaseTab === type;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));

    if (isActive && isShowcaseMobile()) {
      tab.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  });

  showcaseDescription.innerHTML = data.description;
  showcaseGrid.classList.toggle("is-video-grid", type === "walkthrough");
  showcaseGrid.innerHTML = `${data.update ? `<div class="showcase-update">${data.update}</div>` : ""}${data.items.map(createShowcaseCard).join("")}`;

  renderShowcaseDots(data.items.length);
  bindShowcaseCards();
}

showcaseTabs.forEach((tab) => {
  tab.addEventListener("click", () => renderShowcase(tab.dataset.showcaseTab));
});

showcasePrev?.addEventListener("click", () => {
  const index = showcaseTabs.findIndex((tab) => tab.classList.contains("is-active"));
  renderShowcase(showcaseTabs[(index - 1 + showcaseTabs.length) % showcaseTabs.length].dataset.showcaseTab);
});

showcaseNext?.addEventListener("click", () => {
  const index = showcaseTabs.findIndex((tab) => tab.classList.contains("is-active"));
  renderShowcase(showcaseTabs[(index + 1) % showcaseTabs.length].dataset.showcaseTab);
});

showcaseModalClose?.addEventListener("click", closeShowcaseModal);

showcaseModal?.addEventListener("click", (event) => {
  if (event.target === showcaseModal) closeShowcaseModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && showcaseModal?.classList.contains("is-open")) {
    closeShowcaseModal();
  }
});

renderShowcase("sample");
bindShowcaseSwipe();
/* =========================================================
   LOCATION SECTION JS
   ========================================================= */

(function () {
  "use strict";

  const tabs = document.querySelectorAll("[data-nw-loc-tab]");
  const panelIllus = document.getElementById("nwLocPanelIllustration");
  const panelGoogle = document.getElementById("nwLocPanelGoogle");
  const lightbox = document.getElementById("nwLocLightbox");
  const lightboxImg = document.getElementById("nwLocLightboxImg");
  const lightboxClose = document.getElementById("nwLocLightboxClose");
  const fsOpenIllus = document.getElementById("nwLocFullscreenOpen");
  const fsOpenGoogle = document.getElementById("nwLocFullscreenOpenGoogle");
  const detailLink = document.getElementById("nwLocDetailMap");
  const mapImg = document.querySelector(".nw-loc-illus-img");

  if (!tabs.length) return;

  function showPanel(type) {
    tabs.forEach((tab) => {
      const active = tab.dataset.nwLocTab === type;
      tab.classList.toggle("nw-loc-tab--active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    panelIllus?.classList.toggle("nw-loc-panel--active", type === "illustration");
    panelGoogle?.classList.toggle("nw-loc-panel--active", type === "google");

    panelIllus?.setAttribute("aria-hidden", String(type !== "illustration"));
    panelGoogle?.setAttribute("aria-hidden", String(type !== "google"));
  }

  function openLightbox() {
    if (!lightbox || !lightboxImg) return;

    lightboxImg.src = mapImg?.getAttribute("src") || "assets/images/locationMapsection13.webp";
    lightbox.classList.add("nw-loc-lightbox--open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("nw-loc-modal-open");
  }

  function closeLightbox() {
    lightbox?.classList.remove("nw-loc-lightbox--open");
    lightbox?.setAttribute("aria-hidden", "true");
    document.body.classList.remove("nw-loc-modal-open");
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => showPanel(tab.dataset.nwLocTab));
  });

  fsOpenIllus?.addEventListener("click", openLightbox);
  fsOpenGoogle?.addEventListener("click", openLightbox);
  detailLink?.addEventListener("click", openLightbox);
  lightboxClose?.addEventListener("click", closeLightbox);

  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox?.classList.contains("nw-loc-lightbox--open")) {
      closeLightbox();
    }
  });
})();

/* =========================================================
   AMENITIES SECTION JS
   ========================================================= */

(function () {
  const grid = document.getElementById("nwAmenitiesGrid");
  const dots = document.getElementById("nwAmenitiesDots");
  const tabs = [...document.querySelectorAll("[data-amenity-tab]")];
  const prev = document.querySelector(".nw-amenities-prev");
  const next = document.querySelector(".nw-amenities-next");

  const modal = document.getElementById("nwAmenityModal");
  const modalImg = document.getElementById("nwAmenityModalImg");
  const modalLabel = document.getElementById("nwAmenityModalLabel");
  const modalClose = document.getElementById("nwAmenityModalClose");

  if (!grid || !tabs.length) return;

  const amenityData = {
    all: [
      { title: "Clubhouse Lounge", icon: "fa-house-chimney-window", img: "assets/images/partysection14.png", alt: "Nestling Woods clubhouse lounge" },
      { title: "Fitness Studio", icon: "fa-dumbbell", img: "assets/images/gymsection14.png", alt: "Nestling Woods fitness studio" },
      { title: "Landscaped Gardens", icon: "fa-tree", img: "assets/images/hillssection14.jpg", alt: "Nestling Woods landscaped gardens" },
      { title: "Kids Play Zone", icon: "fa-child-reaching", img: "assets/images/kidssection14.png", alt: "Nestling Woods kids play zone" },
      { title: "Indoor Pool / Spa", icon: "fa-water-ladder", img: "assets/images/swimmingsection14.png", alt: "Nestling Woods indoor pool and spa" },
      { title: "Security & Convenience", icon: "fa-shield-halved", img: "assets/images/securitysection14.jpg", alt: "Nestling Woods security and convenience" }
    ],
    wellness: [
      { title: "Fitness Studio", icon: "fa-dumbbell", img: "assets/images/gymsection14.png", alt: "Nestling Woods fitness studio" },
      { title: "Indoor Pool / Spa", icon: "fa-water-ladder", img: "assets/images/swimmingsection14.png", alt: "Nestling Woods indoor pool and spa" }
    ],
    recreation: [
      { title: "Clubhouse Lounge", icon: "fa-house-chimney-window", img: "assets/images/partysection14.png", alt: "Nestling Woods clubhouse lounge" },
      { title: "Kids Play Zone", icon: "fa-child-reaching", img: "assets/images/kidssection14.png", alt: "Nestling Woods kids play zone" },
      { title: "Landscaped Gardens", icon: "fa-tree", img: "assets/images/hillssection14.jpg", alt: "Nestling Woods landscaped gardens" }
    ],
    security: [
      { title: "Security & Convenience", icon: "fa-shield-halved", img: "assets/images/securitysection14.jpg", alt: "Nestling Woods security and convenience" }
    ]
  };

  let activeSlide = 0;
  let touchStartX = 0;
  let touchStartY = 0;
  let swipeMoved = false;

  function renderCards(type = "all") {
    const items = amenityData[type] || amenityData.all;
    activeSlide = 0;

    tabs.forEach((tab) => {
      const active = tab.dataset.amenityTab === type;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      if (active && window.innerWidth <= 760) {
        tab.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    });

    grid.innerHTML = items.map((item, index) => `
      <article class="nw-amenity-card ${index === 0 ? "is-mobile-active" : ""}" data-title="${item.title}" data-img="${item.img}" data-alt="${item.alt}">
        <img src="${item.img}" alt="${item.alt}" loading="lazy" decoding="async">
        <div class="nw-amenity-card-caption">
          <i class="fa-solid ${item.icon}" aria-hidden="true"></i>
          <span>${item.title}</span>
        </div>
      </article>
    `).join("");

    renderDots(items.length);
    bindCards();
  }

  function renderDots(count) {
    if (!dots) return;

    dots.innerHTML = Array.from({ length: count }, (_, index) =>
      `<button class="nw-amenity-dot ${index === 0 ? "is-active" : ""}" type="button" data-dot="${index}" aria-label="Show amenity ${index + 1}"></button>`
    ).join("");

    dots.querySelectorAll("[data-dot]").forEach((dot) => {
      dot.addEventListener("click", () => updateSlide(Number(dot.dataset.dot)));
    });
  }

  function updateSlide(index) {
    const cards = [...document.querySelectorAll(".nw-amenity-card")];
    if (!cards.length || !dots) return;

    activeSlide = (index + cards.length) % cards.length;

    cards.forEach((card, i) => card.classList.toggle("is-mobile-active", i === activeSlide));
    dots.querySelectorAll(".nw-amenity-dot").forEach((dot, i) => dot.classList.toggle("is-active", i === activeSlide));
  }

  function bindCards() {
    document.querySelectorAll(".nw-amenity-card").forEach((card) => {
      card.addEventListener("click", () => {
        if (swipeMoved) return;
        if (!modal || !modalImg || !modalLabel) return;

        modalImg.src = card.dataset.img;
        modalImg.alt = card.dataset.alt;
        modalLabel.textContent = card.dataset.title;
        modal.classList.add("is-open");
        modal.setAttribute("aria-hidden", "false");
        document.body.classList.add("nw-amenity-modal-open");
      });
    });
  }

  function bindSwipe() {
    grid.addEventListener("touchstart", (event) => {
      if (window.innerWidth > 760 || modal?.classList.contains("is-open")) return;
      const touch = event.touches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
      swipeMoved = false;
    }, { passive: true });

    grid.addEventListener("touchend", (event) => {
      if (window.innerWidth > 760 || modal?.classList.contains("is-open")) return;
      const touch = event.changedTouches[0];
      const deltaX = touch.clientX - touchStartX;
      const deltaY = touch.clientY - touchStartY;

      if (Math.abs(deltaX) < 42 || Math.abs(deltaX) < Math.abs(deltaY)) return;

      swipeMoved = true;
      updateSlide(activeSlide + (deltaX < 0 ? 1 : -1));
      window.setTimeout(() => {
        swipeMoved = false;
      }, 180);
    }, { passive: true });
  }

  function closeModal() {
    if (!modal || !modalImg) return;

    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("nw-amenity-modal-open");
    modalImg.src = "";
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => renderCards(tab.dataset.amenityTab));
  });

  prev?.addEventListener("click", () => {
    const index = tabs.findIndex((tab) => tab.classList.contains("is-active"));
    renderCards(tabs[(index - 1 + tabs.length) % tabs.length].dataset.amenityTab);
  });

  next?.addEventListener("click", () => {
    const index = tabs.findIndex((tab) => tab.classList.contains("is-active"));
    renderCards(tabs[(index + 1) % tabs.length].dataset.amenityTab);
  });

  modalClose?.addEventListener("click", closeModal);

  modal?.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal?.classList.contains("is-open")) {
      closeModal();
    }
  });

  renderCards("all");
  bindSwipe();
})();
/* =========================================================
   SECTION 15 — CONSTRUCTION MILESTONES JS
   ========================================================= */

(function () {
  const section = document.querySelector(".milestone-section");
  const ring = document.querySelector(".ring-fill");

  if (!section || !ring) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        section.classList.remove("is-visible");
        ring.style.animation = "none";
        void ring.offsetWidth;

        if (entry.isIntersecting) {
          ring.style.animation = "";
          section.classList.add("is-visible");
        }
      });
    },
    { threshold: 0.35 }
  );

  observer.observe(section);
})();
/* ============================================================
   SECTION 15 — BREATHING CTA JS
   ============================================================ */

(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (window.innerWidth < 768) return;

  const section = document.querySelector(".cta-section");
  const bg = document.querySelector(".cta-bg");
  if (!section || !bg) return;

  let raf = null;

  section.addEventListener("mousemove", (e) => {
    if (raf) return;

    raf = requestAnimationFrame(() => {
      const rect = section.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      bg.style.transform = `translate(${x * 12}px, ${y * 8}px) scale(1.035)`;
      bg.style.transition = "transform .6s cubic-bezier(.2,.8,.2,1)";
      raf = null;
    });
  });

  section.addEventListener("mouseleave", () => {
    bg.style.transform = "translate(0,0) scale(1)";
    bg.style.transition = "transform 1s cubic-bezier(.2,.8,.2,1)";
  });
})();

(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const card = document.querySelector(".cta-card");
  if (!card) return;

  card.style.opacity = "0";
  card.style.transform = "translateY(24px)";
  card.style.transition = "opacity .9s cubic-bezier(.2,.8,.2,1), transform .9s cubic-bezier(.2,.8,.2,1)";

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      card.style.opacity = "1";
      card.style.transform = "translateY(0)";
      obs.disconnect();
    });
  }, { threshold: 0.22 });

  obs.observe(card);
})();

/* =========================================================
   SECTION 16 — TESTIMONIALS JS
   ========================================================= */

(function () {
  const slider = document.getElementById("nwTestimonialsSlider");
  const progress = document.getElementById("nwTestimonialsProgress");
  const prev = document.getElementById("nwTestimonialsPrev");
  const next = document.getElementById("nwTestimonialsNext");

  if (!slider || !progress) return;

  const totalCards = slider.querySelectorAll(".nw-testimonial-card").length || 1;

  function getCardStep() {
    const card = slider.querySelector(".nw-testimonial-card");
    if (!card) return 330;

    const styles = window.getComputedStyle(slider);
    const gap = parseFloat(styles.columnGap || styles.gap || "18") || 18;

    return card.getBoundingClientRect().width + gap;
  }

  function updateProgress() {
    const max = slider.scrollWidth - slider.clientWidth;

    progress.style.width = `${100 / totalCards}%`;

    if (max <= 0) {
      progress.style.transform = "translateX(0)";
      return;
    }

    const ratio = slider.scrollLeft / max;
    progress.style.transform = `translateX(${ratio * (totalCards - 1) * 100}%)`;
  }

  prev?.addEventListener("click", () => {
    slider.scrollBy({ left: -getCardStep(), behavior: "smooth" });
  });

  next?.addEventListener("click", () => {
    slider.scrollBy({ left: getCardStep(), behavior: "smooth" });
  });

  slider.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);

  let isDown = false;
  let startX = 0;
  let scrollStart = 0;

  slider.addEventListener("mousedown", (event) => {
    isDown = true;
    slider.classList.add("is-dragging");
    startX = event.pageX;
    scrollStart = slider.scrollLeft;
  });

  window.addEventListener("mouseup", () => {
    isDown = false;
    slider.classList.remove("is-dragging");
  });

  slider.addEventListener("mouseleave", () => {
    isDown = false;
    slider.classList.remove("is-dragging");
  });

  slider.addEventListener("mousemove", (event) => {
    if (!isDown) return;
    event.preventDefault();

    const delta = event.pageX - startX;
    slider.scrollLeft = scrollStart - delta;
  });

  updateProgress();
})();

/* ============================================================
   SECTION 17 — FAQ JS (UPDATED)
   ============================================================ */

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
        a: "Nestling Woods is positioned as a fully furnished holiday-home product, and buyers exploring a managed second-home asset."
      },
      {
        q: "Can I receive a written payment plan and complete cost sheet?",
        a: "Yes. The commercial sheet, payment plan and other cost details can be shared by the sales team."
      },
      {
        q: "Are there different options for Studio and 1 BHK units?",
        a: "Yes. The exact inventory, facing and unit-specific details should come from the latest verified availability sheet."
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
        a: "Yes. Official project documentation and approvals can be shared by the sales team."
      },
      {
        q: "Can I review documents before planning a site visit?",
        a: "Absolutely. Buyers may first request the Owner Kit and relevant project documents."
      },
      {
        q: "Will the team help explain ownership structure and paperwork?",
        a: "Yes. Advisory support is available for buyers who need clarity on documentation."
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
        a: "Nestling Woods is positioned around fully furnished holiday homes."
      },
      {
        q: "Will the product feel ready-to-use for family stays?",
        a: "Yes. It is designed to be practical for weekend and holiday living."
      },
      {
        q: "Can I get furnishing details in the Owner Kit?",
        a: "Yes. Furnishing highlights and specifications can be shared."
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
        a: "Yes. Guided site visits can be scheduled with the sales team."
      },
      {
        q: "Is this meant for local buyers only?",
        a: "No. It is suitable for local, outstation and second-home buyers."
      },
      {
        q: "Can the team help with route guidance and location clarity?",
        a: "Yes. The team can assist with route guidance and location information."
      },
      {
        q: "Can I first explore the project remotely and then decide on a visit?",
        a: "Yes. Buyers can review project information and then plan a site visit."
      }
    ]
  }
];

/* ============================================================
   ELEMENTS
   ============================================================ */

const nwFaqTopicsEl = document.getElementById("nwFaqTopics");
const nwFaqListEl = document.getElementById("nwFaqList");

const nwFaqPrev = document.getElementById("nwFaqPrev");
const nwFaqNext = document.getElementById("nwFaqNext");

let activeFaqCategory = "pricing";

/* ============================================================
   RENDER TABS
   ============================================================ */

function renderFaqTopics() {

  nwFaqTopicsEl.innerHTML = nwFaqData.map(group => `
    <button
      class="nw-faq-topic ${group.key === activeFaqCategory ? "active" : ""}"
      type="button"
      data-faq-topic="${group.key}"
    >
      <div class="nw-faq-topic-icon">${group.icon}</div>

      <div class="nw-faq-topic-title">
        ${group.title}
      </div>

      <div class="nw-faq-topic-count">
        ${group.faqs.length}
      </div>
    </button>
  `).join("");

  const topicButtons =
    nwFaqTopicsEl.querySelectorAll("[data-faq-topic]");

  topicButtons.forEach(btn => {

    btn.addEventListener("click", () => {

      activeFaqCategory =
        btn.dataset.faqTopic;

      renderFaqTopics();
      renderFaqList();

      const activeBtn =
        nwFaqTopicsEl.querySelector(".active");

      if (activeBtn && window.innerWidth <= 760) {

        activeBtn.scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "nearest"
        });
      }
    });
  });
}

/* ============================================================
   RENDER FAQS
   ============================================================ */

function renderFaqList() {

  const group =
    nwFaqData.find(
      item => item.key === activeFaqCategory
    );

  if (!group) return;

  nwFaqListEl.innerHTML =
    group.faqs.map((item, index) => `

      <article class="nw-faq-item ${index === 0 ? "open" : ""}">

        <button
          class="nw-faq-question"
          type="button"
          aria-expanded="${index === 0}"
        >

          <span>${item.q}</span>

          <i aria-hidden="true"></i>

        </button>

        <div class="nw-faq-answer">

          <div class="nw-faq-answer-inner">
            ${item.a}
          </div>

        </div>

      </article>

    `).join("");

  document
    .querySelectorAll(".nw-faq-item")
    .forEach(item => {

      const answer =
        item.querySelector(".nw-faq-answer");

      if (
        item.classList.contains("open")
        && answer
      ) {
        answer.style.maxHeight =
          answer.scrollHeight + "px";
      }
    });

  attachFaqEvents();
}

/* ============================================================
   ACCORDION
   ============================================================ */

function attachFaqEvents() {

  document
    .querySelectorAll(".nw-faq-item")
    .forEach(item => {

      const trigger =
        item.querySelector(".nw-faq-question");

      const answer =
        item.querySelector(".nw-faq-answer");

      if (!trigger || !answer) return;

      trigger.addEventListener("click", () => {

        const isOpen =
          item.classList.contains("open");

        document
          .querySelectorAll(".nw-faq-item")
          .forEach(other => {

            other.classList.remove("open");

            const otherAnswer =
              other.querySelector(".nw-faq-answer");

            const otherTrigger =
              other.querySelector(".nw-faq-question");

            if (otherAnswer) {
              otherAnswer.style.maxHeight = null;
            }

            if (otherTrigger) {
              otherTrigger.setAttribute(
                "aria-expanded",
                "false"
              );
            }
          });

        if (!isOpen) {

          item.classList.add("open");

          trigger.setAttribute(
            "aria-expanded",
            "true"
          );

          answer.style.maxHeight =
            answer.scrollHeight + "px";
        }
      });
    });
}

/* ============================================================
   MOBILE TAB ARROWS
   ============================================================ */

if (nwFaqPrev) {

  nwFaqPrev.addEventListener("click", () => {

    nwFaqTopicsEl.scrollBy({
      left: -180,
      behavior: "smooth"
    });

  });

}

if (nwFaqNext) {

  nwFaqNext.addEventListener("click", () => {

    nwFaqTopicsEl.scrollBy({
      left: 180,
      behavior: "smooth"
    });

  });

}

/* ============================================================
   INIT
   ============================================================ */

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

(function () {
  const dot = document.querySelector(".visit-pulse-dot");
  const map = document.querySelector(".visit-left");

  if (!dot || !map) return;

  map.addEventListener("mousemove", (e) => {
    if (window.innerWidth < 768) return;

    const rect = map.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    dot.style.transform = `translate(calc(-50% + ${x * 18}px), calc(-50% + ${y * 14}px))`;
  });

  map.addEventListener("mouseleave", () => {
    dot.style.transform = "translate(-50%, -50%)";
  });
})();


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


/* =========================
SECTION 18 : PROJECT ESSENTIALS JS
========================= */

(function () {
  const items = document.querySelectorAll(".essentials-item");
  const images = document.querySelectorAll(".essentials-image");

  if (!items.length || !images.length) return;

  function setActive(target) {
    items.forEach((item) => {
      item.classList.toggle("active", item.dataset.target === target);
    });

    images.forEach((image) => {
      image.classList.toggle("active", image.dataset.preview === target);
    });
  }

  items.forEach((item) => {
    const target = item.dataset.target;

    item.addEventListener("mouseenter", () => setActive(target));
    item.addEventListener("focus", () => setActive(target));
    item.addEventListener("touchstart", () => setActive(target), { passive: true });
  });
})();

/* =========================
   FOOTER ACCORDION + LEGAL MODAL
========================= */

(function () {
  const accordions = [...document.querySelectorAll(".nw-footer-accordion")];
  const toggles = [...document.querySelectorAll(".nw-footer-accordion-toggle")];
  const legalLinks = [...document.querySelectorAll("[data-footer-legal]")];
  const modal = document.getElementById("nwFooterLegalModal");
  const modalTitle = document.getElementById("nwFooterLegalTitle");
  const modalText = document.getElementById("nwFooterLegalText");
  const modalClose = document.getElementById("nwFooterLegalClose");

  const legalContent = {
    privacy: {
      title: "Privacy Policy",
      text: "Buyer enquiry details are used only for project follow-up, owner-kit sharing, site visit coordination and related advisory communication."
    },
    terms: {
      title: "Terms & Conditions",
      text: "All project information is shared for buyer assistance. Final purchase decisions should be based on verified documents, official communication and written commercial details."
    },
    disclaimer: {
      title: "Project Disclaimer",
      text: "Images, furniture, decor, pricing, offers, layouts, and timelines are representational or subject to change. Buyers should verify all details before booking."
    },
    rera: {
      title: "RERA Verification",
      text: "RERA details should be verified from official records before booking. Published information must remain aligned with verified project documentation."
    },
    booking: {
      title: "Booking Policy",
      text: "Booking flow, availability, payment plan and cancellation terms should be confirmed in writing with the project team before payment."
    }
  };

  function setAccordion(accordion, open) {
    const toggle = accordion.querySelector(".nw-footer-accordion-toggle");
    accordion.classList.toggle("is-open", open);
    toggle?.setAttribute("aria-expanded", String(open));
  }

  toggles.forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const accordion = toggle.closest(".nw-footer-accordion");
      if (!accordion) return;
      const shouldOpen = !accordion.classList.contains("is-open");
      if (window.matchMedia("(max-width: 560px)").matches && shouldOpen) {
        accordions.forEach((item) => setAccordion(item, item === accordion));
        return;
      }
      setAccordion(accordion, shouldOpen);
    });
  });

  function openLegalModal(type) {
    const content = legalContent[type] || legalContent.disclaimer;
    if (!modal || !modalTitle || !modalText) return;
    modalTitle.textContent = content.title;
    modalText.textContent = content.text;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLegalModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  legalLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      openLegalModal(link.dataset.footerLegal);
    });
  });

  modalClose?.addEventListener("click", closeLegalModal);
  modal?.querySelector("[data-footer-legal-close]")?.addEventListener("click", closeLegalModal);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeLegalModal();
  });

  if (accordions.length) {
    accordions.forEach((accordion) => {
      setAccordion(accordion, accordion.classList.contains("nw-footer-contact"));
    });
  }
})();
