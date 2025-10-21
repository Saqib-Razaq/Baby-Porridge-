// ======== NAVBAR TOGGLE (Hamburger) ========
function toggleMenu() {
  document.querySelector('.nav-links').classList.toggle('show');
}

// ======== REDIRECT HANDLERS ========
document.addEventListener("DOMContentLoaded", () => {
  const addProductBtn = document.getElementById('addProductBtn');
  if (addProductBtn) {
    addProductBtn.addEventListener('click', () => {
      window.location.href = "add-product.html";
    });
  }
  
  const viewCart = document.getElementById('viewCart');
  if (viewCart) {
    viewCart.addEventListener('click', () => {
      window.location.href = "cart.html";
    });
  }
});

// ======== ADD PRODUCT FORM HANDLING ========
const productForm = document.getElementById('productForm');
if (productForm) {
  productForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('productName').value;
    const desc = document.getElementById('productDescription').value;
    const image = document.getElementById('productImage').value;
    const price = document.getElementById('productPrice').value;
    
    const newProduct = { name, desc, image, price };
    
    // Save to localStorage
    const products = JSON.parse(localStorage.getItem('products')) || [];
    products.push(newProduct);
    localStorage.setItem('products', JSON.stringify(products));
    
    const msg = document.getElementById('message');
    msg.innerText = "✅ Product added successfully!";
    msg.style.color = "green";
    
    productForm.reset();
    
    // Animation feedback
    msg.classList.add('fade-in');
    setTimeout(() => msg.classList.remove('fade-in'), 1500);
  });
}

// ======== DISPLAY PRODUCTS ON HOME PAGE ========
function displayProducts() {
  const productList = document.getElementById('productList');
  if (!productList) return;
  
  const products = JSON.parse(localStorage.getItem('products')) || [];
  
  if (products.length === 0) {
    productList.innerHTML = "<p>No products added yet.</p>";
  } else {
    productList.innerHTML = products.map((p, index) => `
      <div class="card fade-in">
        <img src="${p.image}" alt="${p.name}">
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <p><strong>PKR ${p.price}</strong></p>
        <button class="addToCart" data-index="${index}">Add to Cart</button>
      </div>
    `).join('');
  }
  
  // Attach Add to Cart event
  document.querySelectorAll('.addToCart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const index = e.target.dataset.index;
      addToCart(products[index]);
    });
  });
}

document.addEventListener("DOMContentLoaded", displayProducts);

// ======== ADD TO CART ========
function addToCart(product) {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  cart.push(product);
  localStorage.setItem('cart', JSON.stringify(cart));
  alert(`${product.name} added to cart!`);
}

// ======== DISPLAY CART ITEMS ========
function displayCart() {
  const cartContainer = document.getElementById('cartContainer');
  const totalPriceEl = document.getElementById('totalPrice');
  if (!cartContainer) return;
  
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  
  if (cart.length === 0) {
    cartContainer.innerHTML = "<p>Your cart is empty.</p>";
    totalPriceEl.innerText = "";
    return;
  }
  
  let total = 0;
  cartContainer.innerHTML = cart.map((item, index) => {
    total += parseFloat(item.price);
    return `
      <div class="cart-item fade-in">
        <img src="${item.image}" alt="${item.name}">
        <div>
          <h4>${item.name}</h4>
          <p>${item.desc}</p>
          <strong>PKR ${item.price}</strong>
        </div>
        <button class="removeItem" data-index="${index}">❌</button>
      </div>
    `;
  }).join('');
  
  totalPriceEl.innerText = `Total: PKR ${total}`;
  
  // Remove item buttons
  document.querySelectorAll('.removeItem').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const index = e.target.dataset.index;
      removeFromCart(index);
    });
  });
}

document.addEventListener("DOMContentLoaded", displayCart);

// ======== REMOVE FROM CART ========
function removeFromCart(index) {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  cart.splice(index, 1);
  localStorage.setItem('cart', JSON.stringify(cart));
  displayCart();
}

// ======== BASIC ANIMATION CSS HOOKS ========
document.addEventListener("DOMContentLoaded", () => {
  const fadeElems = document.querySelectorAll('.fade-in');
  fadeElems.forEach(el => {
    el.style.opacity = 0;
    setTimeout(() => {
      el.style.transition = "opacity 0.7s ease-in-out";
      el.style.opacity = 1;
    }, 100);
  });
});