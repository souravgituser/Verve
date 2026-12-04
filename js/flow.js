/**
 * VerveHealth — Shared Storefront, Cart, Intake Wizard, Checkout & Order Flow
 */
const VERVE_PRODUCTS = [
  {
    id: "glp1-injection",
    name: "GLP-1 Weekly Injection",
    category: "weight-loss",
    categoryLabel: "Weight Loss",
    format: "injection",
    formatLabel: "Injection",
    monthlyPrice: 129,
    quarterlyPrice: 103,
    image: "assets/images/product-injection.jpg",
    desc: "Once-weekly metabolic injection supporting appetite regulation, glucose balance, and steady weight loss.",
    badge: "Most Popular",
  },
  {
    id: "metabolic-capsule",
    name: "Metabolic Burn Capsules",
    category: "weight-loss",
    categoryLabel: "Weight Loss",
    format: "capsule",
    formatLabel: "Capsule",
    monthlyPrice: 79,
    quarterlyPrice: 63,
    image: "assets/images/product-capsule.jpg",
    desc: "Needle-free daily prescription oral capsules engineered to curb evening cravings and elevate resting energy.",
    badge: "Needle-Free",
  },
  {
    id: "lipo-b12-injection",
    name: "B12 + Lipo Injection",
    category: "weight-loss",
    categoryLabel: "Weight Loss",
    format: "injection",
    formatLabel: "Injection",
    monthlyPrice: 89,
    quarterlyPrice: 71,
    image: "assets/images/product-b12-injection.jpg",
    desc: "Targeted MIC amino acids paired with methylcobalamin B12 to support fat metabolism and clean cellular stamina.",
    badge: "Energy Boost",
  },
  {
    id: "vitality-capsule",
    name: "Vitality Booster Capsules",
    category: "sex-booster",
    categoryLabel: "Sex Booster",
    format: "capsule",
    formatLabel: "Capsule",
    monthlyPrice: 49,
    quarterlyPrice: 39,
    image: "assets/images/product-vitality-capsule.jpg",
    desc: "Fast-acting or daily physician-prescribed sexual booster capsules supporting circulation, endurance, and confidence.",
    badge: "Rapid Onset",
  },
  {
    id: "peptide-libido-injection",
    name: "Peptide Libido Injection",
    category: "sex-booster",
    categoryLabel: "Sex Booster",
    format: "injection",
    formatLabel: "Injection",
    monthlyPrice: 119,
    quarterlyPrice: 95,
    image: "assets/images/product-peptide-injection.jpg",
    desc: "Micro-dosed clinical peptide protocol tailored for men and women seeking heightened desire and responsiveness.",
    badge: "Targeted Rx",
  },
  {
    id: "stamina-drive-capsule",
    name: "Hormone & Stamina Capsules",
    category: "sex-booster",
    categoryLabel: "Sex Booster",
    format: "capsule",
    formatLabel: "Capsule",
    monthlyPrice: 69,
    quarterlyPrice: 55,
    image: "assets/images/product-stamina-capsule.jpg",
    desc: "Daily prescription-grade vitality capsule supporting natural testosterone balance, mood, and sustained stamina.",
    badge: "Daily Vitality",
  },
];

const CART_KEY = "verveCart";
const INTAKE_KEY = "verveIntake";
const ORDER_KEY = "verveLastOrder";

function safeGetStorage(key) {
  try {
    return localStorage.getItem(key) || sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore storage quota/privacy errors
  }
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // ignore
  }
}

function readCart() {
  try {
    const raw = safeGetStorage(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCart(items) {
  safeSetStorage(CART_KEY, JSON.stringify(items));
  updateCartBadges();
}

function getProductById(id) {
  return VERVE_PRODUCTS.find((p) => p.id === id) || VERVE_PRODUCTS[0];
}

function addToCart(productId, cadence = "monthly", qty = 1) {
  const product = getProductById(productId);
  const cart = readCart();
  const existing = cart.find((item) => item.id === product.id && item.cadence === cadence);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      id: product.id,
      cadence,
      qty,
    });
  }
  writeCart(cart);
}

function updateCartBadges() {
  const count = readCart().reduce((sum, item) => sum + (item.qty || 1), 0);
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = String(count);
    el.classList.toggle("is-empty", count === 0);
  });
}

function unitPriceFor(item) {
  const prod = getProductById(item.id);
  return item.cadence === "quarterly" ? prod.quarterlyPrice : prod.monthlyPrice;
}

/* --------------------------------------------------------------------------
   Global Cart Drawer Initialization
   -------------------------------------------------------------------------- */
