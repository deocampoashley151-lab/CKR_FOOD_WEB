// ===============================
// SWIPER INITIALIZATION
// ===============================
var swiper = new Swiper(".mySwiper", {
  loop: true,
  navigation: {
    nextEl: "#next",
    prevEl: "#prev",
  },
});

// ===============================
// DOM ELEMENTS
// ===============================
const cartIcon = document.querySelector('.cart-icon');
const cartTab = document.querySelector('.cart-tab');
const closeBtn = document.querySelector('.close-btn');
const cartList = document.querySelector('.cart-list');
const cartTotal = document.querySelector('.cart-total');
const cartValue = document.querySelector('.cart-value');
const cardList = document.querySelector('.card-list');

const hamburger = document.querySelector('.hamburger'); 
const mobileMenu = document.querySelector('.mobile-menu'); 
const bars = document.querySelector('.fa-bars');

let productList = [];
let cartProduct = [];

// ===============================
// CART TOGGLE
// ===============================
cartIcon.addEventListener('click', () => {
  cartTab.classList.add('cart-tab-active');
  bars.classList.add('fa-xmark');
});

closeBtn.addEventListener('click', () => {
  cartTab.classList.remove('cart-tab-active');
  bars.classList.remove('fa-xmark');
});

// ===============================
// MOBILE MENU TOGGLE
// ===============================
hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('mobile-menu-active');
});

// ===============================
// UPDATE CART TOTALS
// ===============================
const updateTotals = () => {
  let totalPrice = 0;
  let totalQuantity = 0;

  document.querySelectorAll('.item').forEach(item => {
    const quantity = parseInt(item.querySelector('.quantity-value').textContent);
    const price = parseFloat(item.querySelector('.item-total').textContent.replace('₱',''));

    totalPrice += price;
    totalQuantity += quantity;
  });

  cartTotal.textContent = `₱${totalPrice.toFixed(2)}`;
  cartValue.textContent = totalQuantity;
};

// ===============================
// TOAST NOTIFICATION
// ===============================
const showToast = (message) => {
  const toast = document.createElement('div');
  toast.classList.add('toast-notif');
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add('show-toast'), 10);
  setTimeout(() => {
    toast.classList.remove('show-toast');
    setTimeout(() => toast.remove(), 300);
  }, 2000);
};

// ===============================
// UPDATE PRODUCT CARD STOCK
// ===============================
function updateProductCardStock(product) {
  const cards = document.querySelectorAll('.order-card');

  cards.forEach(card => {
    const name = card.querySelector('h4').textContent;
    if (name === product.name) {
      card.querySelector('.stock').textContent = `Stock: ${product.stock}`;
    }
  });
}

// ===============================
// FIXED STOCK — ADD ITEM TO CART
// ===============================
const addToCart = (product) => {
  if (product.stock <= 0) {
    alert(`${product.name} is out of stock!`);
    return;
  }

  const existingProduct = cartProduct.find(item => item.id === product.id);
  if (existingProduct) {
    alert('Food is already in your cart!');
    return;
  }

  cartProduct.push(product);

  let quantity = 1;
  let price = parseFloat(product.price.replace('₱',''));

  product.stock--; // subtract 1 when added

  const cartItem = document.createElement('div');
  cartItem.classList.add('item');

  cartItem.innerHTML = `
    <div class="item-image">
      <img src="${product.image}">
    </div>
    <div class="detail">
      <h4>${product.name}</h4>
      <h4 class="item-total">₱${price.toFixed(2)}</h4>
      <p class="stock">Stock left: ${product.stock}</p>
    </div>
    <div class="flex">
      <a href="#" class="quantity-btn minus"><i class="fa-solid fa-minus"></i></a>
      <h4 class="quantity-value">${quantity}</h4>
      <a href="#" class="quantity-btn plus"><i class="fa-solid fa-plus"></i></a>
    </div>
  `;

  cartList.appendChild(cartItem);
  updateTotals();

  const plusBtn = cartItem.querySelector('.plus');
  const minusBtn = cartItem.querySelector('.minus');
  const qtyValue = cartItem.querySelector('.quantity-value');
  const itemTotal = cartItem.querySelector('.item-total');
  const stockText = cartItem.querySelector('.stock');

  // + PLUS button
  plusBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (product.stock > 0) {
      quantity++;
      product.stock--; 
      qtyValue.textContent = quantity;
      stockText.textContent = `Stock left: ${product.stock}`;
      itemTotal.textContent = `₱${(price * quantity).toFixed(2)}`;
      updateTotals();
      updateProductCardStock(product);
    } else {
      alert("No more stock available!");
    }
  });

  // - MINUS button
  minusBtn.addEventListener('click', (e) => {
    e.preventDefault();

    if (quantity > 1) {
      quantity--;
      product.stock++;
      qtyValue.textContent = quantity;
      stockText.textContent = `Stock left: ${product.stock}`;
      itemTotal.textContent = `₱${(price * quantity).toFixed(2)}`;
      updateTotals();
      updateProductCardStock(product);
    } else {
      // Remove item
      cartItem.remove();
      cartProduct = cartProduct.filter(item => item.id !== product.id);

      product.stock++; // restore one stock

      updateProductCardStock(product);
      updateTotals();
    }
  });

  updateProductCardStock(product);
};

