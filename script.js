const products = [
  { id: 1, name: "Sandwich", category: "food", price: 8, icon: "🥪", desc: "A quick meal for busy shopping days." },
  { id: 2, name: "Water Bottle", category: "food", price: 5, icon: "💧", desc: "Stay hydrated while you shop." },
  { id: 3, name: "Pizza Slice", category: "food", price: 7, icon: "🍕", desc: "A tasty food court classic." },
  { id: 4, name: "Headphones", category: "tech", price: 45, icon: "🎧", desc: "Listen to music while walking around." },
  { id: 5, name: "Phone Charger", category: "tech", price: 18, icon: "🔌", desc: "Never run out of battery." },
  { id: 6, name: "Smart Watch", category: "tech", price: 70, icon: "⌚", desc: "A fancy upgrade for your wrist." },
  { id: 7, name: "Hoodie", category: "clothes", price: 35, icon: "👕", desc: "Comfortable and useful." },
  { id: 8, name: "Sneakers", category: "clothes", price: 55, icon: "👟", desc: "Good shoes for walking the mall." },
  { id: 9, name: "Hat", category: "clothes", price: 15, icon: "🧢", desc: "A simple style boost." },
  { id: 10, name: "Desk Lamp", category: "home", price: 22, icon: "💡", desc: "Brighten up your room." },
  { id: 11, name: "Blanket", category: "home", price: 28, icon: "🛏️", desc: "Soft and cozy." },
  { id: 12, name: "Plant", category: "home", price: 12, icon: "🪴", desc: "Makes any room feel better." }
];

const missions = [
  { title: "Mission 1: Back-to-School Run", text: "Buy at least 3 useful items and keep $30 or more.", budget: 150, minItems: 3, moneyLeft: 30 },
  { title: "Mission 2: Smart Shopper", text: "Buy at least 5 items and keep $50 or more.", budget: 220, minItems: 5, moneyLeft: 50 },
  { title: "Mission 3: Mall Champion", text: "Buy at least 7 items and keep $75 or more.", budget: 320, minItems: 7, moneyLeft: 75 }
];

let cart = [];
let currentCategory = "all";
let levelIndex = 0;

const loadingScreen = document.getElementById("loadingScreen");
const gameScreen = document.getElementById("gameScreen");
const resultScreen = document.getElementById("resultScreen");
const productsEl = document.getElementById("products");
const cartItemsEl = document.getElementById("cartItems");
const moneyEl = document.getElementById("money");
const cartCountEl = document.getElementById("cartCount");
const cartTotalEl = document.getElementById("cartTotal");
const levelEl = document.getElementById("level");
const missionTitleEl = document.getElementById("missionTitle");
const missionTextEl = document.getElementById("missionText");
const progressBar = document.getElementById("progressBar");
const checkoutBtn = document.getElementById("checkoutBtn");
const restartBtn = document.getElementById("restartBtn");
const nextLevelBtn = document.getElementById("nextLevelBtn");
const playAgainBtn = document.getElementById("playAgainBtn");
const resultTitle = document.getElementById("resultTitle");
const resultMessage = document.getElementById("resultMessage");
const receipt = document.getElementById("receipt");

setTimeout(() => {
  loadingScreen.classList.remove("active");
  gameScreen.classList.add("active");
  startLevel();
}, 1700);

function getMission() {
  return missions[levelIndex];
}

function getTotal() {
  return cart.reduce((sum, item) => sum + item.price, 0);
}

function getMoneyLeft() {
  return getMission().budget - getTotal();
}

function startLevel() {
  cart = [];
  const mission = getMission();
  missionTitleEl.textContent = mission.title;
  missionTextEl.textContent = mission.text;
  levelEl.textContent = levelIndex + 1;
  updateUI();
  renderProducts();
}