function initBagDrawer() {
  const openBtns = Array.from(document.querySelectorAll("[data-open-bag]"));
  const drawer = document.getElementById("bagDrawer");
  const backdrop = document.getElementById("bagBackdrop");
  const closeBtn = document.getElementById("bagClose");
  const listEl = document.getElementById("bagItemsList");
  const subtotalEl = document.getElementById("bagSubtotal");

  if (!drawer || !backdrop || !listEl || !subtotalEl) return;

  const renderBag = () => {
    const cart = readCart();
    if (!cart.length) {
      listEl.innerHTML = `
        <div style="text-align:center;padding:36px 12px;color:var(--text-muted);">
          <p style="margin:0 0 12px;font-weight:600;">Your treatment bag is empty.</p>
          <a href="products.html" class="btn-primary-pill">Browse Rx Treatments</a>
        </div>
      `;
      subtotalEl.textContent = "$0.00";
      return;
    }

    let total = 0;
    listEl.innerHTML = cart
      .map((item, idx) => {
        const prod = getProductById(item.id);
        const unit = unitPriceFor(item);
        const lineTotal = unit * item.qty;
        total += lineTotal;
        return `
          <div class="bag-item">
            <img src="${prod.image}" alt="${prod.name}" />
            <div>
              <div class="bag-item-top">
                <h3 class="bag-item-title">${prod.name}</h3>
                <button type="button" class="bag-remove" data-bag-remove="${idx}">Remove</button>
              </div>
              <div class="bag-item-meta">${prod.formatLabel} · ${item.cadence === "quarterly" ? "Quarterly (Save 20%)" : "Monthly"}</div>
              <div class="bag-item-bottom">
                <div class="qty-control">
                  <button type="button" data-bag-dec="${idx}" aria-label="Decrease quantity">−</button>
                  <span>${item.qty}</span>
                  <button type="button" data-bag-inc="${idx}" aria-label="Increase quantity">+</button>
                </div>
                <strong>$${lineTotal}/mo</strong>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    subtotalEl.textContent = `$${total.toFixed(2)}`;

    listEl.querySelectorAll("[data-bag-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = readCart();
        next.splice(Number(btn.dataset.bagRemove), 1);
        writeCart(next);
        renderBag();
      });
    });

    listEl.querySelectorAll("[data-bag-inc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = readCart();
        next[Number(btn.dataset.bagInc)].qty += 1;
        writeCart(next);
        renderBag();
      });
    });

    listEl.querySelectorAll("[data-bag-dec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = readCart();
        const i = Number(btn.dataset.bagDec);
        if (next[i].qty > 1) next[i].qty -= 1;
        else next.splice(i, 1);
        writeCart(next);
        renderBag();
      });
    });
  };

  const openDrawer = () => {
    renderBag();
    drawer.hidden = false;
    backdrop.hidden = false;
  };

  const closeDrawer = () => {
    drawer.hidden = true;
    backdrop.hidden = true;
  };

  openBtns.forEach((btn) => btn.addEventListener("click", openDrawer));
  if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
  backdrop.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !drawer.hidden) closeDrawer();
  });
  window.openVerveBag = openDrawer;
}

/* --------------------------------------------------------------------------
   Products Catalog Page (products.html)
   -------------------------------------------------------------------------- */
function initCatalogPage() {
  const grid = document.getElementById("catalogGrid");
  if (!grid) return;

  const params = new URLSearchParams(window.location.search);
  let activeCategory = params.get("category") || "all";
  let activeFormat = params.get("format") || "all";

  const selectedCadences = {};
  VERVE_PRODUCTS.forEach((p) => {
    selectedCadences[p.id] = "monthly";
  });

  function renderCatalog() {
    grid.innerHTML = VERVE_PRODUCTS.map((p) => {
      const cadence = selectedCadences[p.id];
      const price = cadence === "quarterly" ? p.quarterlyPrice : p.monthlyPrice;
      const matchesCat = activeCategory === "all" || p.category === activeCategory;
      const matchesFmt = activeFormat === "all" || p.format === activeFormat;

      return `
        <article class="catalog-card" ${!matchesCat || !matchesFmt ? "hidden" : ""}>
          <div class="catalog-media">
            <img src="${p.image}" alt="${p.name}" loading="lazy" />
            <div class="catalog-badges">
              <span class="badge-dark">${p.categoryLabel}</span>
              <span class="badge-light">${p.formatLabel} · ${p.badge}</span>
            </div>
          </div>
          <div class="catalog-body">
            <h2 class="catalog-title">${p.name}</h2>
            <p class="catalog-desc">${p.desc}</p>

            <div class="cadence-toggle" role="group" aria-label="Billing cadence for ${p.name}">
              <button type="button" class="cadence-btn${cadence === "monthly" ? " is-active" : ""}" data-cadence-prod="${p.id}" data-cadence-val="monthly">
                Monthly
              </button>
              <button type="button" class="cadence-btn${cadence === "quarterly" ? " is-active" : ""}" data-cadence-prod="${p.id}" data-cadence-val="quarterly">
                Quarterly (-20%)
              </button>
            </div>

            <div class="catalog-price-row">
              <div class="catalog-price">$${price}<span>/mo</span></div>
              <span class="catalog-hsa">HSA / FSA Eligible</span>
            </div>

            <div class="catalog-actions">
              <button type="button" class="btn-add-bag" data-add-prod="${p.id}">Add to Bag →</button>
              <a href="intake.html?product=${p.id}" class="btn-intake-link">Consult</a>
            </div>
          </div>
        </article>
      `;
    }).join("");

    grid.querySelectorAll("[data-cadence-prod]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedCadences[btn.dataset.cadenceProd] = btn.dataset.cadenceVal;
        renderCatalog();
      });
    });

    grid.querySelectorAll("[data-add-prod]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.addProd;
        addToCart(id, selectedCadences[id], 1);
        if (typeof window.openVerveBag === "function") {
          window.openVerveBag();
        }
      });
    });
  }

  document.querySelectorAll("[data-cat-filter]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.catFilter === activeCategory);
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.catFilter;
      document.querySelectorAll("[data-cat-filter]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderCatalog();
    });
  });

  document.querySelectorAll("[data-fmt-filter]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.fmtFilter === activeFormat);
    btn.addEventListener("click", () => {
      activeFormat = btn.dataset.fmtFilter;
      document.querySelectorAll("[data-fmt-filter]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderCatalog();
    });
  });

  renderCatalog();
}

/* --------------------------------------------------------------------------
   Medical Intake Consultation Wizard (intake.html)
   -------------------------------------------------------------------------- */
function initIntakeWizard() {
  const wizard = document.getElementById("intakeWizard");
  if (!wizard) return;

  const steps = Array.from(document.querySelectorAll(".wizard-step"));
  const barFill = document.getElementById("wizardBarFill");
  const stepCounter = document.getElementById("wizardStepCount");
  const stepName = document.getElementById("wizardStepName");
  const prevBtn = document.getElementById("wizardPrev");
  const nextBtn = document.getElementById("wizardNext");

  const params = new URLSearchParams(window.location.search);
  const preselectedProduct = params.get("product") || "glp1-injection";

  const state = {
    step: 0,
    productId: preselectedProduct,
    cadence: "monthly",
    goal: "Weight Management",
    stateCode: "CA",
    fullName: "",
    dob: "",
    notes: "",
  };

  const stepNames = [
    "Treatment Goal",
    "Delivery Format",
    "Medical Profile",
    "Clinician Review",
  ];

  // Product choice selection
  const prodChoices = Array.from(document.querySelectorAll("[data-intake-prod]"));
  prodChoices.forEach((btn) => {
    if (btn.dataset.intakeProd === state.productId) {
      btn.classList.add("is-selected");
    }
    btn.addEventListener("click", () => {
      state.productId = btn.dataset.intakeProd;
      prodChoices.forEach((b) => b.classList.toggle("is-selected", b === btn));
    });
  });

  // Cadence choice selection
  const cadenceChoices = Array.from(document.querySelectorAll("[data-intake-cadence]"));
  cadenceChoices.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.cadence = btn.dataset.intakeCadence;
      cadenceChoices.forEach((b) => b.classList.toggle("is-selected", b === btn));
    });
  });

  function updateSummary() {
    const prod = getProductById(state.productId);
    const price = state.cadence === "quarterly" ? prod.quarterlyPrice : prod.monthlyPrice;
    const summaryEl = document.getElementById("intakeReviewSummary");
    if (!summaryEl) return;

    const nameVal = (document.getElementById("intakeName")?.value || "").trim() || "Patient";
    const stateVal = document.getElementById("intakeState")?.value || "CA";

    summaryEl.innerHTML = `
      <div style="display:flex;align-items:center;gap:14px;padding:16px;border-radius:16px;background:var(--bg-page);margin-bottom:14px;">
        <img src="${prod.image}" alt="${prod.name}" style="width:72px;height:72px;border-radius:12px;object-fit:cover;" />
        <div>
          <strong style="display:block;font-size:1.05rem;">${prod.name}</strong>
          <span style="font-size:0.84rem;color:var(--text-muted);">${prod.formatLabel} · ${state.cadence === "quarterly" ? "Quarterly Plan (-20%)" : "Monthly Plan"} · $${price}/mo</span>
        </div>
      </div>
      <p style="margin:0;font-size:0.88rem;color:var(--text-muted);">
        Prepared for <strong>${nameVal}</strong> (${stateVal}). Proceeding adds this treatment plan to checkout for priority clinician review.
      </p>
    `;
  }

  function showStep(idx) {
    state.step = idx;
    steps.forEach((el, i) => {
      el.hidden = i !== idx;
    });
    if (barFill) barFill.style.width = `${((idx + 1) / steps.length) * 100}%`;
    if (stepCounter) stepCounter.textContent = `Step ${idx + 1} of ${steps.length}`;
    if (stepName) stepName.textContent = stepNames[idx];
    if (prevBtn) prevBtn.style.visibility = idx === 0 ? "hidden" : "visible";
    if (nextBtn) nextBtn.textContent = idx === steps.length - 1 ? "Proceed to Checkout →" : "Continue →";
    if (idx === steps.length - 1) updateSummary();
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      if (state.step > 0) showStep(state.step - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      if (state.step === 2) {
        const nameInput = document.getElementById("intakeName");
        if (nameInput && !nameInput.value.trim()) {
          nameInput.focus();
          return;
        }
      }

      if (state.step < steps.length - 1) {
        showStep(state.step + 1);
      } else {
        localStorage.setItem(
          INTAKE_KEY,
          JSON.stringify({
            intakeId: `INT-${Math.floor(100000 + Math.random() * 900000)}`,
            name: (document.getElementById("intakeName")?.value || "").trim(),
            state: document.getElementById("intakeState")?.value || "CA",
            productId: state.productId,
            cadence: state.cadence,
          })
        );
        addToCart(state.productId, state.cadence, 1);
        window.location.href = "checkout.html";
      }
    });
  }

  showStep(0);
}

/* --------------------------------------------------------------------------
   Checkout Page (checkout.html)
   -------------------------------------------------------------------------- */
function initCheckoutPage() {
  const form = document.getElementById("checkoutForm");
  const itemsEl = document.getElementById("checkoutItems");
  if (!form || !itemsEl) return;

  // Seed default treatment if someone visits checkout directly with an empty bag
  if (!readCart().length) {
    writeCart([{ id: "glp1-injection", cadence: "monthly", qty: 1 }]);
  }

  let discountRate = 0;
  let shippingCost = 0;
  let paymentMethod = "Card";

  const subtotalEl = document.getElementById("coSubtotal");
  const discountRow = document.getElementById("coDiscountRow");
  const discountEl = document.getElementById("coDiscount");
  const shippingEl = document.getElementById("coShipping");
  const totalEl = document.getElementById("coTotal");
  const promoInput = document.getElementById("promoInput");
  const promoBtn = document.getElementById("applyPromoBtn");
  const promoMsg = document.getElementById("promoMsg");
  const errorEl = document.getElementById("checkoutError");

  // Prefill from intake if saved
  try {
    const savedIntake = JSON.parse(safeGetStorage(INTAKE_KEY) || "null");
    if (savedIntake?.name && document.getElementById("coFullName")) {
      document.getElementById("coFullName").value = savedIntake.name;
    }
    if (savedIntake?.state && document.getElementById("coState")) {
      document.getElementById("coState").value = savedIntake.state;
    }
  } catch {
    // ignore
  }

  // 1-Click Sample Patient Autofill for Testing
  const fillDemoBtn = document.getElementById("fillDemoCheckout");
  if (fillDemoBtn) {
    fillDemoBtn.addEventListener("click", () => {
      const defaults = {
        coFullName: "Jordan Taylor",
        coEmail: "jordan@vervehealth.com",
        coAddress: "742 Evergreen Terrace, Apt 4B",
        coCity: "Austin",
        coState: "TX",
        coZip: "78701",
        coCardNum: "4242 4242 4242 4242",
        coExp: "08/29",
        coCvc: "842",
      };
      Object.entries(defaults).forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el) {
          el.value = val;
          el.classList.remove("is-invalid");
        }
      });
      if (errorEl) errorEl.textContent = "";
    });
  }

  function renderSummary() {
    const cart = readCart();
    let subtotal = 0;

    itemsEl.innerHTML = cart
      .map((item, idx) => {
        const prod = getProductById(item.id);
        const unit = unitPriceFor(item);
        const line = unit * item.qty;
        subtotal += line;
        return `
          <div class="bag-item" style="background:var(--surface-white);margin-bottom:12px;">
            <img src="${prod.image}" alt="${prod.name}" />
            <div>
              <div class="bag-item-top">
                <h3 class="bag-item-title">${prod.name}</h3>
                <button type="button" class="bag-remove" data-co-remove="${idx}">Remove</button>
              </div>
              <div class="bag-item-meta">${prod.formatLabel} · ${item.cadence === "quarterly" ? "Quarterly (-20%)" : "Monthly"} · Qty ${item.qty}</div>
              <div class="bag-item-bottom">
                <div class="qty-control">
                  <button type="button" data-co-dec="${idx}">−</button>
                  <span>${item.qty}</span>
                  <button type="button" data-co-inc="${idx}">+</button>
                </div>
                <strong>$${line.toFixed(2)}</strong>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    const discountAmt = subtotal * discountRate;
    const total = Math.max(0, subtotal - discountAmt + shippingCost);

    if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    if (discountRow && discountEl) {
      discountRow.hidden = discountAmt <= 0;
      discountEl.textContent = `-$${discountAmt.toFixed(2)}`;
    }
    if (shippingEl) shippingEl.textContent = shippingCost === 0 ? "FREE" : `$${shippingCost.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;

    itemsEl.querySelectorAll("[data-co-inc]").forEach((b) =>
      b.addEventListener("click", () => {
        const next = readCart();
        next[Number(b.dataset.coInc)].qty += 1;
        writeCart(next);
        renderSummary();
      })
    );

    itemsEl.querySelectorAll("[data-co-dec]").forEach((b) =>
      b.addEventListener("click", () => {
        const next = readCart();
        const i = Number(b.dataset.coDec);
        if (next[i].qty > 1) next[i].qty -= 1;
        else if (next.length > 1) next.splice(i, 1);
        writeCart(next);
        renderSummary();
      })
    );

    itemsEl.querySelectorAll("[data-co-remove]").forEach((b) =>
      b.addEventListener("click", () => {
        const next = readCart();
        if (next.length > 1) {
          next.splice(Number(b.dataset.coRemove), 1);
          writeCart(next);
          renderSummary();
        }
      })
    );
  }

  document.querySelectorAll("[data-shipping-cost]").forEach((radio) => {
    radio.addEventListener("change", () => {
      shippingCost = Number(radio.dataset.shippingCost || "0");
      document.querySelectorAll("[data-shipping-cost]").forEach((r) => {
        r.closest("label")?.classList.toggle("is-selected", r.checked);
      });
      renderSummary();
    });
  });

  document.querySelectorAll("[data-pay-method]").forEach((tab) => {
    tab.addEventListener("click", () => {
      paymentMethod = tab.dataset.payMethod;
      document.querySelectorAll("[data-pay-method]").forEach((t) => t.classList.toggle("is-active", t === tab));
      const cardFields = document.getElementById("cardFields");
      if (cardFields) cardFields.hidden = paymentMethod === "Express";
    });
  });

  if (promoBtn && promoInput && promoMsg) {
    promoBtn.addEventListener("click", () => {
      const code = promoInput.value.trim().toUpperCase();
      if (code === "VERVE20" || code === "SAVE20") {
        discountRate = 0.2;
        promoMsg.style.color = "#0e6f52";
        promoMsg.textContent = "VERVE20 applied — 20% off your first shipment!";
      } else {
        discountRate = 0;
        promoMsg.style.color = "#b43620";
        promoMsg.textContent = "Invalid code. Try VERVE20 for 20% off.";
      }
      renderSummary();
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (errorEl) errorEl.textContent = "";

    const requiredFields = [
      { id: "coFullName", label: "Full Name" },
      { id: "coEmail", label: "Email" },
      { id: "coAddress", label: "Street Address" },
      { id: "coCity", label: "City" },
      { id: "coState", label: "State" },
      { id: "coZip", label: "ZIP" },
    ];

    const missing = [];
    let firstInvalidEl = null;

    requiredFields.forEach(({ id, label }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const val = el.value.trim();
      const valid = id === "coEmail" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) : val.length > 0;
      el.classList.toggle("is-invalid", !valid);
      if (!valid) {
        missing.push(label);
        if (!firstInvalidEl) firstInvalidEl = el;
      }
    });

    if (missing.length) {
      if (errorEl) {
        errorEl.textContent = `Please complete: ${missing.join(", ")}. (Or click "Fill Sample Info" above to test right away.)`;
      }
      if (firstInvalidEl) {
        firstInvalidEl.focus();
        firstInvalidEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    const fullName = document.getElementById("coFullName").value.trim();
    const email = document.getElementById("coEmail").value.trim();
    const address = document.getElementById("coAddress").value.trim();
    const city = document.getElementById("coCity").value.trim();
    const state = document.getElementById("coState").value.trim();
    const zip = document.getElementById("coZip").value.trim();

    let cart = readCart();
    if (!cart.length) {
      cart = [{ id: "glp1-injection", cadence: "monthly", qty: 1 }];
    }
    const itemsDetailed = cart.map((item) => {
      const prod = getProductById(item.id);
      const unit = unitPriceFor(item);
      return {
        name: prod.name,
        format: prod.formatLabel,
        cadence: item.cadence,
        qty: item.qty,
        image: prod.image,
        lineTotal: unit * item.qty,
      };
    });

    const subtotal = itemsDetailed.reduce((s, x) => s + x.lineTotal, 0);
    const discount = subtotal * discountRate;
    const total = Math.max(0, subtotal - discount + shippingCost);

    const orderRecord = {
      orderNumber: `VRV-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      fullName,
      email,
      shippingAddress: `${address}, ${city}, ${state} ${zip}`,
      paymentMethod,
      shippingCost,
      discount,
      total,
      items: itemsDetailed,
    };

    safeSetStorage(ORDER_KEY, JSON.stringify(orderRecord));
    writeCart([]);
    window.location.assign("order-confirmation.html");
  });

  renderSummary();

  form.querySelectorAll(".field-input").forEach((input) => {
    input.addEventListener("input", () => input.classList.remove("is-invalid"));
  });
}

