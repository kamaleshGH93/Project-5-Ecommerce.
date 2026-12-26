
const products = [
  { id: 1, name: "Notebook", price: 120, emoji: "📓", category: "Stationery" },
  { id: 2, name: "Pen Pack", price: 80, emoji: "🖊️", category: "Stationery" },
  { id: 3, name: "Desk Lamp", price: 650, emoji: "💡", category: "Electronics" },
  { id: 4, name: "Backpack", price: 899, emoji: "🎒", category: "Accessories" },
  { id: 5, name: "Water Bottle", price: 250, emoji: "🧴", category: "Accessories" },
  { id: 6, name: "Headphones", price: 1200, emoji: "🎧", category: "Electronics" },
  { id: 7, name: "Wrist Watch", price: 750, emoji: "⌚", category: "Accessories" },
  { id: 8, name: "Keyboard", price: 950, emoji: "⌨️", category: "Electronics" }
];

const productsContainer = document.getElementById("products");
const cartContainer = document.getElementById("cartItems");

const subtotalElement = document.getElementById("subtotal");
const deliveryElement = document.getElementById("delivery");
const totalElement = document.getElementById("total");

const checkoutButton = document.getElementById("checkout");
const dialog = document.getElementById("checkoutDialog");

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("shoppingCart") || "{}");

    if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
      return {};
    }

    const validCart = {};

    Object.entries(saved).forEach(([id, quantity]) => {
      const productExists = products.some(
        product => product.id === Number(id)
      );

      if (productExists &&
          Number.isSafeInteger(quantity) &&
          quantity > 0) {
        validCart[id] = quantity;
      }
    });

    return validCart;
  } catch (error) {
    return {};
  }
}

let cart = loadCart();

function money(amount) {
  return amount.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR"
  });
}

function saveCart() {
  localStorage.setItem("shoppingCart", JSON.stringify(cart));
  renderCart();
}

function renderProducts() {
  productsContainer.innerHTML = "";

  products.forEach(product => {
    const card = document.createElement("article");
    card.className = "product";

    const emoji = document.createElement("div");
    emoji.className = "emoji";
    emoji.textContent = product.emoji;

    const name = document.createElement("h3");
    name.textContent = product.name;

    const category = document.createElement("p");
    category.textContent = product.category;

    const price = document.createElement("p");
    price.textContent = money(product.price);

    const button = document.createElement("button");
    button.textContent = "Add to Cart";
    button.dataset.id = product.id;

    card.append(emoji, name, category, price, button);
    productsContainer.append(card);
  });
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
}

function changeQuantity(id, delta) {
  cart[id] = (cart[id] || 0) + delta;

  if (cart[id] <= 0) {
    delete cart[id];
  }

  saveCart();
}

function removeItem(id) {
  delete cart[id];
  saveCart();
}

function calculateTotals() {
  const subtotal = Object.entries(cart).reduce(
    (sum, [id, quantity]) => {
      const product = products.find(
        item => item.id === Number(id)
      );

      return sum + product.price * quantity;
    }, 0
  );

  const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;

  return {
    subtotal,
    delivery,
    total: subtotal + delivery
  };
}

function renderCart() {
  cartContainer.innerHTML = "";

  const entries = Object.entries(cart);

  if (entries.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "Your cart is empty.";
    cartContainer.append(empty);
  }

  entries.forEach(([id, quantity]) => {
    const product = products.find(
      item => item.id === Number(id)
    );

    const item = document.createElement("div");
    item.className = "cart-item";

    const details = document.createElement("div");

    const name = document.createElement("strong");
    name.textContent = product.name;

    const price = document.createElement("p");
    price.textContent = money(product.price * quantity);

    details.append(name, price);

    const controls = document.createElement("div");
    controls.className = "quantity";

    const decrease = document.createElement("button");
    decrease.textContent = "-";
    decrease.dataset.action = "decrease";
    decrease.dataset.id = id;

    const number = document.createElement("span");
    number.textContent = quantity;

    const increase = document.createElement("button");
    increase.textContent = "+";
    increase.dataset.action = "increase";
    increase.dataset.id = id;

    const remove = document.createElement("button");
    remove.textContent = "Remove";
    remove.className = "remove";
    remove.dataset.action = "remove";
    remove.dataset.id = id;

    controls.append(decrease, number, increase, remove);
    item.append(details, controls);
    cartContainer.append(item);
  });

  const totals = calculateTotals();

  subtotalElement.textContent = money(totals.subtotal);
  deliveryElement.textContent = money(totals.delivery);
  totalElement.textContent = money(totals.total);

  checkoutButton.disabled = entries.length === 0;
}

productsContainer.addEventListener("click", event => {
  if (event.target.matches("button[data-id]")) {
    addToCart(Number(event.target.dataset.id));
  }
});

cartContainer.addEventListener("click", event => {
  const action = event.target.dataset.action;
  const id = Number(event.target.dataset.id);

  if (!action || !id) return;

  if (action === "increase") changeQuantity(id, 1);
  if (action === "decrease") changeQuantity(id, -1);
  if (action === "remove") removeItem(id);
});

checkoutButton.addEventListener("click", () => {
  const summary = document.getElementById("orderSummary");
  const orderTotal = document.getElementById("orderTotal");

  summary.innerHTML = "";

  Object.entries(cart).forEach(([id, quantity]) => {
    const product = products.find(
      item => item.id === Number(id)
    );

    const line = document.createElement("p");
    line.textContent =
      `${product.name} × ${quantity} = ` +
      money(product.price * quantity);

    summary.append(line);
  });

  const totals = calculateTotals();

  orderTotal.textContent =
    "Grand total: " + money(totals.total);

  dialog.showModal();
});

document.getElementById("closeDialog").addEventListener("click", () => {
  dialog.close();
});

renderProducts();
renderCart();
