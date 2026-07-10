console.log("menu.js running ✅", new Date().toISOString());

const menuGrid = document.getElementById("menu-grid");
const specialsGrid = document.getElementById("specials-grid");

function createCard(item, mode = "customize") {
  const card = document.createElement("div");
  card.className = "menu-card";

  const actionHtml =
    mode === "deal"
      ? `<button class="add-deal-btn" data-id="${item.id}" type="button">Add Deal</button>`
      : `<button class="customize-btn" data-id="${item.id}" type="button">Customize</button>`;

  card.innerHTML = `
    <h3>${item.name}</h3>
    <img src="${item.image}" alt="${item.name} pizza" loading="lazy" />
    <p>${item.description}</p>
    <div class="price-line">
      <span class="price">$${item.price.toFixed(2)}</span>
    </div>
    ${actionHtml}
  `;

  return card;
}

function renderMenu() {
  if (!menuGrid || !window.menuItems) return;
  menuGrid.innerHTML = "";
  window.menuItems.forEach(item => {
    menuGrid.appendChild(createCard(item, "customize"));
  });
}

function renderSpecials() {
  if (!specialsGrid || !window.menuItems) return;
  specialsGrid.innerHTML = "";
  window.menuItems
    .filter(item => item.special)
    .forEach(item => {
      specialsGrid.appendChild(createCard(item, "deal"));
    });
}

renderMenu();
renderSpecials();

menuGrid?.addEventListener("click", e => {
  const btn = e.target.closest(".customize-btn");
  if (!btn) return;
  console.log("opening customize for id:", btn.dataset.id);
  window.openCustomize?.(btn.dataset.id);
});


specialsGrid?.addEventListener("click", e => {
  const btn = e.target.closest(".add-deal-btn");
  if (!btn) return;

  const item = window.menuItems.find(
    i => String(i.id) === String(btn.dataset.id)
  );
  if (!item) return;

  const cart = JSON.parse(localStorage.getItem("pizzaCart") || "[]");

  cart.push({
    itemId: item.id,
    name: item.name,
    qty: 1,
    unitTotal: item.price,
    total: item.price
  });

  localStorage.setItem("pizzaCart", JSON.stringify(cart));
  window.renderCart?.();
});