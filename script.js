
const API_URL = window.FLIPPLAY_API_URL;

const authModal = document.querySelector("#authModal");
const loginButton = document.querySelector("#loginButton");
const closeModal = document.querySelector("#closeModal");

const loginForm = document.querySelector("#loginForm");
const registerForm = document.querySelector("#registerForm");

const showLogin = document.querySelector("#showLogin");
const showRegister = document.querySelector("#showRegister");

const authTitle = document.querySelector("#authTitle");
const authDescription = document.querySelector("#authDescription");
const authMessage = document.querySelector("#authMessage");
const toastNotification = document.querySelector("#toastNotification");
const toastMessage = document.querySelector("#toastMessage");
const dismissToast = document.querySelector("#dismissToast");

const userInfo = document.querySelector("#userInfo");
const logoutButton = document.querySelector("#logoutButton");
const creatorStudioLink = document.querySelector("#creatorStudioLink");
const latestMediaGrid = document.querySelector("#latestMediaGrid");
const latestMediaStatus = document.querySelector("#latestMediaStatus");
const retryLatestMedia = document.querySelector("#retryLatestMedia");

let toastTimeout;

function getStoredUser() {
    try {
        return JSON.parse(localStorage.getItem("user"));
    } catch {
        return null;
    }
}

function updateNavbar() {
    const user = getStoredUser();

    loginButton.classList.toggle("hidden", Boolean(user));
    userInfo.classList.toggle("hidden", !user);
    logoutButton.classList.toggle("hidden", !user);

    creatorStudioLink.classList.toggle(
        "hidden",
        !user || user.role !== "creator"
    );

    if (user) {
        userInfo.textContent = `Halo, ${user.name}`;
    }
}

function showMessage(message, isError = false) {
    authMessage.textContent = message;
    authMessage.classList.toggle("is-error", isError);
    authMessage.classList.toggle("is-success", !isError);
}

function showNotification(message) {
    window.clearTimeout(toastTimeout);
    toastMessage.textContent = message;
    toastNotification.classList.remove("hidden");
    toastTimeout = window.setTimeout(() => {
        toastNotification.classList.add("hidden");
    }, 4500);
}

