const products = [
    {
        id: 1,
        name: "Wireless Headphones",
        price: 1299,
        category: "Electronics",
        image: "🎧"
    },
    {
        id: 2,
        name: "Smart Watch",
        price: 1999,
        category: "Electronics",
        image: "⌚"
    },
    {
        id: 3,
        name: "Travel Backpack",
        price: 899,
        category: "Accessories",
        image: "🎒"
    },
    {
        id: 4,
        name: "Coffee Mug",
        price: 299,
        category: "Home",
        image: "☕"
    },
    {
        id: 5,
        name: "Running Shoes",
        price: 1599,
        category: "Fashion",
        image: "👟"
    },
    {
        id: 6,
        name: "Sunglasses",
        price: 499,
        category: "Fashion",
        image: "🕶️"
    },
    {
        id: 7,
        name: "Desk Lamp",
        price: 650,
        category: "Home",
        image: "💡"
    },
    {
        id: 8,
        name: "Notebook",
        price: 120,
        category: "Stationery",
        image: "📓"
    }
];

// Get HTML elements
const productList = document.getElementById("product-list");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const subtotalElement = document.getElementById("subtotal");
const deliveryElement = document.getElementById("delivery");
const totalElement = document.getElementById("total");
const checkoutButton = document.getElementById("checkout-btn");
const checkoutDialog = document.getElementById("checkout-dialog");

// Load saved cart safely
function loadCart() {
    try {
        const savedCart = JSON.parse(
            localStorage.getItem("cart") || "{}"
        );

        if (
            savedCart &&
            typeof savedCart === "object" &&
            !Array.isArray(savedCart)
        ) {
            const validCart = {};

            for (const [id, quantity] of Object.entries(savedCart)) {
                const productExists = products.some(
                    product => product.id === Number(id)
                );

                if (
                    productExists &&
                    Number.isInteger(quantity) &&
                    quantity > 0
                ) {
                    validCart[id] = quantity;
                }
            }

            return validCart;
        }
    } catch (error) {
        console.error("Could not load saved cart:", error);
    }

    return {};
}

let cart = loadCart();

// Format price in Indian Rupees
function formatMoney(amount) {
    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });
}

// Display products dynamically
function renderProducts() {
    productList.textContent = "";

    products.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";

        const image = document.createElement("div");
        image.className = "product-image";
        image.textContent = product.image;

        const name = document.createElement("h3");
        name.textContent = product.name;

        const category = document.createElement("p");
        category.className = "category";
        category.textContent = product.category;

        const price = document.createElement("p");
        price.className = "price";
        price.textContent = formatMoney(product.price);

        const button = document.createElement("button");
        button.textContent = "Add to Cart";
        button.dataset.id = product.id;

        card.append(image, name, category, price, button);
        productList.appendChild(card);
    });
}

// Add product to cart
function addToCart(id) {
    cart[id] = (cart[id] || 0) + 1;
    saveCart();
}

// Change product quantity
function changeQuantity(id, delta) {
    if (!cart[id]) return;

    cart[id] += delta;

    if (cart[id] <= 0) {
        delete cart[id];
    }

    saveCart();
}

// Remove product completely
function removeItem(id) {
    delete cart[id];
    saveCart();
}

// Calculate subtotal, delivery and total
function calculateTotals() {
    const subtotal = Object.keys(cart).reduce((sum, id) => {
        const product = products.find(
            item => item.id === Number(id)
        );

        if (!product) return sum;

        return sum + product.price * cart[id];
    }, 0);

    // Delivery is ₹40 for orders below ₹500
    const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;

    return {
        subtotal,
        delivery,
        total: subtotal + delivery
    };
}

// Save cart in LocalStorage
function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
}