/* --------------------------------------------------------------------------
   Order Confirmation Page (order-confirmation.html)
   -------------------------------------------------------------------------- */
function initOrderConfirmation() {
  const container = document.getElementById("confirmationContainer");
  if (!container) return;

  let order = null;
  try {
    order = JSON.parse(safeGetStorage(ORDER_KEY) || "null");
  } catch {
    order = null;
  }

  if (!order) {
    order = {
      orderNumber: "VRV-849201",
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      fullName: "Alex Morgan",
      email: "alex@example.com",
      shippingAddress: "742 Evergreen Terrace, Austin, TX 78701",
      paymentMethod: "HSA / FSA Card",
      shippingCost: 0,
      discount: 0,
      total: 129,
      items: [
        {
          name: "GLP-1 Weekly Injection",
          format: "Injection",
          cadence: "monthly",
          qty: 1,
          image: "assets/images/product-injection.jpg",
          lineTotal: 129,
        },
      ],
    };
  }

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setText("confOrderNum", order.orderNumber);
  setText("confDate", order.date);
  setText("confEmail", order.email);
  setText("confTotal", `$${Number(order.total).toFixed(2)}`);
  setText("confAddress", order.shippingAddress);
  setText("confPayment", order.paymentMethod);

  const itemsList = document.getElementById("confItemsList");
  if (itemsList) {
    itemsList.innerHTML = order.items
      .map(
        (item) => `
          <div class="bag-item" style="background:var(--bg-page);">
            <img src="${item.image}" alt="${item.name}" />
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
              <div>
                <h3 class="bag-item-title">${item.name}</h3>
                <div class="bag-item-meta">${item.format} · ${item.cadence === "quarterly" ? "Quarterly" : "Monthly"} · Qty ${item.qty}</div>
              </div>
              <strong>$${Number(item.lineTotal).toFixed(2)}</strong>
            </div>
          </div>
        `
      )
      .join("");
  }

  const printBtn = document.getElementById("printReceiptBtn");
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }
}

