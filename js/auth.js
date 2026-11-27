
const authForm = document.getElementById("auth-form");

if (authForm) {

    let authMode = "login";

    const loginTab = document.getElementById("login-tab");
    const registerTab = document.getElementById("register-tab");

    const nameWrap = document.getElementById("auth-name-wrap");
    const confirmWrap = document.getElementById("auth-confirm-wrap");

    const nameInput = document.getElementById("auth-name");
    const emailInput = document.getElementById("auth-email");
    const passwordInput = document.getElementById("auth-password");
    const confirmInput = document.getElementById("auth-confirm");

    const message = document.getElementById("auth-message");

    function showAuthMessage(text, type) {

        message.textContent = text;
        message.className = "auth-message " + type;

    }

    function changeAuthMode(mode) {

        authMode = mode;

        message.className = "auth-message hidden";

        loginTab.classList.toggle("is-active", mode === "login");
        registerTab.classList.toggle("is-active", mode === "register");

        nameWrap.classList.toggle("hidden", mode === "login");
        confirmWrap.classList.toggle("hidden", mode === "login");

        nameInput.required = mode === "register";
        confirmInput.required = mode === "register";

        if (mode === "login") {

            document.getElementById("auth-title").textContent =
                "Добро пожаловать";

            document.getElementById("auth-description").textContent =
                "Войди в свой аккаунт, чтобы продолжить покупки.";

            document.getElementById("auth-submit").textContent =
                "Войти в аккаунт";

        } else {

            document.getElementById("auth-title").textContent =
                "Создать аккаунт";

            document.getElementById("auth-description").textContent =
                "Зарегистрируйся и открой для себя возможности Verge.";

            document.getElementById("auth-submit").textContent =
                "Зарегистрироваться";

        }

    }

    function getAccounts() {

        try {

            const accounts = JSON.parse(
                localStorage.getItem("verge_accounts") || "[]"
            );

            return Array.isArray(accounts) ? accounts : [];

        } catch (error) {

            return [];

        }

    }

    function createSalt() {

        const bytes = new Uint8Array(16);

        crypto.getRandomValues(bytes);

        return Array.from(bytes).map(function (byte) {

            return byte.toString(16).padStart(2, "0");

        }).join("");

    }

    async function hashPassword(password, salt) {

        const data = new TextEncoder().encode(
            salt + ":" + password
        );

        const result = await crypto.subtle.digest(
            "SHA-256",
            data
        );

        return Array.from(new Uint8Array(result)).map(function (byte) {

            return byte.toString(16).padStart(2, "0");

        }).join("");

    }

    function enterAccount(account) {

        localStorage.setItem("verge_user", JSON.stringify({

            name: account.name,
            email: account.email

        }));

        window.location.href = "profile.html";

    }

    loginTab.addEventListener("click", function () {
        changeAuthMode("login");
    });

    registerTab.addEventListener("click", function () {
        changeAuthMode("register");
    });

    authForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name = nameInput.value.trim();
        const email = emailInput.value.trim().toLowerCase();

        const password = passwordInput.value;
        const confirm = confirmInput.value;

        if (!crypto.subtle) {

            showAuthMessage(
                "Для авторизации откройте сайт через HTTPS или localhost.",
                "error"
            );

            return;

        }

        const accounts = getAccounts();

        if (authMode === "register") {

            if (name.length < 2) {

                showAuthMessage("Введите имя.", "error");
                return;

            }

            if (password !== confirm) {

                showAuthMessage("Пароли не совпадают.", "error");
                return;

            }

            if (accounts.some(function (account) {
                return account.email === email;
            })) {

                showAuthMessage(
                    "Аккаунт с такой почтой уже существует.",
                    "error"
                );

                return;

            }

            const salt = createSalt();

            const passwordHash = await hashPassword(password, salt);

            const newAccount = {

                name: name,
                email: email,
                salt: salt,
                passwordHash: passwordHash

            };

            accounts.push(newAccount);

            localStorage.setItem(
                "verge_accounts",
                JSON.stringify(accounts)
            );

            enterAccount(newAccount);

        } else {

            const account = accounts.find(function (item) {
                return item.email === email;
            });

            if (!account) {

                showAuthMessage(
                    "Аккаунт не найден. Сначала зарегистрируйтесь.",
                    "error"
                );

                return;

            }

            const passwordHash = await hashPassword(
                password,
                account.salt
            );

            if (passwordHash !== account.passwordHash) {

                showAuthMessage(
                    "Неверный пароль.",
                    "error"
                );

                return;

            }

            enterAccount(account);

        }

    });

}