// Display cart
function renderCart() {
    cartItems.textContent = "";

    let totalItems = 0;

    Object.values(cart).forEach(quantity => {
        totalItems += quantity;
    });

    cartCount.textContent = totalItems;

    if (totalItems === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-message";
        emptyMessage.textContent =
            "Your cart is empty. Start shopping!";

        cartItems.appendChild(emptyMessage);
    } else {
        Object.keys(cart).forEach(id => {
            const product = products.find(
                item => item.id === Number(id)
            );

            if (!product) return;

            const quantity = cart[id];

            const item = document.createElement("div");
            item.className = "cart-item";

            const info = document.createElement("div");
            info.className = "cart-item-info";

            const name = document.createElement("h4");
            name.textContent = product.name;

            const price = document.createElement("p");
            price.textContent =
                formatMoney(product.price) + " each";

            const lineTotal = document.createElement("p");
            lineTotal.textContent =
                "Total: " + formatMoney(product.price * quantity);

            info.append(name, price, lineTotal);

            const controls = document.createElement("div");
            controls.className = "quantity-controls";

            const decrease = document.createElement("button");
            decrease.textContent = "−";
            decrease.dataset.action = "decrease";
            decrease.dataset.id = id;
            decrease.setAttribute(
                "aria-label",
                "Decrease " + product.name + " quantity"
            );

            const quantityText = document.createElement("span");
            quantityText.textContent = quantity;

            const increase = document.createElement("button");
            increase.textContent = "+";
            increase.dataset.action = "increase";
            increase.dataset.id = id;
            increase.setAttribute(
                "aria-label",
                "Increase " + product.name + " quantity"
            );

            const remove = document.createElement("button");
            remove.textContent = "Remove";
            remove.className = "remove-btn";
            remove.dataset.action = "remove";
            remove.dataset.id = id;

            controls.append(
                decrease,
                quantityText,
                increase,
                remove
            );

            item.append(info, controls);
            cartItems.appendChild(item);
        });
    }

    // Update prices
    const totals = calculateTotals();

    subtotalElement.textContent = formatMoney(totals.subtotal);
    deliveryElement.textContent = formatMoney(totals.delivery);
    totalElement.textContent = formatMoney(totals.total);

    checkoutButton.disabled = totalItems === 0;
}

// Product button click
productList.addEventListener("click", event => {
    const button = event.target.closest("button[data-id]");

    if (!button) return;

    addToCart(Number(button.dataset.id));
});

// Cart button clicks
cartItems.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    if (action === "increase") {
        changeQuantity(id, 1);
    } else if (action === "decrease") {
        changeQuantity(id, -1);
    } else if (action === "remove") {
        removeItem(id);
    }
});

// Open checkout preview
checkoutButton.addEventListener("click", () => {
    const details = document.getElementById("checkout-details");
    const checkoutTotal = document.getElementById("checkout-total");

    details.textContent = "";

    Object.keys(cart).forEach(id => {
        const product = products.find(
            item => item.id === Number(id)
        );

        if (!product) return;

        const line = document.createElement("div");
        line.className = "checkout-line";

        const name = document.createElement("span");
        name.textContent =
            product.name + " × " + cart[id];

        const price = document.createElement("span");
        price.textContent =
            formatMoney(product.price * cart[id]);

        line.append(name, price);
        details.appendChild(line);
    });

    const totals = calculateTotals();

    const deliveryLine = document.createElement("div");
    deliveryLine.className = "checkout-line";

    const deliveryName = document.createElement("span");
    deliveryName.textContent = "Delivery Fee";

    const deliveryPrice = document.createElement("span");
    deliveryPrice.textContent = formatMoney(totals.delivery);

    deliveryLine.append(deliveryName, deliveryPrice);
    details.appendChild(deliveryLine);

    checkoutTotal.textContent = formatMoney(totals.total);

    checkoutDialog.showModal();
});

// Close checkout preview
document.getElementById("close-dialog").addEventListener(
    "click",
    () => {
        checkoutDialog.close();
    }
);

// Close dialog when clicking outside
checkoutDialog.addEventListener("click", event => {
    if (event.target === checkoutDialog) {
        checkoutDialog.close();
    }
});

// Initial display
renderProducts();
renderCart();