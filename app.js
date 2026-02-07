// ============================
// Sixty60 Easy Mode Demo
// HTML + CSS + JS only
// ============================

// ---------- DATA ----------



const PRODUCTS = [
  { id: "milk", name: "Milk 2L", price: 34.99, tag: "Dairy" },
  { id: "bread", name: "Brown Bread", price: 17.99, tag: "Bakery" },
  { id: "eggs", name: "Eggs (18 pack)", price: 59.99, tag: "Dairy" },
  { id: "tea", name: "Rooibos Tea", price: 29.99, tag: "Tea" },
  { id: "sugar", name: "Sugar 2.5kg", price: 49.99, tag: "Pantry" },
  { id: "rice", name: "Rice 2kg", price: 44.99, tag: "Pantry" },
  { id: "soap", name: "Bath Soap", price: 12.99, tag: "Toiletries" },
  { id: "toothpaste", name: "Toothpaste", price: 24.99, tag: "Toiletries" },
  { id: "chicken", name: "Chicken Portions", price: 79.99, tag: "Meat" },
  { id: "veg", name: "Mixed Vegetables", price: 29.99, tag: "Fresh" },
  { id: "water", name: "Still Water 6x", price: 39.99, tag: "Drinks" },
  { id: "cleaner", name: "Multi-purpose Cleaner", price: 34.99, tag: "Cleaning" }
];

// ---------- STORAGE KEYS ----------
const LS_CART = "s60_cart";
const LS_EASY = "s60_easy_mode";
const LS_ASSIST = "s60_assist_code";
const LS_ASSIST_JOINED = "s60_assist_joined";

// ---------- STATE ----------
let cart = loadCart();
let assistCode = localStorage.getItem(LS_ASSIST) || "";
let assistJoined = localStorage.getItem(LS_ASSIST_JOINED) === "yes";

// ---------- ELEMENTS ----------
const productsEl = document.getElementById("products");
const cartEl = document.getElementById("cart");
const cartCountEl = document.getElementById("cartCount");

const summaryItemsEl = document.getElementById("summaryItems");
const summaryTotalEl = document.getElementById("summaryTotal");

const searchInput = document.getElementById("searchInput");
const btnCart = document.getElementById("btnCart");

const easyToggle = document.getElementById("easyToggle");

const btnCheckout = document.getElementById("btnCheckout");
const modal = document.getElementById("modal");
const btnCloseModal = document.getElementById("btnCloseModal");
const btnPlaceOrder = document.getElementById("btnPlaceOrder");
const orderMsg = document.getElementById("orderMsg");

const btnCreateAssist = document.getElementById("btnCreateAssist");
const assistInput = document.getElementById("assistInput");
const btnJoinAssist = document.getElementById("btnJoinAssist");
const assistStatus = document.getElementById("assistStatus");

const btnVoice = document.getElementById("btnVoice");
const btnRead = document.getElementById("btnRead");

// ---------- INIT ----------
applyEasyModeFromStorage();
renderProducts(PRODUCTS);
renderCart();
renderAssistStatus();

// ---------- FUNCTIONS ----------
function saveCart(){
  localStorage.setItem(LS_CART, JSON.stringify(cart));
}

function loadCart(){
  try{
    return JSON.parse(localStorage.getItem(LS_CART)) || {};
  }catch{
    return {};
  }
}

function formatMoney(amount){
  return "R" + amount.toFixed(2);
}

function getCartCount(){
  return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
}

function getCartTotal(){
  let total = 0;
  for(const [id, qty] of Object.entries(cart)){
    const product = PRODUCTS.find(p => p.id === id);
    if(product) total += product.price * qty;
  }
  return total;
}

function renderProducts(list){
  productsEl.innerHTML = "";

  if(list.length === 0){
    productsEl.innerHTML = `<p class="hint">No products found.</p>`;
    return;
  }

  list.forEach(product => {
    const inCartQty = cart[product.id] || 0;

    const div = document.createElement("div");
    div.className = "card";

    div.innerHTML = `
      <strong>${product.name}</strong>
      <div class="meta">
        <span>${product.tag}</span>
        <span>${formatMoney(product.price)}</span>
      </div>

      <button class="btn primary" data-add="${product.id}">
        Add to Cart ${inCartQty > 0 ? `(in cart: ${inCartQty})` : ""}
      </button>
    `;

    productsEl.appendChild(div);
  });

  // Add button events
  productsEl.querySelectorAll("[data-add]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-add");
      addToCart(id);
    });
  });
}

function renderCart(){
  cartEl.innerHTML = "";

  const ids = Object.keys(cart);

  if(ids.length === 0){
    cartEl.innerHTML = `<p class="hint">Your cart is empty.</p>`;
    updateSummary();
    return;
  }

  ids.forEach(id => {
    const product = PRODUCTS.find(p => p.id === id);
    if(!product) return;

    const qty = cart[id];

    const item = document.createElement("div");
    item.className = "cartItem";

    item.innerHTML = `
      <div>
        <div class="name">${product.name}</div>
        <div class="price">${formatMoney(product.price)} each</div>
      </div>

      <div class="qty">
        <button class="qtyBtn" data-minus="${id}">−</button>
        <div class="qtyNum">${qty}</div>
        <button class="qtyBtn" data-plus="${id}">+</button>
      </div>
    `;

    cartEl.appendChild(item);
  });

  // Quantity events
  cartEl.querySelectorAll("[data-plus]").forEach(btn => {
    btn.addEventListener("click", () => {
      addToCart(btn.getAttribute("data-plus"));
    });
  });

  cartEl.querySelectorAll("[data-minus]").forEach(btn => {
    btn.addEventListener("click", () => {
      removeFromCart(btn.getAttribute("data-minus"));
    });
  });

  updateSummary();
}