// ===============================
// DISPLAY PRODUCT CARDS
// ===============================
function showCards() {
  productList.forEach(product => {
    const orderCard = document.createElement('div');
    orderCard.classList.add('order-card');

    orderCard.innerHTML = `
      <div class="card-image">
        <img src="${product.image}">
      </div>
      <h4>${product.name}</h4>
      <h4 class="price">${product.price}</h4>
      <p class="stock">Stock: ${product.stock}</p>
      <a href="#" class="btn card-btn">Add to cart</a>
    `;

    cardList.appendChild(orderCard);

    orderCard.querySelector('.card-btn').addEventListener('click', (e) => {
      e.preventDefault();
      addToCart(product);
      showToast(`${product.name} added to cart!`);
      orderCard.querySelector('.stock').textContent = `Stock: ${product.stock}`;
    });
  });
}

// ===============================
// INITIALIZE APP
// ===============================
const initApp = () => {
  fetch('./products.json')
    .then(res => res.json())
    .then(data => {
      productList = data;
      showCards();
    })
    .catch(err => console.log("Fetch error:", err));
};
initApp();

// ===============================
// DELIVERY RIDERS
// ===============================
const deliveryRiders = ["jun-jun", "kent Posas", "Abad Loba", "aldwin Cutie", "Nephi dagreat"];

// ===============================
// CHECKOUT & RECEIPT WITH AUTO-RIDER
// ===============================
const checkoutBtn = document.querySelector('.btn-container .btn:last-child'); 
const receiptModal = document.createElement('div');
receiptModal.classList.add('receipt-modal');
receiptModal.innerHTML = `
  <div class="receipt-box">
      <h2>ORDER RECEIPT</h2>
      <p><strong>Order No:</strong> <span class="order-number"></span></p>
      <p><strong>Date:</strong> <span class="order-date"></span></p>
      <div class="receipt-items"></div>
      <h3 class="receipt-total"></h3>
      <p><strong>Delivery Rider:</strong> <span class="delivery-rider"></span></p>
      <div class="receipt-actions">
          <button class="btn print-btn">Print Receipt</button>
          <button class="btn close-receipt">Close</button>
      </div>
  </div>
`;
document.body.appendChild(receiptModal);

checkoutBtn.addEventListener('click', () => {
  if(cartProduct.length === 0){
    alert("Your cart is empty!");
    return;
  }
  document.querySelector('.checkout-modal').classList.add('show-checkout');
});

// Close checkout modal
document.querySelector('.close-checkout').addEventListener('click', () => {
  document.querySelector('.checkout-modal').classList.remove('show-checkout');
});

document.querySelector('.checkout-form').addEventListener('submit', (e) => {
  e.preventDefault();

  const customerName = document.querySelector('.checkout-name').value.trim();
  const customerAddress = document.querySelector('.checkout-address').value.trim();
  const customerContact = document.querySelector('.checkout-contact').value.trim();

  if (!customerName || !customerAddress || !customerContact) {
    alert("All fields are required!");
    return;
  }

  // ✅ Check if contact is a number
  if (!/^\d+$/.test(customerContact)) {
    alert("Contact number must contain only numbers!");
    return;
  }

  const assignedRider = deliveryRiders[Math.floor(Math.random() * deliveryRiders.length)];

  const items = document.querySelectorAll('.item');
  document.querySelector('.order-number').textContent = Math.floor(100000 + Math.random() * 900000);
  document.querySelector('.order-date').textContent = new Date().toLocaleString();

  const receiptItems = document.querySelector('.receipt-items');
  receiptItems.innerHTML = "";

  let total = 0;
  items.forEach(item => {
    const name = item.querySelector('.detail h4').textContent;
    const qty = item.querySelector('.quantity-value').textContent;
    const price = item.querySelector('.item-total').textContent;
    total += parseFloat(price.replace('₱',''));

    const row = document.createElement('p');
    row.innerHTML = `${name} — Qty: ${qty} — ${price}`;
    receiptItems.appendChild(row);
  });

  document.querySelector('.delivery-rider').innerHTML = `<strong>${assignedRider}</strong>`;

  document.querySelector('.receipt-total').innerHTML = `
    <strong>Customer:</strong> ${customerName} <br>
    <strong>Address:</strong> ${customerAddress} <br>
    <strong>Contact:</strong> ${customerContact} <br>
    <strong>TOTAL:</strong> ₱${total.toFixed(2)}
  `;

  receiptModal.classList.add('show-receipt');
  document.querySelector('.checkout-modal').classList.remove('show-checkout');
  cartList.innerHTML = "";
  cartProduct = [];
  updateTotals();
});


// Close & print receipt
document.querySelector('.close-receipt').addEventListener('click', () => {
  receiptModal.classList.remove('show-receipt');
});
document.querySelector('.print-btn').addEventListener('click', () => {
  window.print();
});

// Sign In Modal
const signinBtns = document.querySelectorAll('.btn:contains("Sign in"), .mobile-menu .btn');
const signinModal = document.querySelector('.signin-modal');
const closeSignin = document.querySelector('.close-signin');
const signinForm = document.querySelector('.signin-form');

signinBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    signinModal.style.display = 'flex';
  });
});

closeSignin.addEventListener('click', () => {
  signinModal.style.display = 'none';
});

signinForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const username = document.querySelector('.signin-username').value;
  const password = document.querySelector('.signin-password').value;

  if(username === "admin" && password === "1234"){
    alert("Login successful!");
    signinModal.style.display = 'none';
  } else {
    alert("Invalid username or password.");
  }
});

