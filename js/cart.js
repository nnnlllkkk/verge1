
function addToCart(id, size, notify = true) {
    const product = catalogData.find(function (item) {
        return item.id === Number(id);
    });

    if (!product) {
        showToast("Не удалось найти товар");
        return;
    }

    if (!size || !product.sizes.includes(String(size))) {
        showToast("Сначала выберите размер товара");
        return;
    }

    const cart = getCart();

    const existing = cart.find(function (item) {
        return item.id === product.id &&
            String(item.size) === String(size);
    });

    if (existing) {
        existing.quantity = (Number(existing.quantity) || 0) + 1;
    } else {
        cart.push({
            ...product,
            size: String(size),
            quantity: 1
        });
    }

    saveCart(cart);

    if (notify) {
        showToast(product.name + " добавлен в корзину");
    }
}

function changeCartQuantity(index, change) {
    const cart = getCart();

    if (!cart[index]) return;

    cart[index].quantity =
        (Number(cart[index].quantity) || 1) + Number(change);

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    saveCart(cart);

    if (typeof renderCartPage === "function") {
        renderCartPage();
    }
}

function removeCartItem(index) {
    const cart = getCart();

    cart.splice(index, 1);

    saveCart(cart);

    if (typeof renderCartPage === "function") {
        renderCartPage();
    }
}

function showToast(message) {
    let toast = document.getElementById("toast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(window.vergeToastTimer);

    window.vergeToastTimer = setTimeout(function () {
        toast.classList.remove("show");
    }, 2400);
}

function renderCartPage() {
    const cart = getCart();

    const container = document.getElementById("cart-container");
    const actions = document.getElementById("cart-actions");

    if (!container || !actions) return;

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state__icon">◇</div>

                <h2>Корзина пока пуста</h2>

                <p>
                    Добавьте понравившиеся вещи из каталога
                    или соберите образ в Lookbook.
                </p>

                <a href="catalog.html" class="primary-btn">
                    Перейти в каталог
                </a>
            </div>
        `;

        actions.classList.add("hidden");
        return;
    }

    fetch("/api/products")
        .then(function (response) {
            if (!response.ok) {
                throw new Error("Ошибка загрузки товаров");
            }

            return response.json();
        })
        .then(function (products) {
            const updatedCart = cart.map(function (item) {
                const product = products.find(function (product) {
                    return Number(product.id) === Number(item.id);
                });

                if (product) {
                    item.name = product.name;
                    item.price = Number(product.price);

                    if (product.image_path) {
                        item.image =
                            "https://fhkwxghxygiepbrnbdyq.supabase.co/storage/v1/object/public/product-images/" +
                            encodeURIComponent(product.image_path);
                    }
                }

                return item;
            });

            saveCart(updatedCart);

            actions.classList.remove("hidden");

            container.innerHTML = updatedCart.map(function (item, index) {
                const quantity = Number(item.quantity) || 1;

                return `
                    <article class="cart-item">

                        <img src="${item.image}"
                             alt="${item.name}"
                             loading="lazy">

                        <div class="cart-item__info">

                            <p class="page-eyebrow">
                                ${item.category || "VERGE"}
                            </p>

                            <h2>${item.name}</h2>

                            <p>
                                Размер:
                                <strong>${item.size || "не выбран"}</strong>
                            </p>

                            <p class="cart-item__price">
                                ${formatPrice(item.price)}
                            </p>

                        </div>

                        <div class="cart-item__controls">

                            <div class="quantity-control">

                                <button type="button"
                                        onclick="changeCartQuantity(${index}, -1)">
                                    −
                                </button>

                                <span>${quantity}</span>

                                <button type="button"
                                        onclick="changeCartQuantity(${index}, 1)">
                                    +
                                </button>

                            </div>

                            <button type="button"
                                    class="remove-link"
                                    onclick="removeCartItem(${index})">
                                Удалить
                            </button>

                        </div>

                    </article>
                `;
            }).join("");

            const total = updatedCart.reduce(function (sum, item) {
                return sum +
                    Number(item.price) *
                    (Number(item.quantity) || 1);
            }, 0);

            document.getElementById("cart-total").textContent =
                formatPrice(total);
        })
        .catch(function (error) {
            console.error("Ошибка обновления корзины:", error);
            showToast("Не удалось загрузить товары");
        });
}

document.addEventListener("DOMContentLoaded", renderCartPage);