/* --------------------------------------------------------------------------
   Pricing Insurance Checker & Patient Portal Interactions
   -------------------------------------------------------------------------- */
function initInnerPageExtras() {
  const insBtn = document.getElementById("checkInsBtn");
  const insSelect = document.getElementById("insPlanSelect");
  const insResult = document.getElementById("insResult");
  if (insBtn && insSelect && insResult) {
    insBtn.addEventListener("click", () => {
      const plan = insSelect.value;
      insResult.hidden = false;
      insResult.textContent =
        plan === "Self-Pay"
          ? "Transparent monthly plans start at $49/mo with zero hidden fees and HSA/FSA support."
          : `${plan} is accepted for clinician video visits & diagnostic labs. Typical copay: $0–$25.`;
    });
  }

  const msgForm = document.getElementById("portalMsgForm");
  const msgInput = document.getElementById("portalMsgInput");
  const msgList = document.getElementById("portalMsgList");
  if (msgForm && msgInput && msgList) {
    msgForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = msgInput.value.trim();
      if (!text) return;
      const bubble = document.createElement("div");
      bubble.className = "portal-msg is-user";
      bubble.textContent = text;
      msgList.appendChild(bubble);
      msgInput.value = "";
    });
  }
}

/* --------------------------------------------------------------------------
   Blog / Care Guide Page (blog.html)
   -------------------------------------------------------------------------- */
