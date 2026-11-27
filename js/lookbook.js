
const lookGroups = [
    { title: "Верх", kind: "top" },
    { title: "Низ", kind: "bottom" },
    { title: "Обувь", kind: "shoes" }
];

let currentLook = [];
let lookProducts = [];

function getRandomProduct(products, previousId) {
    let available = products;

    if (products.length > 1 && previousId) {
        available = products.filter(function (item) {
            return item.id !== previousId;
        });
    }

    if (available.length === 0) return null;

    return available[Math.floor(Math.random() * available.length)];
}

function generateRandomLook() {
    const lookItems = document.getElementById("look-items");

    if (!lookItems) return;

    const previousLook = currentLook.slice();

    currentLook = lookGroups.map(function (group, index) {
        const products = lookProducts.filter(function (item) {
            return item.kind === group.kind;
        });

        return {
            group: group.title,
            product: getRandomProduct(
                products,
                previousLook[index] ? previousLook[index].product.id : null
            )
        };
    });

    if (currentLook.some(function (item) {
        return !item.product;
    })) {
        lookItems.innerHTML = "<p>Не удалось подобрать товары для образа.</p>";
        return;
    }

    lookItems.innerHTML = currentLook.map(function (lookItem, index) {
        const item = lookItem.product;

        return `
            <article class="look-item">
                <div class="look-item__image">
                    <img src="${item.image}"
                         alt="${item.name}"
                         loading="lazy">
                    <span>${lookItem.group}</span>
                </div>

                <div class="look-item__content">
                    <p class="page-eyebrow">${item.category}</p>
                    <h2>${item.name}</h2>

                    <div class="look-item__price">
                        ${formatPrice(item.price)}
                    </div>

                    <label class="field-label" for="look-size-${index}">
                        Размер для этой вещи
                    </label>

                    <select id="look-size-${index}" class="form-control">
                        <option value="" disabled selected hidden>
                            Выберите размер
                        </option>

                        ${item.sizes.map(function (size) {
                            return `<option value="${size}">${size}</option>`;
                        }).join("")}
                    </select>
                </div>
            </article>
        `;
    }).join("");

    updateLookTotal();
}

function updateLookTotal() {
    const total = currentLook.reduce(function (sum, item) {
        return sum + item.product.price;
    }, 0);

    const totalElement = document.getElementById("look-total");

    if (totalElement) {
        totalElement.textContent = formatPrice(total);
    }
}

function buyCurrentLook() {
    if (currentLook.length !== lookGroups.length) {
        showToast("Сначала соберите образ");
        return;
    }

    const selectedSizes = currentLook.map(function (item, index) {
        return document.getElementById("look-size-" + index).value;
    });

    if (selectedSizes.some(function (size) {
        return !size;
    })) {
        showToast("Выберите размер для каждой вещи");
        return;
    }

    currentLook.forEach(function (item, index) {
        addToCart(item.product.id, selectedSizes[index], false);
    });

    showToast("Все вещи образа добавлены в корзину");
}

document.addEventListener("DOMContentLoaded", function () {
    const lookItems = document.getElementById("look-items");

    if (!lookItems) return;

    fetch("/api/products")
        .then(function (response) {
            if (!response.ok) {
                throw new Error("Ошибка загрузки товаров");
            }

            return response.json();
        })
        .then(function (products) {
            lookProducts = products.map(function (item) {
                const oldItem = catalogData.find(function (product) {
                    return Number(product.id) === Number(item.id);
                });

                return {
                    id: Number(item.id),
                    name: item.name,
                    description: item.description,
                    price: Number(item.price),
                    image: "https://fhkwxghxygiepbrnbdyq.supabase.co/storage/v1/object/public/product-images/" +
                        encodeURIComponent(item.image_path),
                    category: oldItem ? oldItem.category : "",
                    kind: oldItem ? oldItem.kind : "",
                    sizes: oldItem ? oldItem.sizes : []
                };
            });

            generateRandomLook();
        })
        .catch(function (error) {
            console.error("Ошибка загрузки Lookbook:", error);
            lookItems.innerHTML = "<p>Не удалось загрузить товары.</p>";
        });

    const generateButton = document.getElementById("generate-look");
    const buyButton = document.getElementById("buy-look");

    if (generateButton) {
        generateButton.addEventListener("click", generateRandomLook);
    }

    if (buyButton) {
        buyButton.addEventListener("click", buyCurrentLook);
    }
});
