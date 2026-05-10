const products = [
  {
    id: "olive-leaves-powder",
    name: "Oleavita",
    price: 8,
    weight: "300g",
    rating: 4.9,
    reviews: 42,
    image: "imgs/product1.jpeg",
    description: "Tisane naturelle à base de feuilles d'olivier soigneusement sélectionnées. Riche en bienfaits et inspirée de la nature tunisienne, elle offre une infusion douce, authentique et pleine de fraîcheur pour votre bien-être au quotidien."
  },
  {
    id: "chamomile-zaatar-blend",
    name: "Herbacalm",
    price: 8,
    weight: "300g",
    rating: 4.8,
    reviews: 37,
    image: "imgs/product2.jpeg",
    description: "Infusion naturelle à base de camomille, de zaatar et d'un mélange de plantes soigneusement sélectionnées. Douce et apaisante, elle offre un moment de détente et de bien-être grâce à ses arômes naturels et réconfortants."
  }
];

const cartKey = "hurba-vita-cart";
const productGrid = document.querySelector("#productGrid");
const cartDrawer = document.querySelector("#cartDrawer");
const cartItems = document.querySelector("#cartItems");
const cartTotal = document.querySelector("#cartTotal");
const cartCount = document.querySelector("#cartCount");
const cartMessage = document.querySelector("#cartMessage");
const openCartButton = document.querySelector("#openCart");
const closeCartButton = document.querySelector("#closeCart");
const checkoutButton = document.querySelector("#checkoutButton");

let cart = loadCart();

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(cartKey)) || {};
  } catch {
    return {};
  }
}

function formatCurrency(value) {
  return new Intl.NumberFormat("fr-TN", {
    style: "currency",
    currency: "TND"
  }).format(value);
}

function saveCart() {
  localStorage.setItem(cartKey, JSON.stringify(cart));
}

function getProduct(productId) {
  return products.find((product) => product.id === productId);
}

function renderProducts() {
  if (!productGrid) return;

  const limit = Number(productGrid.dataset.limit) || products.length;
  const visibleProducts = products.slice(0, limit);

  productGrid.innerHTML = visibleProducts.map((product) => `
    <article class="product-card">
      <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy">
      <div class="product-body">
        <div class="product-meta">
          <div>
            <h3>${product.name}</h3>
            <p class="product-weight">${product.weight}</p>
            <div class="rating">
              <span class="stars" aria-label="${product.rating} sur 5">${product.rating} / 5</span>
              <span>${product.reviews} avis</span>
            </div>
          </div>
          <span class="price">${formatCurrency(product.price)}</span>
        </div>
        <p class="description">${product.description}</p>
        <button class="add-button" type="button" data-add="${product.id}">Ajouter au panier</button>
      </div>
    </article>
  `).join("");
}

function renderCart() {
  const entries = Object.entries(cart).filter(([productId]) => getProduct(productId));
  const totalItems = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const subtotal = entries.reduce((sum, [productId, quantity]) => {
    const product = getProduct(productId);
    return sum + product.price * quantity;
  }, 0);

  if (cartCount) cartCount.textContent = totalItems;
  if (cartTotal) cartTotal.textContent = formatCurrency(subtotal);
  if (!cartItems || !checkoutButton) return;

  if (entries.length === 0) {
    cartItems.innerHTML = `<div class="empty-cart">Votre panier est vide.<br>Ajoutez un produit pour commencer.</div>`;
    checkoutButton.disabled = true;
    checkoutButton.textContent = "Commander";
    return;
  }

  checkoutButton.disabled = false;
  checkoutButton.textContent = "Commander";
  cartItems.innerHTML = entries.map(([productId, quantity]) => {
    const product = getProduct(productId);

    return `
      <article class="cart-item">
        <img src="${product.image}" alt="${product.name}">
        <div>
          <h3>${product.name}</h3>
          <span class="cart-weight">${product.weight}</span>
          <p>${formatCurrency(product.price * quantity)}</p>
          <div class="quantity-controls" aria-label="Quantité pour ${product.name}">
            <button class="quantity-button" type="button" data-decrease="${product.id}" aria-label="Diminuer la quantité">-</button>
            <span>${quantity}</span>
            <button class="quantity-button" type="button" data-increase="${product.id}" aria-label="Augmenter la quantité">+</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function addToCart(productId) {
  cart[productId] = (cart[productId] || 0) + 1;
  saveCart();
  renderCart();
  openCart();
}

function increaseQuantity(productId) {
  cart[productId] = (cart[productId] || 0) + 1;
  saveCart();
  renderCart();
}

function decreaseQuantity(productId) {
  if (!cart[productId]) return;

  cart[productId] -= 1;
  if (cart[productId] <= 0) {
    delete cart[productId];
  }

  saveCart();
  renderCart();
}

function openCart() {
  if (!cartDrawer) return;

  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("cart-open");
  if (cartMessage) cartMessage.textContent = "";
}

function closeCart() {
  if (!cartDrawer) return;

  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("cart-open");
}

if (productGrid) {
  productGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-add]");
    if (button) addToCart(button.dataset.add);
  });
}

if (cartItems) {
  cartItems.addEventListener("click", (event) => {
    const increaseButton = event.target.closest("[data-increase]");
    const decreaseButton = event.target.closest("[data-decrease]");

    if (increaseButton) increaseQuantity(increaseButton.dataset.increase);
    if (decreaseButton) decreaseQuantity(decreaseButton.dataset.decrease);
  });
}

if (openCartButton) openCartButton.addEventListener("click", openCart);
if (closeCartButton) closeCartButton.addEventListener("click", closeCart);

if (cartDrawer) {
  cartDrawer.addEventListener("click", (event) => {
    if (event.target === cartDrawer) closeCart();
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeCart();
});

if (checkoutButton) {
  checkoutButton.addEventListener("click", () => {
    if (Object.keys(cart).length === 0) return;

    cart = {};
    saveCart();
    renderCart();
    if (cartMessage) cartMessage.textContent = "Commande de démonstration validée. Merci !";
  });
}

renderProducts();
renderCart();