function dismissNotification() {
    window.clearTimeout(toastTimeout);
    toastNotification.classList.add("hidden");
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

async function loadLatestMedia() {
    latestMediaStatus.textContent = "Memuat media terbaru...";
    latestMediaStatus.classList.remove("is-error");
    retryLatestMedia.classList.add("hidden");

    try {
        const response = await fetch(`${API_URL}/media`, {
            headers: { "Accept": "application/json" }
        });

        if (!response.ok) {
            throw new Error(`Konten gagal dimuat (HTTP ${response.status}).`);
        }

        const result = await response.json();
        if (!Array.isArray(result.data)) {
            throw new Error("Format data media tidak sesuai.");
        }

        const media = result.data.slice(0, 4);
        latestMediaGrid.innerHTML = media.map((item) => {
            const title = escapeHTML(item.title || "Tanpa judul");
            const jenis = escapeHTML(item.jenis || "Media");
            const genre = escapeHTML(item.genre || "Genre belum diisi");
            const year = escapeHTML(item.tahun || "Tahun tidak diketahui");
            const description = escapeHTML(item.description || "");
            const imageUrl = item.image_url ? escapeHTML(item.image_url) : "";

            const image = imageUrl
                ? `<img src="${imageUrl}" alt="${title}" loading="lazy">`
                : `<div class="home-media-placeholder">Belum ada gambar</div>`;

            return `
                <article class="home-media-card">
                    <div class="home-media-image">${image}</div>
                    <div class="home-media-content">
                        <span class="home-media-type">${jenis}</span>
                        <h3>${title}</h3>
                        <p class="home-media-meta">${year} · ${genre}</p>
                        <p class="home-media-description">${description}</p>
                    </div>
                </article>
            `;
        }).join("");

        latestMediaStatus.textContent = media.length
            ? `Menampilkan ${media.length} media terbaru.`
            : "Belum ada media. Konten baru akan muncul di sini.";
    } catch (error) {
        console.error("Gagal memuat media terbaru:", error);
        latestMediaGrid.innerHTML = "";
        latestMediaStatus.textContent = error.message;
        latestMediaStatus.classList.add("is-error");
        retryLatestMedia.classList.remove("hidden");
    }
}

function openModal(type = "login") {
    authModal.classList.remove("hidden");
    authMessage.textContent = "";
    switchForm(type);
}

function closeAuthModal() {
    authModal.classList.add("hidden");
    loginForm.reset();
    registerForm.reset();
    authMessage.textContent = "";
}

function switchForm(type) {
    const isLogin = type === "login";

    loginForm.classList.toggle("hidden", !isLogin);
    registerForm.classList.toggle("hidden", isLogin);

    authTitle.textContent = isLogin
        ? "Welcome Back!"
        : "Create Account";

    authDescription.textContent = isLogin
        ? "Login untuk melanjutkan ke FlipPlay."
        : "Daftar akun baru untuk bergabung dengan FlipPlay.";

    showLogin.classList.toggle("bg-blue-700", isLogin);
    showLogin.classList.toggle("text-white", isLogin);
    showLogin.classList.toggle("bg-blue-100", !isLogin);
    showLogin.classList.toggle("text-blue-700", !isLogin);

    showRegister.classList.toggle("bg-blue-700", !isLogin);
    showRegister.classList.toggle("text-white", !isLogin);
    showRegister.classList.toggle("bg-blue-100", isLogin);
    showRegister.classList.toggle("text-blue-700", isLogin);

    authMessage.textContent = "";
}

loginButton.addEventListener("click", () => openModal("login"));

closeModal.addEventListener("click", closeAuthModal);
dismissToast.addEventListener("click", dismissNotification);

showLogin.addEventListener("click", () => switchForm("login"));
showRegister.addEventListener("click", () => switchForm("register"));

authModal.addEventListener("click", (event) => {
    if (event.target === authModal) {
        closeAuthModal();
    }
});

registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const submitButton = registerForm.querySelector('button[type="submit"]');

    const data = {
        name: document.querySelector("#registerName").value.trim(),
        email: document.querySelector("#registerEmail").value.trim(),
        password: document.querySelector("#registerPassword").value,
        password_confirmation: document.querySelector("#registerPasswordConfirmation").value
    };

    submitButton.disabled = true;
    submitButton.textContent = "Mendaftarkan...";

    try {
        showMessage("Sedang membuat akun...");

        const response = await fetch(`${API_URL}/auth/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Registrasi gagal. Periksa kembali data.");
        }

        registerForm.reset();
        switchForm("login");
        showMessage("Registrasi berhasil. Silakan login.");

    } catch (error) {
        showMessage(error.message, true);
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Create Account";
    }
});

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const submitButton = loginForm.querySelector('button[type="submit"]');

    const data = {
        email: document.querySelector("#loginEmail").value.trim(),
        password: document.querySelector("#loginPassword").value
    };

    submitButton.disabled = true;
    submitButton.textContent = "Memproses...";

    try {
        showMessage("Sedang login...");

        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Email atau password salah.");
        }

        if (!result.token) {
            throw new Error("Token login tidak ditemukan dari server.");
        }

        const token = result.token;

        const userResponse = await fetch(`${API_URL}/auth/me`, {
            method: "GET",
            headers: {
                "Accept": "application/json",
                "Authorization": `Bearer ${token}`
            }
        });

        const userResult = await userResponse.json();

        if (!userResponse.ok) {
            throw new Error(userResult.message || "Gagal mengambil data pengguna.");
        }

        const user = userResult.user || userResult.data || userResult;

        if (!user || !user.id || !user.name || !user.role) {
            throw new Error("Informasi pengguna dari server tidak lengkap.");
        }

        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));

        updateNavbar();
        closeAuthModal();
        window.history.replaceState(
            null,
            "",
            window.location.pathname + window.location.hash
        );

        showNotification(`Selamat datang, ${user.name}!`);

    } catch (error) {
        showMessage(error.message, true);
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Login";
    }
});

logoutButton.addEventListener("click", async () => {
    const token = localStorage.getItem("token");

    logoutButton.disabled = true;

    try {
        if (token) {
            await fetch(`${API_URL}/auth/logout`, {
                method: "POST",
                headers: {
                    "Accept": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            });
        }
    } catch (error) {
        console.error("Logout request gagal:", error);
    } finally {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        updateNavbar();

        logoutButton.disabled = false;
        showNotification("Kamu berhasil logout.");
    }
});

retryLatestMedia.addEventListener("click", loadLatestMedia);

updateNavbar();
loadLatestMedia();

const authParams = new URLSearchParams(window.location.search);
const requestedAuthMode = authParams.get("auth");
if (requestedAuthMode === "login" || requestedAuthMode === "register") {
    openModal(requestedAuthMode);

    if (authParams.get("reason") === "session-expired") {
        showMessage("Sesi login berakhir. Silakan login kembali.", true);
    } else if (authParams.get("reason") === "login-required") {
        showMessage("Silakan login untuk melanjutkan.", true);
    }
}
