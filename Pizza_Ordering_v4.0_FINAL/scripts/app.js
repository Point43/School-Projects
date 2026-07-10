const Sec = window.Security;

function showToast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2500);
}

function getCart() {
  return JSON.parse(localStorage.getItem("pizzaCart") || "[]");
}

function saveCart(cart) {
  localStorage.setItem("pizzaCart", JSON.stringify(cart));
}

function getCoupon() {
  return JSON.parse(localStorage.getItem("pizzaCoupon") || "null");
}

function setCoupon(couponObj) {
  if (!couponObj) localStorage.removeItem("pizzaCoupon");
  else localStorage.setItem("pizzaCoupon", JSON.stringify(couponObj));
}

function normalizeCode(v) {
  return String(v || "").trim().toUpperCase();
}

// Define coupon rules here
function computeDiscount(subtotal, code, cartItems = []) {
  const c = normalizeCode(code);

  // --- SAVE10: 10% off subtotal ---
  if (c === "SAVE10") {
    return subtotal * 0.10;
  }

  // --- 5OFF: $5 off subtotal ---
  if (c === "5OFF") {
    return 5;
  }

  // --- BOGO: Buy 1, Get 1 Free (cheapest item free, qty-aware) ---
  if (c === "BOGO") {
    // Build a list of unit prices for each individual pizza in cart
    // (If qty=3, we push that unit price 3 times)
    const unitPrices = [];
    for (const item of cartItems) {
      const qty = Number(item.qty ?? 1);

      // Prefer unitTotal; fallback to per-unit derived from total/qty
      let unit = Number(item.unitTotal ?? 0);
      if (!unit || Number.isNaN(unit)) {
        const total = Number(item.total ?? 0);
        unit = qty > 0 ? total / qty : 0;
      }

      for (let i = 0; i < qty; i++) unitPrices.push(unit);
    }

    // Need at least 2 items for BOGO to apply
    if (unitPrices.length < 2) return 0;

    // Sort ascending and make the cheapest items free
    unitPrices.sort((a, b) => a - b);

    const freeCount = Math.floor(unitPrices.length / 2); // buy one get one => half are free
    let discount = 0;
    for (let i = 0; i < freeCount; i++) {
      discount += unitPrices[i]; // cheapest items become free
    }

    return discount;
  }

  return 0;
}

function bumpCartBadge() {
  const badge = document.getElementById("cart-count-header");
  if (!badge) return;
  badge.classList.remove("bump");
  void badge.offsetWidth;
  badge.classList.add("bump");
}

function renderCart() {
  const container = document.getElementById("cart-items");
  const countEl = document.getElementById("cart-count");
  const headerCount = document.getElementById("cart-count-header");
  const subEl = document.getElementById("cart-subtotal");
  const discountEl = document.getElementById("cart-discount");
  const taxEl = document.getElementById("cart-tax");
  const totalEl = document.getElementById("cart-total");

  if (!container) return;

  const cart = getCart();

  if (!cart.length) {
    container.innerHTML = "<p>Your cart is empty.</p>";
    if (countEl) countEl.textContent = "0";
    if (headerCount) headerCount.textContent = "0";
    if (subEl) subEl.textContent = "0.00";
    if (discountEl) discountEl.textContent = "0.00";
    if (taxEl) taxEl.textContent = "0.00";
    if (totalEl) totalEl.textContent = "0.00";
    return;
  }

  let subtotal = 0;
  let count = 0;

  container.innerHTML = cart.map((item, idx) => {
  const qty = Number(item.qty ?? 1);

  const lineTotal =
    (typeof item.total === "number" && !Number.isNaN(item.total))
      ? item.total
      : Number(item.unitTotal ?? 0) * qty;

  subtotal += lineTotal;
  count += qty;

  return `
    <div class="cart-row">
      <div>
        <strong>${item.name ?? "Item"}</strong>
        <div class="qty-controls">
  <button class="qty-btn" data-index="${idx}" data-delta="-1" type="button" aria-label="Decrease quantity">−</button>
  <span aria-label="Quantity">${qty}</span>
  <button class="qty-btn" data-index="${idx}" data-delta="1" type="button" aria-label="Increase quantity">+</button>
      </div>
      </div>

      <div style="text-align:right;">
        <div>$${lineTotal.toFixed(2)}</div>
        <button class="remove-item-btn" data-index="${idx}" type="button">Remove</button>
      </div>
    </div>
  `;
}).join("");


// --- Coupon math (discount before tax) ---
const coupon = getCoupon();
const discountRaw = coupon?.code ? computeDiscount(subtotal, coupon.code, cart) : 0;

// Guardrails: never negative, never > subtotal
const discount = Math.max(0, Math.min(subtotal, discountRaw));

const discountedSubtotal = subtotal - discount;
const tax = discountedSubtotal * 0.07;
const total = discountedSubtotal + tax;

// Update UI
if (countEl) countEl.textContent = String(count);
if (headerCount) headerCount.textContent = String(count);
if (subEl) subEl.textContent = subtotal.toFixed(2);
if (discountEl) discountEl.textContent = discount.toFixed(2);
if (taxEl) taxEl.textContent = tax.toFixed(2);
if (totalEl) totalEl.textContent = total.toFixed(2);

bumpCartBadge();

}