function renderProducts() {
  productsEl.innerHTML = "";
  const visibleProducts = currentCategory === "all"
    ? products
    : products.filter(product => product.category === currentCategory);

  visibleProducts.forEach(product => {
    const canAfford = getMoneyLeft() >= product.price;
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-icon">${product.icon}</div>
      <h3>${product.name}</h3>
      <p>${product.desc}</p>
      <div class="price-row">
        <strong>$${product.price}</strong>
        <button class="add-btn" ${canAfford ? "" : "disabled"}>Add</button>
      </div>
    `;
    card.querySelector("button").addEventListener("click", () => addToCart(product.id));
    productsEl.appendChild(card);
  });
}

function addToCart(id) {
  const product = products.find(item => item.id === id);
  if (!product || getMoneyLeft() < product.price) return;
  cart.push(product);
  updateUI();
  renderProducts();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  updateUI();
  renderProducts();
}

function updateUI() {
  const total = getTotal();
  const moneyLeft = getMoneyLeft();
  const mission = getMission();

  moneyEl.textContent = `$${moneyLeft}`;
  cartCountEl.textContent = cart.length;
  cartTotalEl.textContent = `$${total}`;

  const itemProgress = Math.min(cart.length / mission.minItems, 1);
  const moneyProgress = moneyLeft >= mission.moneyLeft ? 1 : Math.max(moneyLeft / mission.moneyLeft, 0);
  const progress = Math.round(((itemProgress + moneyProgress) / 2) * 100);
  progressBar.style.width = `${progress}%`;

  if (cart.length === 0) {
    cartItemsEl.className = "cart-items empty";
    cartItemsEl.textContent = "Your cart is empty.";
    return;
  }

  cartItemsEl.className = "cart-items";
  cartItemsEl.innerHTML = "";
  cart.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <span>${item.icon} ${item.name} - $${item.price}</span>
      <button class="remove-btn">X</button>
    `;
    row.querySelector("button").addEventListener("click", () => removeFromCart(index));
    cartItemsEl.appendChild(row);
  });
}

function checkout() {
  const mission = getMission();
  const moneyLeft = getMoneyLeft();
  const passed = cart.length >= mission.minItems && moneyLeft >= mission.moneyLeft;

  gameScreen.classList.remove("active");
  resultScreen.classList.add("active");

  resultTitle.textContent = passed ? "Mission Complete!" : "Try Again!";
  resultMessage.textContent = passed
    ? `Great shopping! You bought ${cart.length} item(s) and kept $${moneyLeft}.`
    : `You needed at least ${mission.minItems} item(s) and $${mission.moneyLeft} left. You had ${cart.length} item(s) and $${moneyLeft} left.`;

  nextLevelBtn.style.display = passed && levelIndex < missions.length - 1 ? "block" : "none";
  playAgainBtn.textContent = passed && levelIndex === missions.length - 1 ? "Play Again" : "Try Again";

  receipt.innerHTML = "";
  if (cart.length === 0) {
    receipt.textContent = "No items purchased.";
  } else {
    cart.forEach(item => {
      const line = document.createElement("div");
      line.innerHTML = `<span>${item.icon} ${item.name}</span><strong>$${item.price}</strong>`;
      receipt.appendChild(line);
    });
    const totalLine = document.createElement("div");
    totalLine.innerHTML = `<span>Total Spent</span><strong>$${getTotal()}</strong>`;
    receipt.appendChild(totalLine);
  }
}

function restartGame() {
  levelIndex = 0;
  currentCategory = "all";
  document.querySelectorAll(".filter").forEach(btn => btn.classList.remove("active"));
  document.querySelector('[data-category="all"]').classList.add("active");
  resultScreen.classList.remove("active");
  gameScreen.classList.add("active");
  startLevel();
}

function retryLevel() {
  resultScreen.classList.remove("active");
  gameScreen.classList.add("active");
  startLevel();
}

checkoutBtn.addEventListener("click", checkout);
restartBtn.addEventListener("click", restartGame);
playAgainBtn.addEventListener("click", () => {
  if (levelIndex === missions.length - 1) restartGame();
  else retryLevel();
});
nextLevelBtn.addEventListener("click", () => {
  levelIndex += 1;
  resultScreen.classList.remove("active");
  gameScreen.classList.add("active");
  startLevel();
});

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");
    currentCategory = button.dataset.category;
    renderProducts();
  });
});
