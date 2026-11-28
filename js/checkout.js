
document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("checkout-form");

    if (!form) return;

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const user = JSON.parse(
            localStorage.getItem("verge_user") || "null"
        );

        if (!user || !user.email) {
            showToast("Сначала войдите в аккаунт");

            setTimeout(function () {
                window.location.href = "auth.html?mode=login";
            }, 1000);

            return;
        }

        const cart = getCart();

        if (cart.length === 0) {
            showToast("Корзина пуста");
            return;
        }

        const address = document
            .getElementById("delivery-address")
            .value.trim();

        const phone = document
            .getElementById("delivery-phone")
            .value.trim();

        const total = cart.reduce(function (sum, item) {

            return sum +
                Number(item.price) *
                Number(item.quantity || 1);

        }, 0);

        const order = {

            id: Date.now(),

            email: user.email.toLowerCase(),

            createdAt: new Date().toISOString(),

            status: "В обработке",

            address: address,

            phone: phone,

            items: cart.map(function (item) {

                return {
                    id: item.id,
                    name: item.name,
                    price: Number(item.price),
                    image: item.image,
                    size: item.size,
                    quantity: Number(item.quantity || 1)
                };

            }),

            total: total

        };

        let orders = [];

        try {
            orders = JSON.parse(
                localStorage.getItem("verge_orders") || "[]"
            );

            if (!Array.isArray(orders)) {
                orders = [];
            }

        } catch (error) {
            orders = [];
        }

        orders.push(order);

        localStorage.setItem(
            "verge_orders",
            JSON.stringify(orders)
        );

        localStorage.removeItem("verge_cart");

        showToast("Заказ успешно оформлен!");

        setTimeout(function () {
            window.location.href = "profile.html";
        }, 1200);

    });

});