window.renderCart = renderCart;

function openSuccessModal(orderId) {
  const modal = document.getElementById("order-success");
  const label = document.getElementById("order-number");
  if (!modal || !label) return;
  label.textContent = orderId;
  modal.hidden = false;
}

function closeSuccessModal() {
  const modal = document.getElementById("order-success");
  if (modal) modal.hidden = true;
}

document.addEventListener("DOMContentLoaded", () => {
  renderCart();

  const openBtn = document.getElementById("open-cart-btn");
  const closeBtn = document.getElementById("close-cart-btn");
  const overlay = document.getElementById("cart-overlay");
  const drawer = document.getElementById("cart-drawer");
  const clearBtn = document.getElementById("clear-cart-btn");
  const cartItems = document.getElementById("cart-items");
  const checkoutBtn = document.getElementById("checkout-btn");
  const successClose = document.getElementById("success-close-btn");
successClose?.addEventListener("click", closeSuccessModal);

  const couponInput = document.getElementById("coupon-code");
  const applyCouponBtn = document.getElementById("apply-coupon-btn");

  // ===== Secure Checkout DOM =====
  const checkoutModal = document.getElementById("secure-checkout");
  const confirmPayBtn = document.getElementById("confirm-pay-btn");
  const cancelCheckoutBtn = document.getElementById("cancel-checkout-btn");

  const checkoutName = document.getElementById("checkout-name");
  const checkoutEmail = document.getElementById("checkout-email");
  const checkoutCard = document.getElementById("checkout-card");

  function openCart() {
    drawer?.classList.add("open");
    overlay?.classList.add("active");
    closeBtn?.focus();
  }

  function closeCart() {
    drawer?.classList.remove("open");
    overlay?.classList.remove("active");
    openBtn?.focus();
  }

  function openCheckout() {
    if (!checkoutModal) return;
   checkoutModal.hidden = false;
   checkoutName?.focus();
  }

  function closeCheckout() {
    if (!checkoutModal) return;
    checkoutModal.hidden = true;
  }

  openBtn?.addEventListener("click", openCart);
  closeBtn?.addEventListener("click", closeCart);
  overlay?.addEventListener("click", closeCart);

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      closeCart();
      closeSuccessModal();
      if (checkoutModal) checkoutModal.hidden = true;
    }
  });

  cartItems?.addEventListener("click", (e) => {
  const removeBtn = e.target.closest(".remove-item-btn");
  if (removeBtn) {
    const idx = Number(removeBtn.dataset.index);
    const cart = getCart();
    cart.splice(idx, 1);
    saveCart(cart);
    renderCart();
    showToast("Item removed");
    return;
  }

  const qtyBtn = e.target.closest(".qty-btn");
  if (!qtyBtn) return;

  const idx = Number(qtyBtn.dataset.index);
  const delta = Number(qtyBtn.dataset.delta);

  const cart = getCart();
  const item = cart[idx];
  if (!item) return;

  const currentQty = Number(item.qty ?? 1);
  const newQty = currentQty + delta;

  if (newQty <= 0) {
    cart.splice(idx, 1);
    saveCart(cart);
    renderCart();
    showToast("Item removed");
    return;
  }

  item.qty = newQty;

  const unit = Number(item.unitTotal ?? 0);
  item.total = unit * newQty;

  saveCart(cart);
  renderCart();
});

  clearBtn?.addEventListener("click", () => {
    localStorage.removeItem("pizzaCart");
    renderCart();
    showToast("Cart cleared");
  });

  applyCouponBtn?.addEventListener("click", () => {
  const code = normalizeCode(couponInput?.value);

  const cart = getCart();
  if (!cart.length) {
    showToast("Add items before applying a coupon.");
    return;
  }

  // Compute subtotal (same way renderCart does)
  const subtotal = cart.reduce((sum, item) => {
    const qty = Number(item.qty ?? 1);
    const lineTotal =
      (typeof item.total === "number" && !Number.isNaN(item.total))
        ? item.total
        : Number(item.unitTotal ?? 0) * qty;
    return sum + lineTotal;
  }, 0);

  if (!code) {
  setCoupon(null);
  showToast("Coupon cleared");
  renderCart();
  return;
}

  const discount = computeDiscount(subtotal, code, cart);

  if (discount > 0) {
    setCoupon({ code });
    showToast(`Coupon applied: ${code}`);
  } else {
    setCoupon(null);
    showToast("Invalid coupon code");
  }

  renderCart();
});