function initCareBlogPage() {
  const titleEl = document.getElementById("blogTitle");
  const recGrid = document.getElementById("blogRecommendedGrid");
  if (!titleEl || !recGrid) return;

  const guides = {
    "metabolic-care": {
      category: "Metabolic Care",
      readTime: "5 min read",
      title: "Reach Your Metabolic Goals With Science",
      lead: "How weekly GLP-1 pathways, daily oral metabolic formulas, and clinical check-ins create sustainable fat loss without crash dieting.",
      image: "assets/images/card-metabolic.jpg",
      takeaways: [
        "Clinician-guided GLP-1 injections target appetite signaling and steady blood sugar.",
        "Needle-free Metabolic Burn capsules support cravings and resting energy on a daily schedule.",
        "Pairing B12 + Lipo injections helps maintain clean cellular energy during active weight reduction.",
      ],
      sections: [
        {
          heading: "Why willpower alone rarely fixes metabolic plateaus",
          body: "Cravings, afternoon energy crashes, and stubborn weight plateaus are governed largely by gut-brain hormones and insulin sensitivity. Modern prescription weight care addresses those signals directly rather than relying on restrictive calorie cuts.",
        },
        {
          heading: "Choosing between weekly injections and daily capsules",
          body: "Patients seeking steady appetite control often start with a once-weekly GLP-1 micro-dose, while those preferring an oral routine choose prescription metabolic capsules. Your Verve clinician tailors dosing every 4 weeks based on real results.",
        },
      ],
      recommendedIds: ["glp1-injection", "metabolic-capsule", "lipo-b12-injection"],
    },
    "hormone-balance": {
      category: "Hormone Balance",
      readTime: "6 min read",
      title: "Restore Energy, Mood & Intimate Vitality",
      lead: "Addressing fatigue, temperature swings, and lowered drive by balancing endocrine markers and targeted peptide or capsule support.",
      image: "assets/images/card-hormone.jpg",
      takeaways: [
        "Subtle hormone and thyroid shifts often show up first as afternoon fatigue and brain fog.",
        "Targeted vitality capsules and peptide protocols support natural drive and stamina.",
        "Ongoing clinician follow-ups ensure your dose evolves safely alongside your biomarkers.",
      ],
      sections: [
        {
          heading: "Connecting energy, mood, and intimate wellness",
          body: "Low drive and sluggish recovery are rarely isolated issues—they frequently overlap with stress hormones, sleep disruption, and metabolic slowdown. Treating the full picture restores confidence across daily life.",
        },
        {
          heading: "Discreet prescription protocols from home",
          body: "Whether you prefer rapid-acting Vitality Booster capsules or a micro-dosed Peptide Libido protocol, Verve physicians review your medical profile privately and ship unmarked directly to your door.",
        },
      ],
      recommendedIds: ["vitality-capsule", "peptide-libido-injection", "stamina-drive-capsule"],
    },
    "longevity-labs": {
      category: "At-Home Labs",
      readTime: "4 min read",
      title: "Decode 80+ Biomarkers Before Starting Rx",
      lead: "Why baseline metabolic, hormone, and micronutrient data turns guesswork into a precise medical roadmap.",
      image: "assets/images/plan-labs.jpg",
      takeaways: [
        "Measures glucose, HbA1c, thyroid panel, lipids, vitamin B12, and hormone markers.",
        "Every lab result is reviewed line-by-line by a board-certified Verve physician.",
        "Quarterly follow-up testing lets you see measurable progress inside your Care Tracker.",
      ],
      sections: [
        {
          heading: "Looking beyond standard reference ranges",
          body: "Conventional annual checkups often miss early metabolic drift or suboptimal vitamin levels. A deeper biomarker panel reveals exactly where targeted injections or capsules will make the biggest impact.",
        },
        {
          heading: "Seamless follow-through from test to treatment",
          body: "Within days of completing your test, your clinician pairs your data with actionable nutrition guidance and targeted Rx options delivered straight to your doorstep.",
        },
      ],
      recommendedIds: ["glp1-injection", "lipo-b12-injection", "stamina-drive-capsule"],
    },
    "sleep-stress": {
      category: "Sleep & Stress",
      readTime: "5 min read",
      title: "Reclaim Deep, Restorative Sleep & Calm",
      lead: "How elevated evening cortisol disrupts metabolism and stamina—and how targeted nightly support resets your rhythm.",
      image: "assets/images/plan-supplement.jpg",
      takeaways: [
        "Poor sleep directly increases hunger hormones and blunts daytime vitality.",
        "Non-habit-forming support calms nighttime cortisol spikes without morning grogginess.",
        "Better sleep amplifies weight-loss and performance results across every protocol.",
      ],
      sections: [
        {
          heading: "The cortisol-metabolism connection",
          body: "When evening stress stays elevated, your body holds onto stubborn visceral weight and struggles to enter deep restorative sleep stages. Restoring sleep architecture unlocks better metabolic sensitivity.",
        },
        {
          heading: "Pairing daily capsules with energy optimization",
          body: "Many members combine daytime B12 energy support with oral metabolic or stamina formulas so daytime alertness and nighttime recovery reinforce each other.",
        },
      ],
      recommendedIds: ["metabolic-capsule", "stamina-drive-capsule", "lipo-b12-injection"],
    },
    dermatology: {
      category: "Dermatology & Renewal",
      readTime: "4 min read",
      title: "Clarify & Renew Cellular Skin Vitality",
      lead: "Supporting collagen, inflammation control, and internal metabolic wellness for visibly healthier skin from the inside out.",
      image: "assets/images/card-skin.jpg",
      takeaways: [
        "Balanced insulin and stress hormones dramatically reduce adult breakouts and dullness.",
        "Micronutrient and metabolic support pairs cleanly with custom topical routines.",
        "Photo-based clinician check-ins keep your regimen responsive as seasons change.",
      ],
      sections: [
        {
          heading: "Why skin health starts beneath the surface",
          body: "Glycemic swings and chronic stress show up on your skin weeks before they register on a scale. Stabilizing metabolic health creates calmer, clearer skin alongside targeted treatments.",
        },
        {
          heading: "Holistic cellular support",
          body: "Pairing daily oral formulations with vitamin B12 optimization supports healthy cellular turnover, hydration, and daily confidence.",
        },
      ],
      recommendedIds: ["metabolic-capsule", "lipo-b12-injection", "vitality-capsule"],
    },
    "primary-care": {
      category: "Primary Care",
      readTime: "4 min read",
      title: "Virtual Urgent & Preventive Primary Care",
      lead: "Same-day access to board-certified clinicians for everyday concerns, refills, and proactive longevity planning.",
      image: "assets/images/plan-consult.jpg",
      takeaways: [
        "Skip crowded waiting rooms with same-day video and messaging access.",
        "Manage weight, sexual vitality, and preventive care under one unified chart.",
        "Most major insurance plans and HSA/FSA cards accepted seamlessly.",
      ],
      sections: [
        {
          heading: "Continuous care instead of fragmented clinics",
          body: "You shouldn't need four different doctors to manage weight, energy, sleep, and intimate wellness. Verve keeps your labs, prescriptions, and direct clinician messaging in one calm place.",
        },
        {
          heading: "Start in five minutes from home",
          body: "Choose your goal, complete your private online intake, and receive a personalized clinical recommendation with discreet pharmacy delivery.",
        },
      ],
      recommendedIds: ["glp1-injection", "vitality-capsule", "metabolic-capsule"],
    },
  };

  const params = new URLSearchParams(window.location.search);
  const initialTopic = guides[params.get("topic")] ? params.get("topic") : "metabolic-care";

  const switcherEl = document.getElementById("blogTopicSwitcher");
  const breadcrumbEl = document.getElementById("blogBreadcrumbTopic");
  const catEl = document.getElementById("blogCategoryTag");
  const readEl = document.getElementById("blogReadTime");
  const leadEl = document.getElementById("blogLead");
  const imgEl = document.getElementById("blogHeroImg");
  const takeawaysEl = document.getElementById("blogTakeaways");
  const proseEl = document.getElementById("blogProse");
  const recHeadingEl = document.getElementById("blogRecHeading");
  const intakeCta = document.getElementById("blogIntakeCta");

  function renderBlog(topicKey) {
    const g = guides[topicKey] || guides["metabolic-care"];
    if (breadcrumbEl) breadcrumbEl.textContent = g.category;
    if (catEl) catEl.textContent = g.category;
    if (readEl) readEl.textContent = g.readTime;
    titleEl.textContent = g.title;
    if (leadEl) leadEl.textContent = g.lead;
    if (imgEl) {
      imgEl.src = g.image;
      imgEl.alt = g.title;
    }
    if (takeawaysEl) {
      takeawaysEl.innerHTML = g.takeaways.map((t) => `<li>${t}</li>`).join("");
    }
    if (proseEl) {
      proseEl.innerHTML = g.sections
        .map((s) => `<h3>${s.heading}</h3><p>${s.body}</p>`)
        .join("");
    }
    if (recHeadingEl) {
      recHeadingEl.textContent = `Recommended products for ${g.category}`;
    }
    if (intakeCta && g.recommendedIds[0]) {
      intakeCta.href = `intake.html?product=${g.recommendedIds[0]}`;
    }

    if (switcherEl) {
      switcherEl.innerHTML = Object.entries(guides)
        .map(
          ([key, item]) => `
            <button type="button" class="filter-chip${key === topicKey ? " is-active" : ""}" data-blog-topic="${key}">
              ${item.category}
            </button>
          `
        )
        .join("");

      switcherEl.querySelectorAll("[data-blog-topic]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const next = btn.dataset.blogTopic;
          const url = new URL(window.location.href);
          url.searchParams.set("topic", next);
          window.history.replaceState({}, "", url.toString());
          renderBlog(next);
        });
      });
    }

    // Render Recommended Rx Cards
    const recProducts = g.recommendedIds.map((id) => getProductById(id));
    recGrid.innerHTML = recProducts
      .map(
        (p) => `
          <article class="catalog-card">
            <div class="catalog-media">
              <img src="${p.image}" alt="${p.name}" loading="lazy" />
              <div class="catalog-badges">
                <span class="badge-dark">${p.categoryLabel}</span>
                <span class="badge-light">${p.formatLabel} · ${p.badge}</span>
              </div>
            </div>
            <div class="catalog-body">
              <h3 class="catalog-title">${p.name}</h3>
              <p class="catalog-desc">${p.desc}</p>
              <div class="catalog-price-row">
                <div class="catalog-price">$${p.monthlyPrice}<span>/mo</span></div>
                <span class="catalog-hsa">HSA / FSA Eligible</span>
              </div>
              <div class="catalog-actions">
                <button type="button" class="btn-add-bag" data-blog-add="${p.id}">Add to Bag →</button>
                <a href="intake.html?product=${p.id}" class="btn-intake-link">Consult</a>
              </div>
            </div>
          </article>
        `
      )
      .join("");

    recGrid.querySelectorAll("[data-blog-add]").forEach((btn) => {
      btn.addEventListener("click", () => {
        addToCart(btn.dataset.blogAdd, "monthly", 1);
        if (typeof window.openVerveBag === "function") {
          window.openVerveBag();
        }
      });
    });
  }

  renderBlog(initialTopic);
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartBadges();
  initBagDrawer();
  initCatalogPage();
  initIntakeWizard();
  initCheckoutPage();
  initOrderConfirmation();
  initCareBlogPage();
  initInnerPageExtras();
});
