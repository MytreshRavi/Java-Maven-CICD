const API_BASE = 'http://localhost:8080/api';

let restaurants = [];
let menuItems = [];
let cart = [];
let currentRestaurant = null;
let currentRestaurantId = null;

document.addEventListener('DOMContentLoaded', function() {
    loadRestaurants();
    
    document.getElementById('search-input').addEventListener('input', function(e) {
        filterRestaurants(e.target.value);
    });
    
    document.getElementById('checkout-form').addEventListener('submit', function(e) {
        e.preventDefault();
        placeOrder();
    });
});

async function loadRestaurants() {
    try {
        const response = await fetch(`${API_BASE}/restaurants`);
        restaurants = await response.json();
        displayRestaurants(restaurants);
    } catch (error) {
        console.error('Error loading restaurants:', error);
        showAlert('Failed to load restaurants', 'error');
    }
}

function displayRestaurants(restaurantList) {
    const grid = document.getElementById('restaurants-grid');
    
    if (restaurantList.length === 0) {
        grid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🍽️</div><div class="empty-state-text">No restaurants found</div></div>';
        return;
    }
    
    grid.innerHTML = restaurantList.map(restaurant => `
        <div class="restaurant-card" onclick="selectRestaurant(${restaurant.id}, '${restaurant.name}')">
            <img src="${restaurant.imageUrl}" alt="${restaurant.name}" class="restaurant-image">
            <div class="restaurant-info">
                <div class="restaurant-name">${restaurant.name}</div>
                <div class="restaurant-meta">
                    <span class="rating">⭐ ${restaurant.rating}</span>
                    <span>🚗 ${restaurant.deliveryTime} min</span>
                </div>
                <div class="restaurant-description">${restaurant.description}</div>
                <div class="restaurant-footer">
                    <span>${restaurant.cuisine}</span>
                    <span>Min: $${restaurant.minOrder}</span>
                </div>
            </div>
        </div>
    `).join('');
}

function filterRestaurants(query) {
    const filtered = restaurants.filter(r => 
        r.name.toLowerCase().includes(query.toLowerCase()) ||
        r.cuisine.toLowerCase().includes(query.toLowerCase()) ||
        r.description.toLowerCase().includes(query.toLowerCase())
    );
    displayRestaurants(filtered);
}

async function selectRestaurant(restaurantId, restaurantName) {
    currentRestaurantId = restaurantId;
    currentRestaurant = restaurants.find(r => r.id === restaurantId);
    
    try {
        const response = await fetch(`${API_BASE}/menu-items/restaurant/${restaurantId}`);
        menuItems = await response.json();
        
        document.getElementById('restaurants').style.display = 'none';
        document.getElementById('menu').style.display = 'block';
        document.getElementById('restaurant-name').textContent = restaurantName;
        
        displayMenuItems(menuItems);
        window.scrollTo(0, 0);
    } catch (error) {
        console.error('Error loading menu:', error);
        showAlert('Failed to load menu items', 'error');
    }
}

function displayMenuItems(items) {
    const container = document.getElementById('menu-items');
    
    if (items.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🍽️</div><div class="empty-state-text">No menu items available</div></div>';
        return;
    }
    
    container.innerHTML = items.map(item => `
        <div class="menu-item-card" onclick="showItemDetails(${item.id}, '${item.name}', '${item.description}', ${item.price}, '${item.imageUrl}', ${item.preparationTime})">
            <img src="${item.imageUrl}" alt="${item.name}" class="menu-item-image">
            <div class="menu-item-info">
                <div class="menu-item-name">${item.name}</div>
                <div class="menu-item-description">${item.description}</div>
                <div class="menu-item-footer">
                    <span class="price">$${item.price.toFixed(2)}</span>
                    <button class="btn-add" onclick="event.stopPropagation(); addToCart(${item.id}, '${item.name}', ${item.price})">Add</button>
                </div>
            </div>
        </div>
    `).join('');
}

function showItemDetails(id, name, description, price, imageUrl, prepTime) {
    const modal = document.getElementById('item-modal');
    const itemDetails = document.getElementById('item-details');
    
    itemDetails.innerHTML = `
        <img src="${imageUrl}" alt="${name}" class="modal-item-image">
        <h2 class="modal-item-name">${name}</h2>
        <p class="modal-item-description">${description}</p>
        <div class="modal-item-price">$${price.toFixed(2)}</div>
        <div class="modal-item-prep-time">⏱️ Preparation time: ${prepTime} minutes</div>
        <button class="btn-primary" onclick="addToCart(${id}, '${name}', ${price}); closeModal();">Add to Cart</button>
    `;
    
    modal.style.display = 'flex';
}

function closeModal() {
    document.getElementById('item-modal').style.display = 'none';
}

function addToCart(itemId, itemName, price) {
    const existingItem = cart.find(item => item.id === itemId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: itemId,
            name: itemName,
            price: price,
            restaurantId: currentRestaurantId,
            quantity: 1
        });
    }
    
    updateCart();
    showAlert(`${itemName} added to cart!`, 'success');
}

function updateCart() {
    updateCartCount();
    
    if (cart.length > 0) {
        calculateDeliveryFee();
    }
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').textContent = totalItems;
}