function updateSummary(){
  const items = getCartCount();
  const total = getCartTotal();

  cartCountEl.textContent = items;
  summaryItemsEl.textContent = items;
  summaryTotalEl.textContent = formatMoney(total);

  // Keep product buttons updated
  renderProducts(filterProducts(searchInput.value));
}

function addToCart(id){
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderCart();

  // If family assist is "joined", simulate syncing
  if(assistJoined){
    assistStatus.textContent = `Connected (Helper can see updates) ✔`;
  }
}

function removeFromCart(id){
  if(!cart[id]) return;

  cart[id] -= 1;
  if(cart[id] <= 0) delete cart[id];

  saveCart();
  renderCart();

  if(assistJoined){
    assistStatus.textContent = `Connected (Helper can see updates) ✔`;
  }
}

function filterProducts(query){
  const q = query.trim().toLowerCase();
  if(!q) return PRODUCTS;

  return PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.tag.toLowerCase().includes(q)
  );
}

// ---------- EASY MODE ----------
function applyEasyModeFromStorage(){
  const isEasy = localStorage.getItem(LS_EASY) === "yes";
  document.body.classList.toggle("easy", isEasy);

  easyToggle.setAttribute("aria-pressed", isEasy ? "true" : "false");
  easyToggle.textContent = isEasy ? "ON" : "OFF";
}

easyToggle.addEventListener("click", () => {
  const current = localStorage.getItem(LS_EASY) === "yes";
  localStorage.setItem(LS_EASY, current ? "no" : "yes");
  applyEasyModeFromStorage();
});

// ---------- SEARCH ----------
searchInput.addEventListener("input", () => {
  renderProducts(filterProducts(searchInput.value));
});

// ---------- CHECKOUT ----------
btnCheckout.addEventListener("click", () => {
  if(getCartCount() === 0){
    speak("Your cart is empty. Please add items first.");
    return;
  }
  orderMsg.textContent = "";
  modal.classList.remove("hidden");
});

btnCloseModal.addEventListener("click", () => {
  modal.classList.add("hidden");
});

btnPlaceOrder.addEventListener("click", () => {
  // This is a demo - no real payment
  cart = {};
  saveCart();
  renderCart();

  orderMsg.textContent = "Order placed! (Demo) ✔";
  speak("Order placed successfully. Thank you.");
});

// ---------- FAMILY ASSIST ----------
function makeAssistCode(){
  // 6-digit code
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function renderAssistStatus(){
  if(!assistCode){
    assistStatus.textContent = "Not connected";
    return;
  }

  if(assistJoined){
    assistStatus.textContent = `Connected ✔ (Assist Code: ${assistCode})`;
  }else{
    assistStatus.textContent = `Assist Code ready: ${assistCode} (Waiting for helper...)`;
  }
}

btnCreateAssist.addEventListener("click", () => {
  assistCode = makeAssistCode();
  localStorage.setItem(LS_ASSIST, assistCode);

  assistJoined = false;
  localStorage.setItem(LS_ASSIST_JOINED, "no");

  assistInput.value = assistCode;

  renderAssistStatus();
  speak("Assist code created. You can send it to your family.");
});

btnJoinAssist.addEventListener("click", () => {
  const entered = assistInput.value.trim();

  if(!entered){
    assistStatus.textContent = "Please enter a code.";
    return;
  }

  // In a real system this would be server-based.
  // For this demo we simulate: if it matches stored code, join.
  const stored = localStorage.getItem(LS_ASSIST);

  if(entered === stored && stored){
    assistJoined = true;
    localStorage.setItem(LS_ASSIST_JOINED, "yes");
    renderAssistStatus();
    speak("Connected. Your helper can assist you.");
  }else{
    assistStatus.textContent = "Invalid code. Try again.";
    speak("Invalid assist code. Please try again.");
  }
});

// ---------- VOICE FEATURES ----------
// Voice Search (Speech to text)
btnVoice.addEventListener("click", () => {
  startVoiceSearch();
});

// Read out cart summary (Text to speech)
btnRead.addEventListener("click", () => {
  const items = getCartCount();
  const total = getCartTotal();

  if(items === 0){
    speak("Your cart is empty.");
  }else{
    speak(`You have ${items} items in your cart. Total is ${formatMoney(total)}.`);
  }
});

function speak(text){
  if(!("speechSynthesis" in window)) return;

  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 1;
  utter.pitch = 1;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
}

function startVoiceSearch(){
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if(!SpeechRecognition){
    alert("Voice search is not supported in this browser. Try Chrome on Android.");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-ZA";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  speak("Say the product name.");

  recognition.start();

  recognition.onresult = (event) => {
    const text = event.results[0][0].transcript;
    searchInput.value = text;
    renderProducts(filterProducts(text));
    speak(`Searching for ${text}`);
  };

  recognition.onerror = () => {
    speak("Sorry, I did not catch that.");
  };
}