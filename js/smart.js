
const sizeTables = {

    upper: [
        { max: 84, size: "XS" },
        { max: 92, size: "S" },
        { max: 100, size: "M" },
        { max: 108, size: "L" },
        { max: 116, size: "XL" },
        { max: 124, size: "XXL" },
        { max: Infinity, size: "3XL" }
    ],

    bottom: [
        { max: 68, size: "XS" },
        { max: 76, size: "S" },
        { max: 84, size: "M" },
        { max: 92, size: "L" },
        { max: 100, size: "XL" },
        { max: 108, size: "XXL" },
        { max: Infinity, size: "3XL" }
    ],

    shoes: [
        { max: 25.0, size: "39" },
        { max: 25.6, size: "40" },
        { max: 26.3, size: "41" },
        { max: 27.0, size: "42" },
        { max: 27.7, size: "43" },
        { max: 28.4, size: "44" },
        { max: 29.1, size: "45" },
        { max: Infinity, size: "46" }
    ]

};

const smartForm = document.getElementById("smart-form");

function updateMeasurementField() {

    const category =
        document.getElementById("smart-category").value;

    const label =
        document.getElementById("measurement-label");

    const input =
        document.getElementById("smart-measurement");

    const hint =
        document.getElementById("measurement-hint");

    if (category === "upper") {

        label.textContent = "Обхват груди (см)";
        input.placeholder = "Например, 96";
        input.min = "50";
        input.max = "160";

        hint.textContent =
            "Измерьте обхват груди сантиметровой лентой.";

    } else if (category === "bottom") {

        label.textContent = "Обхват талии (см)";
        input.placeholder = "Например, 80";
        input.min = "40";
        input.max = "150";

        hint.textContent =
            "Измерьте обхват талии без сильного натяжения ленты.";

    } else {

        label.textContent = "Длина стопы (см)";
        input.placeholder = "Например, 26";
        input.min = "20";
        input.max = "35";

        hint.textContent =
            "Измерьте стопу от пятки до кончика самого длинного пальца.";

    }
}

function findRecommendedSize(category, value) {

    const table = sizeTables[category];

    for (let i = 0; i < table.length; i++) {

        if (value <= table[i].max) {
            return table[i].size;
        }

    }

    return table[table.length - 1].size;
}

function getNextClothingSize(size) {

    const sizes = [
        "XS", "S", "M", "L", "XL", "XXL", "3XL"
    ];

    const index = sizes.indexOf(size);

    if (index < 0 || index === sizes.length - 1) {
        return size;
    }

    return sizes[index + 1];
}

if (smartForm) {

    document.getElementById("smart-category").addEventListener(
        "change",
        updateMeasurementField
    );

    updateMeasurementField();

    smartForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const category =
            document.getElementById("smart-category").value;

        const measurement =
            Number(document.getElementById("smart-measurement").value);

        const height =
            document.getElementById("smart-height").value;

        const fit =
            document.getElementById("smart-fit").value;

        const input =
            document.getElementById("smart-measurement");

        if (!input.checkValidity() ||
            !Number.isFinite(measurement) ||
            measurement <= 0) {

            input.reportValidity();
            return;
        }

        let size = findRecommendedSize(category, measurement);

        if (fit === "loose" && category !== "shoes") {
            size = getNextClothingSize(size);
        }

        const result =
            document.getElementById("smart-result");

        const heightText = height
            ? `<p class="result-panel__note">
                Рост ${height} см можно дополнительно учитывать
                при выборе длины рукава или брюк.
               </p>`
            : "";

        result.innerHTML = `

            <p class="page-eyebrow">
                ВАШ РЕЗУЛЬТАТ
            </p>

            <div class="result-panel__size">
                ${size}
            </div>

            <h2>
                Предварительно рекомендуемый размер
            </h2>

            <p>
                Рекомендация рассчитана по выбранной мерке
                и желаемой посадке.
            </p>

            ${heightText}

            <p class="result-panel__note">
                Это ориентировочная подсказка.
                Размеры могут отличаться у разных моделей и брендов.
                Перед покупкой проверьте таблицу конкретного товара.
            </p>

        `;

        result.classList.remove("hidden");

        result.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });

    });

}
