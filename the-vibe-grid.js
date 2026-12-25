
const API_URL = window.FLIPPLAY_API_URL;

const animeGrid = document.querySelector("#animeGrid");
const searchInput = document.querySelector("#searchInput");
const clearSearch = document.querySelector("#clearSearch");
const auraFilters = document.querySelector("#auraFilters");
const resultCount = document.querySelector("#resultCount");
const loading = document.querySelector("#loading");
const errorMessage = document.querySelector("#errorMessage");
const emptyMessage = document.querySelector("#emptyMessage");
const retryButton = document.querySelector("#retryButton");
const collectionFilter = document.querySelector("#collectionFilter");
const collectionStatus = document.querySelector("#collectionStatus");
const vibeLoginLink = document.querySelector("#vibeLoginLink");
const vibeRegisterLink = document.querySelector("#vibeRegisterLink");
const vibeUserInfo = document.querySelector("#vibeUserInfo");
const vibeCreatorLink = document.querySelector("#vibeCreatorLink");
const vibeLogoutButton = document.querySelector("#vibeLogoutButton");

let mediaList = [];
let activeAura = "all";
let savedMediaIds = new Set();
let showSavedOnly = false;

function getToken() {
    return localStorage.getItem("token");
}

function updateAuthControls() {
    let user = null;
    try {
        user = JSON.parse(localStorage.getItem("user"));
    } catch (error) {
        console.error("Data pengguna tersimpan tidak valid:", error);
    }

    const isLoggedIn = Boolean(getToken() && user);
    vibeLoginLink.classList.toggle("hidden", isLoggedIn);
    vibeRegisterLink.classList.toggle("hidden", isLoggedIn);
    vibeUserInfo.classList.toggle("hidden", !isLoggedIn);
    vibeLogoutButton.classList.toggle("hidden", !isLoggedIn);
    vibeCreatorLink.classList.toggle(
        "hidden",
        !isLoggedIn || user.role !== "creator"
    );
    collectionFilter.classList.toggle("hidden", !isLoggedIn);

    if (isLoggedIn) {
        vibeUserInfo.textContent = `Halo, ${user.name}`;
        collectionStatus.textContent = "Simpan media favoritmu untuk melihatnya kembali di sini.";
    }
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

async function fetchMedia() {
    loading.classList.remove("hidden");
    errorMessage.classList.add("hidden");
    emptyMessage.classList.add("hidden");
    animeGrid.innerHTML = "";
    resultCount.textContent = "Memuat media...";

    try {
        const response = await fetch(`${API_URL}/media`, {
            method: "GET",
            headers: {
                "Accept": "application/json"
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const result = await response.json();

        if (!Array.isArray(result.data)) {
            throw new Error("Format data media tidak sesuai.");
        }

        mediaList = result.data;
        await fetchCollection();
        renderMedia();

    } catch (error) {
        console.error("Gagal mengambil media:", error);
        resultCount.textContent = "Data gagal dimuat";
        errorMessage.classList.remove("hidden");

    } finally {
        loading.classList.add("hidden");
    }
}

async function fetchCollection() {
    const token = getToken();
    savedMediaIds = new Set();

    if (!token) {
        collectionFilter.classList.add("hidden");
        collectionStatus.textContent = "Login untuk menyimpan media ke koleksi pribadi.";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/collection`, {
            headers: {
                "Accept": "application/json",
                "Authorization": `Bearer ${token}`
            }
        });

        if (response.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            updateAuthControls();
            collectionStatus.textContent = "Sesi login berakhir. Silakan login kembali.";
            return;
        }

        if (!response.ok) {
            throw new Error("Koleksi belum dapat dimuat.");
        }

        const result = await response.json();
        if (!Array.isArray(result.data)) {
            throw new Error("Format data koleksi tidak sesuai.");
        }

        savedMediaIds = new Set(result.data.map((media) => String(media.id)));
        collectionStatus.textContent = `${savedMediaIds.size} media tersimpan di koleksimu.`;
    } catch (error) {
        console.error("Gagal mengambil koleksi:", error);
        collectionStatus.textContent = error.message;
    }
}

function matchesAura(media) {
    const genre = String(media.genre ?? "").toLowerCase();

    if (activeAura === "energy") {
        return genre.includes("action") ||
               genre.includes("adventure") ||
               genre.includes("aksi") ||
               genre.includes("petualangan");
    }

    if (activeAura === "melancholy") {
        return genre.includes("drama") ||
               genre.includes("romance") ||
               genre.includes("romantis");
    }

    if (activeAura === "binge") {
        const jenis = String(media.jenis ?? "").toLowerCase();

        return jenis.includes("anime") ||
               jenis.includes("series") ||
               jenis.includes("serial");
    }

    return true;
}

function getFilteredMedia() {
    const keyword = searchInput.value.trim().toLowerCase();

    return mediaList.filter((media) => {
        const searchableText = [
            media.title,
            media.jenis,
            media.genre,
            media.description
        ].join(" ").toLowerCase();

        return searchableText.includes(keyword) &&
            matchesAura(media) &&
            (!showSavedOnly || savedMediaIds.has(String(media.id)));
    });
}

function renderMedia() {
    const filteredMedia = getFilteredMedia();

    resultCount.textContent =
        `${filteredMedia.length} media ditemukan`;

    emptyMessage.classList.toggle(
        "hidden",
        filteredMedia.length !== 0
    );

    animeGrid.innerHTML = filteredMedia.map((media) => {
        const title = escapeHTML(media.title || "Untitled");
        const jenis = escapeHTML(media.jenis || "Media");
        const genre = escapeHTML(media.genre || "Unknown");
        const year = escapeHTML(media.tahun || "Unknown");
        const description = escapeHTML(media.description || "");

        const image = media.image_url
            ? escapeHTML(media.image_url)
            : "";

        const imageElement = image
            ? `<img class="poster" src="${image}" alt="Poster ${title}" loading="lazy">`
            : `<div class="poster flex items-center justify-center text-slate-400">No Image</div>`;

        return `
            <article class="anime-card">
                <div class="poster-wrap">
                    ${imageElement}
                    <span class="score">${jenis}</span>
                </div>

                <div class="card-content">
                    <h3>${title}</h3>

                    <div class="card-meta">
                        <span>${year}</span>
                        <span>${genre}</span>
                    </div>

                    <div class="genre-list">
                        <span class="genre-tag">${jenis}</span>
                        <span class="genre-tag">${genre}</span>
                    </div>

                    <p class="text-sm text-slate-600 mt-4 leading-6">
                        ${description}
                    </p>
                    <button
                        type="button"
                        class="collection-save-button ${savedMediaIds.has(String(media.id)) ? "is-saved" : ""}"
                        data-collection-action
                        data-media-id="${escapeHTML(media.id)}"
                        ${getToken() ? "" : "disabled"}
                        aria-pressed="${savedMediaIds.has(String(media.id))}">
                        ${getToken()
                            ? (savedMediaIds.has(String(media.id)) ? "Tersimpan ✓" : "＋ Simpan ke Koleksi")
                            : "Login untuk menyimpan"}
                    </button>
                </div>
            </article>
        `;
    }).join("");
}

async function toggleCollection(mediaId, button) {
    const token = getToken();
    if (!token) return;

    const isSaved = savedMediaIds.has(String(mediaId));
    button.disabled = true;

    try {
        const response = await fetch(
            isSaved ? `${API_URL}/collection/${encodeURIComponent(mediaId)}` : `${API_URL}/collection`,
            {
                method: isSaved ? "DELETE" : "POST",
                headers: {
                    "Accept": "application/json",
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                ...(isSaved ? {} : { body: JSON.stringify({ media_id: mediaId }) })
            }
        );

        const result = await response.json();
        if (!response.ok) {
            if (response.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                savedMediaIds = new Set();
                showSavedOnly = false;
                updateAuthControls();
                collectionStatus.textContent = "Sesi login berakhir. Silakan login kembali.";
                renderMedia();
                return;
            }
            throw new Error(result.message || "Koleksi gagal diperbarui.");
        }

        if (isSaved) {
            savedMediaIds.delete(String(mediaId));
        } else {
            savedMediaIds.add(String(mediaId));
        }

        collectionStatus.textContent = `${savedMediaIds.size} media tersimpan di koleksimu.`;
        renderMedia();
    } catch (error) {
        console.error("Gagal memperbarui koleksi:", error);
        collectionStatus.textContent = error.message;
        button.disabled = false;
    }
}

searchInput.addEventListener("input", renderMedia);

auraFilters.addEventListener("click", (event) => {
    const button = event.target.closest("[data-aura]");

    if (!button) return;

    activeAura = button.dataset.aura;

    document.querySelectorAll(".aura-btn").forEach((btn) => {
        const isActive = btn === button;

        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
    });

    renderMedia();
});

clearSearch.addEventListener("click", () => {
    searchInput.value = "";
    renderMedia();
    searchInput.focus();
});

retryButton.addEventListener("click", fetchMedia);

collectionFilter.addEventListener("click", () => {
    showSavedOnly = !showSavedOnly;
    collectionFilter.classList.toggle("active", showSavedOnly);
    collectionFilter.setAttribute("aria-pressed", String(showSavedOnly));
    renderMedia();
});

animeGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-collection-action]");
    if (!button) return;
    toggleCollection(button.dataset.mediaId, button);
});

vibeLogoutButton.addEventListener("click", async () => {
    const token = getToken();
    vibeLogoutButton.disabled = true;

    try {
        if (token) {
            const response = await fetch(`${API_URL}/auth/logout`, {
                method: "POST",
                headers: {
                    "Accept": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            });
            if (!response.ok && response.status !== 401) {
                throw new Error("Logout dari server gagal.");
            }
        }
    } catch (error) {
        console.error("Logout request gagal:", error);
    } finally {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        savedMediaIds = new Set();
        showSavedOnly = false;
        updateAuthControls();
        renderMedia();
        vibeLogoutButton.disabled = false;
    }
});

updateAuthControls();
fetchMedia();