checkoutBtn?.addEventListener("click", () => {
  const cart = getCart();
  if (!cart.length) {
    showToast("Cart is empty");
    return;
  }
  openCheckout();
});

// Confirm & Pay validates + simulates payment (no card data stored)
confirmPayBtn?.addEventListener("click", () => {
  const name = (checkoutName?.value || "").trim();
  const email = (checkoutEmail?.value || "").trim();
  const cardDigits = (checkoutCard?.value || "").replace(/\s+/g, "");

// Clear any previous browser validity messages
checkoutName?.setCustomValidity("");
checkoutEmail?.setCustomValidity("");
checkoutCard?.setCustomValidity("");

if (!name) {
  showToast("Full name is required.");
  checkoutName?.focus();
  checkoutName?.setCustomValidity("Full name is required.");
  checkoutName?.reportValidity?.();
  return;
}

if (!email) {
  showToast("Email address is required.");
  checkoutEmail?.focus();
  checkoutEmail?.setCustomValidity("Email address is required.");
  checkoutEmail?.reportValidity?.();
  return;
}

if (!cardDigits) {
  showToast("Card number is required.");
  checkoutCard?.focus();
  checkoutCard?.setCustomValidity("Card number is required.");
  checkoutCard?.reportValidity?.();
  return;
}

  const emailOk = Sec?.validateEmail ? Sec.validateEmail(email) : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
if (!emailOk) {
  showToast("Email must look like name@example.com");
  checkoutEmail?.focus();
  checkoutEmail?.setCustomValidity("Enter a valid email address.");
  checkoutEmail?.reportValidity?.();
  return;
} else {
  checkoutEmail?.setCustomValidity("");
}

  const nameOk = Sec?.validateName ? Sec.validateName(name) : (name.length >= 2 && name.length <= 60);
if (!nameOk) {
  showToast("Name must be 2–60 letters and include a first and last name.");
  checkoutName?.focus();
  checkoutName?.setCustomValidity("Enter your full name (first and last).");
  checkoutName?.reportValidity?.();
  return;
} else {
  checkoutName?.setCustomValidity("");
}

  const cardOk = Sec?.validateCard ? Sec.validateCard(cardDigits) : /^\d{16}$/.test(cardDigits);
if (!cardOk) {
  showToast("Card number must be 16 digits and pass validation.");
  checkoutCard?.focus();
  checkoutCard?.setCustomValidity("Enter a valid 16-digit card number.");
  checkoutCard?.reportValidity?.();
  return;
} else {
  checkoutCard?.setCustomValidity("");
}

  confirmPayBtn.disabled = true;
  confirmPayBtn.textContent = "Processing…";

  setTimeout(() => {
    // clear cart + coupon
    localStorage.removeItem("pizzaCart");
    localStorage.removeItem("pizzaCoupon");
    renderCart();

    // close modal
    if (checkoutModal) checkoutModal.hidden = true;

    // reset button + clear fields
    confirmPayBtn.disabled = false;
    confirmPayBtn.textContent = "Confirm & Pay";
    if (checkoutName) checkoutName.value = "";
    if (checkoutEmail) checkoutEmail.value = "";
    if (checkoutCard) checkoutCard.value = "";

    const orderId = Math.floor(100000 + Math.random() * 900000);
    openSuccessModal(orderId);
  }, 1200);
});

// Cancel closes the modal
cancelCheckoutBtn?.addEventListener("click", closeCheckout);

// Optional: format card as #### #### #### ####
checkoutCard?.addEventListener("input", () => {
  const digits = (checkoutCard.value || "").replace(/\D/g, "").slice(0, 16);
  checkoutCard.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
});
})