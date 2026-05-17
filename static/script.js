// Global state
let currentCategoryId = null;
let currentProductId = null;
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// API Base URL
const API_BASE = 'http://localhost:5000/api';

// DOM Elements
const pages = {
    home: document.getElementById('home-page'),
    categories: document.getElementById('categories-page'),
    products: document.getElementById('products-page'),
    productDetail: document.getElementById('product-detail-page'),
    cart: document.getElementById('cart-page')
};

// Helper Functions
function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').textContent = count;
    localStorage.setItem('cart', JSON.stringify(cart));
}

function addToCart(product) {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    updateCartCount();
    alert(`${product.name} added to cart!`);
}

function showPage(pageName) {
    Object.keys(pages).forEach(page => {
        pages[page].classList.remove('active-page');
    });
    pages[pageName].classList.add('active-page');
    
    // Update nav active state
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === pageName) {
            item.classList.add('active');
        }
    });
}

// Load featured products on home page
async function loadFeaturedProducts() {
    try {
        const response = await fetch(`${API_BASE}/products`);
        const products = await response.json();
        const featured = products.slice(0, 6);
        const grid = document.getElementById('featured-products-grid');
        grid.innerHTML = featured.map(product => `
            <div class="product-card" data-id="${product.id}">
                <img src="${product.image_url}" alt="${product.name}">
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <p>${product.description.substring(0, 60)}...</p>
                    <div class="price">$${product.price}</div>
                    <button class="btn-cart add-to-cart-btn" data-id="${product.id}" data-name="${product.name}" data-price="${product.price}" data-image="${product.image_url}">Add to Cart</button>
                </div>
            </div>
        `).join('');
        
        // Add event listeners to product cards
        document.querySelectorAll('.product-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.classList.contains('add-to-cart-btn')) {
                    const id = card.dataset.id;
                    showProductDetail(id);
                }
            });
        });
        
        attachCartButtons();
    } catch (error) {
        console.error('Error loading featured products:', error);
    }
}

// Load categories
async function loadCategories() {
    try {
        const response = await fetch(`${API_BASE}/categories`);
        const categories = await response.json();
        const grid = document.getElementById('categories-grid');
        grid.innerHTML = categories.map(cat => `
            <div class="category-card" data-id="${cat.id}">
                <img src="${cat.image_url}" alt="${cat.name}">
                <div class="category-info">
                    <h3>${cat.name}</h3>
                    <p>${cat.description}</p>
                </div>
            </div>
        `).join('');
        
        document.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('click', () => {
                const catId = card.dataset.id;
                showProductsByCategory(catId);
            });
        });
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

// Show products by category
async function showProductsByCategory(categoryId) {
    currentCategoryId = categoryId;
    try {
        const response = await fetch(`${API_BASE}/products?category_id=${categoryId}`);
        const products = await response.json();
        const categoriesResp = await fetch(`${API_BASE}/categories`);
        const categories = await categoriesResp.json();
        const category = categories.find(c => c.id == categoryId);
        document.getElementById('category-title').textContent = `${category.name} - Products`;
        
        const grid = document.getElementById('products-grid');
        grid.innerHTML = products.map(product => `
            <div class="product-card" data-id="${product.id}">
                <img src="${product.image_url}" alt="${product.name}">
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <p>${product.description.substring(0, 60)}...</p>
                    <div class="price">$${product.price}</div>
                    <button class="btn-cart add-to-cart-btn" data-id="${product.id}" data-name="${product.name}" data-price="${product.price}" data-image="${product.image_url}">Add to Cart</button>
                </div>
            </div>
        `).join('');
        
        document.querySelectorAll('.product-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.classList.contains('add-to-cart-btn')) {
                    const id = card.dataset.id;
                    showProductDetail(id);
                }
            });
        });
        
        attachCartButtons();
        showPage('products');
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

// Show product detail
async function showProductDetail(productId) {
    currentProductId = productId;
    try {
        const response = await fetch(`${API_BASE}/products/${productId}`);
        const product = await response.json();
        const container = document.getElementById('product-detail-container');
        container.innerHTML = `
            <div class="product-detail">
                <div class="product-detail-image">
                    <img src="${product.image_url}" alt="${product.name}" style="width:100%; max-width:400px; border-radius:10px;">
                </div>
                <div class="product-detail-info">
                    <h2>${product.name}</h2>
                    <p class="category">Category: ${product.category_name}</p>
                    <p class="price">$${product.price}</p>
                    <p class="description">${product.description}</p>
                    <p class="stock">In Stock: ${product.stock} units</p>
                    <button class="btn-primary" id="detail-add-to-cart">Add to Cart</button>
                </div>
            </div>
        `;
        document.getElementById('detail-add-to-cart').addEventListener('click', () => {
            addToCart({
                id: product.id,
                name: product.name,
                price: product.price,
                image_url: product.image_url
            });
        });
        showPage('productDetail');
    } catch (error) {
        console.error('Error loading product detail:', error);
    }
}

