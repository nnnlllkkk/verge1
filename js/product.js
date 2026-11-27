
const params = new URLSearchParams(window.location.search);
const productId = Number(params.get("id")) || 1;

const productView = document.getElementById("product-view");

if (productView) {
    fetch("/api/products")
        .then(function (response) {
            if (!response.ok) {
                throw new Error("Ошибка загрузки товара");
            }
            return response.json();
        })
        .then(function (products) {

            const item = products.find(function (product) {
                return Number(product.id) === productId;
            });

            if (!item) {
                productView.innerHTML = "<h2>Товар не найден</h2>";
                return;
            }

            const oldProduct = catalogData.find(function (product) {
                return Number(product.id) === productId;
            });

            const imageUrl =
                "https://fhkwxghxygiepbrnbdyq.supabase.co/storage/v1/object/public/product-images/" +
                encodeURIComponent(item.image_path);

            const product = {
                id: Number(item.id),
                name: item.name,
                description: item.description,
                price: Number(item.price),
                image: imageUrl,
                category: oldProduct ? oldProduct.category : "",
                sizes: oldProduct ? oldProduct.sizes : []
            };

            productView.innerHTML = `
                <section class="product-detail">

                    <div class="product-detail__image">

                        <img src="${product.image}"
                             alt="${product.name}">

                        <span class="product-detail__image-label">
                            VERGE / NEW COLLECTION
                        </span>

                    </div>

                    <div class="product-detail__content">

                        <p class="page-eyebrow">
                            ${product.category}
                        </p>

                        <h1 class="product-detail__title">
                            ${product.name}
                        </h1>

                        <p class="product-detail__price">
                            ${formatPrice(product.price)}
                        </p>

                        <p class="product-detail__description">
                            ${product.description || ""}
                        </p>

                        <label for="product-size" class="field-label">
                            Выберите размер
                        </label>

                        <select id="product-size"
                                class="form-control"
                                required>

                            <option value="" disabled selected hidden>
                                Выберите размер
                            </option>

                            ${product.sizes.map(function (size) {
                                return `<option value="${size}">${size}</option>`;
                            }).join("")}

                        </select>

                        <p class="form-hint">
                            Размер нужно выбрать до добавления товара в корзину.
                        </p>

                        <button type="button"
                                id="product-add"
                                class="primary-btn primary-btn--wide">

                            Добавить в корзину

                        </button>

                        <a href="smart.html" class="product-size-help">
                            Не знаете свой размер? Подобрать размер ↗
                        </a>

                    </div>

                </section>
            `;

            document.getElementById("product-add").addEventListener("click", function () {

                const size = document.getElementById("product-size").value;

                if (!size) {
                    showToast("Пожалуйста, выберите размер");
                    document.getElementById("product-size").focus();
                    return;
                }

                addToCart(product.id, size);
            });
        })
        .catch(function (error) {
            console.error("Ошибка загрузки товара:", error);
            productView.innerHTML = "<h2>Не удалось загрузить товар</h2>";
        });
}
