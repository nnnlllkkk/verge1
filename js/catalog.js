
const catalogGrid = document.getElementById("catalog-grid");

if (catalogGrid) {
    fetch("/api/products")
        .then(function (response) {
            if (!response.ok) {
                throw new Error("Ошибка загрузки товаров");
            }
            return response.json();
        })
        .then(function (products) {
            catalogGrid.innerHTML = products.map(function (item) {

                const oldItem = catalogData.find(function (product) {
                    return product.id == item.id;
                });

                const imageUrl =
                    "https://fhkwxghxygiepbrnbdyq.supabase.co/storage/v1/object/public/product-images/" +
                    encodeURIComponent(item.image_path);

                return `
                    <article class="product-card">

                        <a href="product.html?id=${item.id}"
                           class="product-card__image">

                            <img src="${imageUrl}"
                                 alt="${item.name}"
                                 loading="lazy">

                            <span class="product-card__tag">
                                ${oldItem ? oldItem.category : ""}
                            </span>

                        </a>

                        <div class="product-card__content">

                            <p class="product-card__category">
                                VERGE / COLLECTION
                            </p>

                            <h2>${item.name}</h2>

                            <div class="product-card__bottom">

                                <strong class="product-price">
                                    ${formatPrice(item.price)}
                                </strong>

                                <a class="product-card__link"
                                   href="product.html?id=${item.id}">
                                    Выбрать размер ↗
                                </a>

                            </div>

                        </div>

                    </article>
                `;
            }).join("");
        })
        .catch(function (error) {
            console.error("Ошибка загрузки каталога:", error);
        });
}