// Render cart page
function renderCart() {
    const container = document.getElementById('cart-items-container');
    const summary = document.getElementById('cart-summary');
    
    if (cart.length === 0) {
        container.innerHTML = '<p>Your cart is empty. Start shopping!</p>';
        summary.innerHTML = '';
        return;
    }
    
    let total = 0;
    container.innerHTML = cart.map((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        return `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>$${item.price} x ${item.quantity} = $${itemTotal.toFixed(2)}</p>
                </div>
                <div class="cart-item-actions">
                    <button onclick="updateQuantity(${index}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateQuantity(${index}, 1)">+</button>
                    <button onclick="removeFromCart(${index})"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `;
    }).join('');
    
    summary.innerHTML = `
        <div class="cart-summary">
            <h3>Total: $${total.toFixed(2)}</h3>
            <button class="checkout-btn" id="checkout-btn">Proceed to Checkout</button>
        </div>
    `;
    document.getElementById('checkout-btn')?.addEventListener('click', () => {
        alert('Thank you for your order! This is a demo. Your cart would be processed.');
        cart = [];
        updateCartCount();
        renderCart();
    });
}

function updateQuantity(index, delta) {
    const newQuantity = cart[index].quantity + delta;
    if (newQuantity <= 0) {
        cart.splice(index, 1);
    } else {
        cart[index].quantity = newQuantity;
    }
    updateCartCount();
    renderCart();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartCount();
    renderCart();
}

function attachCartButtons() {
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.removeEventListener('click', handleCartClick);
        btn.addEventListener('click', handleCartClick);
    });
}

function handleCartClick(e) {
    e.stopPropagation();
    const btn = e.currentTarget;
    const product = {
        id: btn.dataset.id,
        name: btn.dataset.name,
        price: parseFloat(btn.dataset.price),
        image_url: btn.dataset.image
    };
    addToCart(product);
}

// Chatbot functionality
function initChatbot() {
    const icon = document.getElementById('chatbot-icon');
    const window = document.getElementById('chatbot-window');
    const closeBtn = document.getElementById('close-chat');
    const sendBtn = document.getElementById('send-chat');
    const input = document.getElementById('chat-input');
    const messagesDiv = document.getElementById('chat-messages');
    
    icon.addEventListener('click', () => {
        window.classList.toggle('hidden');
    });
    
    closeBtn.addEventListener('click', () => {
        window.classList.add('hidden');
    });
    
    async function sendMessage() {
        const message = input.value.trim();
        if (!message) return;
        
        // Add user message
        messagesDiv.innerHTML += `<div class="message user">${escapeHtml(message)}</div>`;
        input.value = '';
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
        
        try {
            const response = await fetch(`${API_BASE}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: message })
            });
            const data = await response.json();
            messagesDiv.innerHTML += `<div class="message bot">${escapeHtml(data.response)}</div>`;
            messagesDiv.scrollTop = messagesDiv.scrollHeight;
        } catch (error) {
            messagesDiv.innerHTML += `<div class="message bot">Sorry, I'm having trouble connecting. Please try again later.</div>`;
        }
    }
    
    sendBtn.addEventListener('click', sendMessage);
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Navigation and Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    loadFeaturedProducts();
    loadCategories();
    renderCart();
    updateCartCount();
    initChatbot();
    
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            const page = item.dataset.page;
            if (page === 'home') showPage('home');
            else if (page === 'categories') showPage('categories');
            else if (page === 'cart') {
                renderCart();
                showPage('cart');
            }
        });
    });
    
    document.getElementById('shop-now-btn')?.addEventListener('click', () => {
        showPage('categories');
    });
    
    document.getElementById('back-to-categories')?.addEventListener('click', () => {
        showPage('categories');
    });
    
    document.getElementById('back-to-products')?.addEventListener('click', () => {
        if (currentCategoryId) {
            showProductsByCategory(currentCategoryId);
        } else {
            showPage('categories');
        }
    });
    
    // Hamburger menu for mobile
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    hamburger?.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });
});