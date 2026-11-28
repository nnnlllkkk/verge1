const catalogData = [
    {
        id: 1,
        name: "Куртка Oversize Неоновая",
        category: "Верхняя одежда",
        price: 8990,
        image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900&q=85",
        kind: "top",
        sizes: ["S", "M", "L", "XL", "XXL"],
        description: "Объёмный силуэт, плотный материал и универсальный дизайн для повседневных образов."
    },
    {
        id: 2,
        name: "Брюки Карго Wide Leg",
        category: "Брюки",
        price: 4590,
        image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=900&q=85",
        kind: "bottom",
        sizes: ["S", "M", "L", "XL", "XXL"],
        description: "Свободные брюки с удобной посадкой и функциональными карманами."
    },
    {
        id: 3,
        name: "Худи Базовое Black",
        category: "Свитшоты",
        price: 3990,
        image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=900&q=85",
        kind: "top",
        sizes: ["S", "M", "L", "XL", "XXL"],
        description: "Мягкое базовое худи, которое легко сочетается с повседневной одеждой."
    },
    {
        id: 4,
        name: "Кроссовки Chunky Matrix",
        category: "Обувь",
        price: 12990,
        image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=900&q=85",
        kind: "shoes",
        sizes: ["39", "40", "41", "42", "43", "44", "45"],
        description: "Массивная подошва и лаконичный силуэт для городских комплектов."
    },
    {
        id: 5,
        name: "Футболка Acid Wash",
        category: "Футболки",
        price: 1990,
        image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=900&q=85",
        kind: "top",
        sizes: ["S", "M", "L", "XL", "XXL"],
        description: "Футболка свободного кроя с выразительной фактурой ткани."
    },
    {
        id: 6,
        name: "Джинсы Baggy Vintage",
        category: "Джинсы",
        price: 5490,
        image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=900&q=85",
        kind: "bottom",
        sizes: ["S", "M", "L", "XL", "XXL"],
        description: "Джинсы свободного кроя в винтажном стиле."
    },
    {
        id: 7,
        name: "Кроссовки Street Runner",
        category: "Обувь",
        price: 7990,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&q=85",
        kind: "shoes",
        sizes: ["39", "40", "41", "42", "43", "44", "45"],
        description: "Лёгкие городские кроссовки с ярким спортивным акцентом."
    }
];

function getCart() {
    try {
        const cart = JSON.parse(localStorage.getItem("verge_cart"));
        return Array.isArray(cart) ? cart : [];
    } catch (error) {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem("verge_cart", JSON.stringify(cart));
    updateCartBadge();
}

function formatPrice(price) {
    return Number(price || 0).toLocaleString("ru-RU") + " ₽";
}

function updateCartBadge() {
    const badge = document.getElementById("cart-badge");
    if (!badge) return;

    const count = getCart().reduce(function (sum, item) {
        return sum + (Number(item.quantity) || 0);
    }, 0);

    badge.textContent = count;
    badge.classList.toggle("is-visible", count > 0);
}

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

function initSiteHeader() {
    const oldHeader = document.querySelector("body > header");

    if (oldHeader) oldHeader.remove();

    const headerHTML = `
        <header class="site-header">
            <div class="site-header__inner">

                <a href="index.html" class="site-logo">
                    VERGE<span>.</span>
                </a>

                <button type="button"
                    class="menu-toggle"
                    id="menu-toggle"
                    aria-label="Открыть меню"
                    aria-expanded="false">

                    <span></span>
                    <span></span>
                    <span></span>

                </button>

                <nav class="site-nav" id="site-nav">

                    <a href="index.html"
                       class="nav-link"
                       data-page="index.html">
                       Главная
                    </a>

                    <a href="catalog.html"
                       class="nav-link"
                       data-page="catalog.html">
                       Каталог
                    </a>

                    <a href="lookbook.html"
                       class="nav-link"
                       data-page="lookbook.html">
                       Lookbook
                    </a>

                    <a href="smart.html"
                       class="nav-link"
                       data-page="smart.html">
                       Умный подбор
                    </a>

                    <a href="cart.html"
                       class="nav-link nav-link--cart"
                       data-page="cart.html">

                        Корзина
                        <span id="cart-badge" class="cart-badge">0</span>

                    </a>

                    <a href="profile.html"
                       class="nav-link"
                       data-page="profile.html">
                       Профиль
                    </a>

                </nav>
            </div>
        </header>
    `;

    document.body.insertAdjacentHTML("afterbegin", headerHTML);

    const currentPage =
        window.location.pathname.split("/").pop() || "index.html";

    let activePage = currentPage;

    if (currentPage === "product.html") {
        activePage = "catalog.html";
    }

    if (currentPage === "checkout.html") {
        activePage = "cart.html";
    }

    if (currentPage === "auth.html") {
        activePage = "profile.html";
    }

    document.querySelectorAll(".nav-link").forEach(function (link) {
        if (link.dataset.page === activePage) {
            link.classList.add("is-active");
            link.setAttribute("aria-current", "page");
        }
    });

    const menuButton = document.getElementById("menu-toggle");
    const nav = document.getElementById("site-nav");

    menuButton.addEventListener("click", function () {
        const isOpen = nav.classList.toggle("is-open");

        menuButton.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            nav.classList.remove("is-open");

            menuButton.setAttribute("aria-expanded", "false");
        });
    });
}

document.addEventListener("DOMContentLoaded", function () {
    initSiteHeader();
    updateCartBadge();
});

function initSiteFooter() {

    if (document.querySelector(".site-footer")) {
        return;
    }

    const footer = document.createElement("footer");

    footer.className = "site-footer";

    footer.innerHTML = `

        <div class="footer-container">

            <div class="footer-main">

                <div class="footer-brand">

                    <a href="index.html" class="footer-logo">
                        VERGE<span>.</span>
                    </a>

                    <p>
                        Современная одежда для тех,
                        кто создаёт собственный стиль.
                    </p>

                    <span class="footer-slogan">
                        YOUR STYLE. YOUR RULES.
                    </span>

                </div>

                <div class="footer-column">

                    <h3>МАГАЗИН</h3>

                    <a href="catalog.html">Каталог</a>
                    <a href="lookbook.html">Lookbook</a>
                    <a href="smart.html">Подбор размера</a>

                </div>

                <div class="footer-column">

                    <h3>ПОКУПАТЕЛЯМ</h3>

                    <a href="cart.html">Корзина</a>
                    <a href="profile.html">Личный кабинет</a>
                    <a href="checkout.html">Оформление заказа</a>

                </div>

                <div class="footer-column">

                    <h3>ИНФОРМАЦИЯ</h3>

                    <a href="index.html">Главная</a>
                    <a href="auth.html">Войти в аккаунт</a>

                </div>

            </div>

            <div class="footer-bottom">

                <span>
                    © ${new Date().getFullYear()} VERGE. Все права защищены.
                </span>

                <span class="footer-bottom-text">
                    MADE FOR YOUR STYLE.
                </span>

            </div>

        </div>

    `;

    document.body.appendChild(footer);

}

document.addEventListener("DOMContentLoaded", function () {
    initSiteFooter();
});
