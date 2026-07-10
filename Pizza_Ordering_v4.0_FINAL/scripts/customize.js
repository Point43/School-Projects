let currentCustomizeItem = null;

const TOPPINGS = [
  "Pepperoni",
  "Sausage",
  "Mushrooms",
  "Onions",
  "Green Peppers",
  "Black Olives",
  "Extra Cheese",
  "Bacon"
];

function calculatePrice(basePrice, size, crust, toppingsCount) {
  const sizeMult = window.SIZE_MULTIPLIER?.[size] ?? 1;
  const crustAdd = window.CRUST_ADDON?.[crust] ?? 0;
  const toppingCost = toppingsCount * (window.TOPPING_PRICE ?? 1.5);

  return (basePrice * sizeMult) + crustAdd + toppingCost;
}

function buildOptions(item) {
  return `
    <div class="custom-row">
      <label for="custom-size"><strong>Size</strong></label>
      <select id="custom-size">
        <option value="Small">Small</option>
        <option value="Medium" selected>Medium</option>
        <option value="Large">Large</option>
      </select>
    </div>

    <div class="custom-row">
      <label for="custom-crust"><strong>Crust</strong></label>
      <select id="custom-crust">
        <option value="Thin">Thin</option>
        <option value="Hand Tossed" selected>Hand Tossed</option>
      </select>
    </div>

    <div class="custom-row">
      <label for="custom-qty"><strong>Quantity</strong></label>
      <input id="custom-qty" type="number" min="1" value="1" />
    </div>

    <div class="custom-row">
      <div><strong>Toppings (max ${window.MAX_TOPPINGS ?? 5})</strong></div>
      <div id="toppings-list">
        ${TOPPINGS.map(t => `
          <label>
            <input type="checkbox" value="${t}" />
            ${t} (+$${(window.TOPPING_PRICE ?? 1.5).toFixed(2)})
          </label>
        `).join("")}
      </div>
    </div>

    <div class="custom-price">
      Price: $<span id="custom-price-value">${item.price.toFixed(2)}</span>
    </div>
  `;
}

function updateLivePrice() {
  if (!currentCustomizeItem) return;

  const size = document.getElementById("custom-size")?.value;
  const crust = document.getElementById("custom-crust")?.value;
  const toppings = document.querySelectorAll("#toppings-list input:checked").length;
  const qty = Number(document.getElementById("custom-qty")?.value || 1);

  const unit = calculatePrice(currentCustomizeItem.price, size, crust, toppings);
  const total = unit * qty;

  const priceEl = document.getElementById("custom-price-value");
  if (priceEl) priceEl.textContent = total.toFixed(2);
}

window.openCustomize = function (itemId) {
  const modal = document.getElementById("customize");
  const title = document.getElementById("customize-title");
  const options = document.getElementById("customize-options");

  if (!modal || !title || !options) return;

  const item = window.menuItems?.find(i => String(i.id) === String(itemId));
  if (!item) return;

  currentCustomizeItem = item;

  title.textContent = item.name;
  options.innerHTML = buildOptions(item);

  modal.hidden = false;

  if (!options.dataset.listenersAttached) {
  options.addEventListener("change", updateLivePrice);
  options.addEventListener("input", updateLivePrice);
  options.dataset.listenersAttached = "true";
}

  updateLivePrice();
};

document.getElementById("close-customize-x")?.addEventListener("click", () => {
  document.getElementById("customize").hidden = true;
});

document.getElementById("add-to-cart-btn")?.addEventListener("click", () => {
  if (!currentCustomizeItem) return;

  const size = document.getElementById("custom-size")?.value;
  const crust = document.getElementById("custom-crust")?.value;
  const qty = Number(document.getElementById("custom-qty")?.value || 1);
  const toppings = Array.from(
    document.querySelectorAll("#toppings-list input:checked")
  ).map(el => el.value);

  const unitPrice = calculatePrice(
    currentCustomizeItem.price,
    size,
    crust,
    toppings.length
  );

  const cart = JSON.parse(localStorage.getItem("pizzaCart") || "[]");

  cart.push({
    itemId: currentCustomizeItem.id,
    name: currentCustomizeItem.name,
    size,
    crust,
    toppings,
    qty,
    unitTotal: unitPrice,
    total: unitPrice * qty
  });

  localStorage.setItem("pizzaCart", JSON.stringify(cart));

  document.getElementById("customize").hidden = true;
  window.renderCart?.();
});