function showCart() {
    document.getElementById('restaurants').style.display = 'none';
    document.getElementById('menu').style.display = 'none';
    document.getElementById('orders-section').style.display = 'none';
    document.getElementById('cart-section').style.display = 'block';
    
    displayCart();
    window.scrollTo(0, 0);
}

function displayCart() {
    const cartItemsContainer = document.getElementById('cart-items');
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🛒</div>
                <div class="empty-state-text">Your cart is empty</div>
                <button class="btn-primary" onclick="goBackToRestaurants()">Continue Shopping</button>
            </div>
        `;
        document.getElementById('checkout-form').style.display = 'none';
        return;
    }
    
    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <h3>${item.name}</h3>
                <p>Quantity: ${item.quantity}</p>
            </div>
            <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
            <button class="btn-remove" onclick="removeFromCart(${item.id})">Remove</button>
        </div>
    `).join('');
    
    document.getElementById('checkout-form').classList.add('show');
    calculateTotal();
}

function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    updateCart();
    displayCart();
}

function calculateDeliveryFee() {
    if (currentRestaurant) {
        return currentRestaurant.deliveryFee;
    }
    return 2.99;
}

function calculateTotal() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = calculateDeliveryFee();
    const total = subtotal + deliveryFee;
    
    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('delivery-fee').textContent = `$${deliveryFee.toFixed(2)}`;
    document.getElementById('total').textContent = `$${total.toFixed(2)}`;
}

async function placeOrder() {
    const customerName = document.getElementById('customer-name').value;
    const customerEmail = document.getElementById('customer-email').value;
    const customerPhone = document.getElementById('customer-phone').value;
    const customerAddress = document.getElementById('customer-address').value;
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = calculateDeliveryFee();
    const totalPrice = subtotal + deliveryFee;
    
    const order = {
        restaurantId: currentRestaurantId,
        customerName: customerName,
        customerEmail: customerEmail,
        customerPhone: customerPhone,
        customerAddress: customerAddress,
        itemsList: cart.map(item => `${item.name} x${item.quantity}`).join(', '),
        totalPrice: totalPrice
    };
    
    try {
        const response = await fetch(`${API_BASE}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(order)
        });
        
        if (response.ok) {
            const savedOrder = await response.json();
            showAlert('Order placed successfully! Order ID: ' + savedOrder.id, 'success');
            
            cart = [];
            updateCart();
            document.getElementById('checkout-form').reset();
            
            setTimeout(() => {
                goBackToRestaurants();
            }, 2000);
        } else {
            showAlert('Failed to place order', 'error');
        }
    } catch (error) {
        console.error('Error placing order:', error);
        showAlert('Error placing order', 'error');
    }
}

async function showOrders() {
    document.getElementById('restaurants').style.display = 'none';
    document.getElementById('menu').style.display = 'none';
    document.getElementById('cart-section').style.display = 'none';
    document.getElementById('orders-section').style.display = 'block';
    
    try {
        const response = await fetch(`${API_BASE}/orders`);
        const orders = await response.json();
        displayOrders(orders);
    } catch (error) {
        console.error('Error loading orders:', error);
        showAlert('Failed to load orders', 'error');
    }
    
    window.scrollTo(0, 0);
}

function displayOrders(orders) {
    const ordersList = document.getElementById('orders-list');
    
    if (orders.length === 0) {
        ordersList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📦</div>
                <div class="empty-state-text">No orders yet</div>
                <button class="btn-primary" onclick="goBackToRestaurants()">Place an Order</button>
            </div>
        `;
        return;
    }
    
    ordersList.innerHTML = orders.reverse().map(order => `
        <div class="order-card">
            <div class="order-header">
                <div class="order-number">Order #${order.id}</div>
                <div class="order-status">${order.status}</div>
            </div>
            <div class="order-details">
                <div class="order-detail-row">
                    <span>Customer:</span>
                    <span>${order.customerName}</span>
                </div>
                <div class="order-detail-row">
                    <span>Items:</span>
                    <span>${order.itemsList}</span>
                </div>
                <div class="order-detail-row">
                    <span>Delivery Address:</span>
                    <span>${order.customerAddress}</span>
                </div>
                <div class="order-detail-row">
                    <span>Total:</span>
                    <span>$${order.totalPrice.toFixed(2)}</span>
                </div>
                <div class="order-detail-row">
                    <span>Ordered At:</span>
                    <span>${new Date(order.createdAt).toLocaleString()}</span>
                </div>
                <div class="order-detail-row">
                    <span>Expected Delivery:</span>
                    <span>${new Date(order.deliveryAt).toLocaleString()}</span>
                </div>
            </div>
        </div>
    `).join('');
}

function goBackToRestaurants() {
    document.getElementById('restaurants').style.display = 'block';
    document.getElementById('menu').style.display = 'none';
    document.getElementById('cart-section').style.display = 'none';
    document.getElementById('orders-section').style.display = 'none';
    currentRestaurant = null;
    currentRestaurantId = null;
    window.scrollTo(0, 0);
}

function showAlert(message, type) {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    document.body.insertBefore(alert, document.body.firstChild);
    
    setTimeout(() => {
        alert.remove();
    }, 3000);
}

window.onclick = function(event) {
    const modal = document.getElementById('item-modal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
}
