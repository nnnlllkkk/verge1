
function readCurrentUser() {

    try {
        return JSON.parse(localStorage.getItem("verge_user"));
    } catch (error) {
        return null;
    }

}

function escapeProfileText(value) {

    return String(value || "").replace(/[&<>"']/g, function (character) {

        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return replacements[character];

    });

}

function renderProfile() {

    const container = document.getElementById("profile-content");

    if (!container) return;

    const user = readCurrentUser();

    if (!user || !user.email) {

        container.innerHTML = `

            <section class="profile-empty">

                <div class="profile-empty__icon">V.</div>

                <p class="page-eyebrow">VERGE ACCOUNT</p>

                <h2>Добро пожаловать в Verge</h2>

                <p>
                    Войди в существующий аккаунт
                    или создай новый, чтобы пользоваться личным кабинетом.
                </p>

                <div class="profile-actions">

                    <a href="auth.html?mode=login"
                       class="primary-btn">
                        Войти
                    </a>

                    <a href="auth.html?mode=register"
                       class="secondary-btn">
                        Регистрация
                    </a>

                </div>

            </section>

        `;

        return;

    }

    const name = escapeProfileText(user.name || "Пользователь");
    const email = escapeProfileText(user.email);

    const initials = name
        .split(" ")
        .filter(Boolean)
        .map(function (part) {
            return part.charAt(0);
        })
        .slice(0, 2)
        .join("")
        .toUpperCase() || "V";

    const cart = getCart();

    const cartCount = cart.reduce(function (sum, item) {
        return sum + (Number(item.quantity) || 0);
    }, 0);

    const total = cart.reduce(function (sum, item) {
        return sum + Number(item.price) * Number(item.quantity || 1);
    }, 0);

    container.innerHTML = `

        <section class="profile-layout">

            <div class="profile-cover">

                <div class="profile-cover__label">
                    VERGE / PERSONAL ACCOUNT
                </div>

                <div class="profile-cover__decoration">
                    V.
                </div>

                <div class="profile-hero">

                    <div class="profile-avatar">
                        ${initials}
                    </div>

                    <div class="profile-hero__info">

                        <span>ТВОЙ ЛИЧНЫЙ КАБИНЕТ</span>

                        <h2>${name}</h2>

                        <p>${email}</p>

                    </div>

                    <div class="profile-status">
                        <span></span>
                        Аккаунт активен
                    </div>

                </div>

            </div>

            <div class="profile-content-grid">

                <section class="profile-info-card">

                    <p class="page-eyebrow">
                        МОИ ДАННЫЕ
                    </p>

                    <h3>Информация профиля</h3>

                    <div class="profile-detail">

                        <span>Имя пользователя</span>

                        <strong>${name}</strong>

                    </div>

                    <div class="profile-detail">

                        <span>Электронная почта</span>

                        <strong>${email}</strong>

                    </div>

                    <div class="profile-detail">

                        <span>Статус</span>

                        <strong class="profile-green">
                            Активен
                        </strong>

                    </div>

                </section>

                <section class="profile-info-card">

                    <p class="page-eyebrow">
                        МОЯ КОРЗИНА
                    </p>

                    <h3>Твои покупки</h3>

                    <div class="profile-stat">

                        <div>
                            <span>Товаров</span>
                            <strong>${cartCount}</strong>
                        </div>

                        <div>
                            <span>Позиций</span>
                            <strong>${cart.length}</strong>
                        </div>

                    </div>

                    <div class="profile-detail">

                        <span>Стоимость корзины</span>

                        <strong class="profile-green">
                            ${formatPrice(total)}
                        </strong>

                    </div>

                    <a href="cart.html" class="profile-action-link">
                        Перейти в корзину →
                    </a>

                </section>

            </div>

            <section class="profile-shortcuts">

                <p class="page-eyebrow">
                    БЫСТРЫЙ ДОСТУП
                </p>

                <div class="profile-shortcuts-grid">

                    <a href="catalog.html" class="profile-shortcut">

                        <span>01</span>

                        <strong>Каталог</strong>

                        <small>Посмотреть коллекцию</small>

                        <b>↗</b>

                    </a>

                    <a href="lookbook.html" class="profile-shortcut">

                        <span>02</span>

                        <strong>Lookbook</strong>

                        <small>Собрать свой образ</small>

                        <b>↗</b>

                    </a>

                    <a href="smart.html" class="profile-shortcut">

                        <span>03</span>

                        <strong>Подбор размера</strong>

                        <small>Найти подходящий размер</small>

                        <b>↗</b>

                    </a>

                </div>

            </section>

            <div class="profile-bottom">

                <p>
                    VERGE — YOUR STYLE. YOUR RULES.
                </p>

                <button type="button"
                        id="logout-button"
                        class="logout-btn">

                    Выйти из аккаунта ↗

                </button>

            </div>

        </section>

    `;

    document.getElementById("logout-button").addEventListener(
        "click",
        function () {

            localStorage.removeItem("verge_user");

            renderProfile();

        }
    );

}

document.addEventListener("DOMContentLoaded", renderProfile);
