
const API_URL = window.FLIPPLAY_API_URL;

const mediaForm = document.querySelector("#mediaForm");
const mediaGrid = document.querySelector("#mediaGrid");
const loadingMessage = document.querySelector("#loadingMessage");
const emptyMessage = document.querySelector("#emptyMessage");

const pageMessage = document.querySelector("#pageMessage");
const creatorName = document.querySelector("#creatorName");

const formTitle = document.querySelector("#formTitle");
const submitButton = document.querySelector("#submitButton");
const cancelEditButton = document.querySelector("#cancelEditButton");
const logoutButton = document.querySelector("#logoutButton");
const refreshButton = document.querySelector("#refreshButton");
const logoutNotification = document.querySelector("#logoutNotification");

let mediaList = [];
let editingId = null;

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function showMessage(message, isError = false) {
    pageMessage.textContent = message;
    pageMessage.className = `page-message ${isError ? "is-error" : "is-success"}`;
}

function getHeaders() {
    return {
        "Accept": "application/json",
        "Authorization": `Bearer ${localStorage.getItem("token") || ""}`
    };
}

function redirectToLogin(reason) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = `./index.html?auth=login&reason=${reason}`;
}

function requireActiveSession() {
    if (localStorage.getItem("token")) {
        return true;
    }

    const reason = localStorage.getItem("user")
        ? "session-expired"
        : "login-required";

    redirectToLogin(reason);
    return false;
}

async function checkCreator() {
    if (!requireActiveSession()) return false;

    try {
        const response = await fetch(`${API_URL}/auth/me`, {
            headers: getHeaders()
        });

        if (response.status === 401) {
            redirectToLogin("session-expired");
            return false;
        }

        if (!response.ok) {
            throw new Error(`Gagal memverifikasi akun (HTTP ${response.status}).`);
        }

        const result = await response.json();
        const user = result.user || result.data || result;

        if (user.role !== "creator") {
            alert("Halaman ini hanya dapat diakses oleh Creator.");
            window.location.href = "./index.html";
            return false;
        }

        creatorName.textContent = `Halo, ${user.name}`;

        return true;

    } catch (error) {
        showMessage(`Tidak dapat memverifikasi sesi: ${error.message}`, true);
        return false;
    }
}

async function loadMedia() {
    if (!requireActiveSession()) return;

    loadingMessage.classList.remove("hidden");
    emptyMessage.classList.add("hidden");
    mediaGrid.innerHTML = "";

    try {
        const response = await fetch(`${API_URL}/creator/media`, {
            headers: getHeaders()
        });

        if (response.status === 401) {
            redirectToLogin("session-expired");
            return;
        }

        if (!response.ok) {
            throw new Error("Gagal mengambil daftar media.");
        }

        const result = await response.json();

        mediaList = result.data || [];

        renderMedia();

    } catch (error) {
        showMessage(error.message, true);

    } finally {
        loadingMessage.classList.add("hidden");
    }
}

function renderMedia() {
    if (mediaList.length === 0) {
        emptyMessage.classList.remove("hidden");
        mediaGrid.innerHTML = "";
        return;
    }

    emptyMessage.classList.add("hidden");

    mediaGrid.innerHTML = mediaList.map(media => {
        const title = escapeHTML(media.title);
        const jenis = escapeHTML(media.jenis);
        const genre = escapeHTML(media.genre);
        const tahun = escapeHTML(media.tahun);
        const description = escapeHTML(media.description);

        const image = media.image_url
            ? `<img
                src="${escapeHTML(media.image_url)}"
                alt="${title}"
                class="media-image"
                loading="lazy">`
            : `<div class="media-image media-image-placeholder">
                Tidak ada gambar
               </div>`;

        return `
            <article class="media-card">

                ${image}

                <div class="media-card-content">

                    <span class="media-type">
                        ${jenis}
                    </span>

                    <h3 class="media-title">
                        ${title}
                    </h3>

                    <p class="media-meta">
                        ${tahun} · ${genre}
                    </p>

                    <p class="media-description">
                        ${description}
                    </p>

                    <div class="media-actions">

                        <button
                            type="button"
                            data-action="edit"
                            data-id="${media.id}"
                            class="media-action-button media-edit-button">
                            Edit
                        </button>

                        <button
                            type="button"
                            data-action="delete"
                            data-id="${media.id}"
                            class="media-action-button media-delete-button">
                            Hapus
                        </button>

                    </div>

                </div>

            </article>
        `;
    }).join("");
}

function clearValidationError(field) {
    const errorElement = Array.from(
        mediaForm.querySelectorAll("[data-validation-for]")
    ).find((element) => element.dataset.validationFor === field);
    const control = mediaForm.elements.namedItem(field);

    if (errorElement) {
        errorElement.textContent = "";
        errorElement.classList.add("hidden");
    }

    if (control) {
        control.removeAttribute("aria-invalid");
    }
}

function clearValidationErrors() {
    mediaForm.querySelectorAll("[data-validation-for]").forEach((element) => {
        clearValidationError(element.dataset.validationFor);
    });
}

function showValidationErrors(errors) {
    Object.entries(errors).forEach(([field, messages]) => {
        const errorElement = Array.from(
            mediaForm.querySelectorAll("[data-validation-for]")
        ).find((element) => element.dataset.validationFor === field);
        const control = mediaForm.elements.namedItem(field);

        if (!errorElement || !control) return;

        errorElement.textContent = Array.isArray(messages)
            ? messages.join(" ")
            : String(messages);
        errorElement.classList.remove("hidden");
        control.setAttribute("aria-invalid", "true");
    });
}

mediaForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (!requireActiveSession()) return;

    clearValidationErrors();

    const formData = new FormData(mediaForm);

    const isEditing = editingId !== null;
    const url = isEditing
        ? `${API_URL}/creator/media/${editingId}`
        : `${API_URL}/creator/media`;

    if (isEditing) {
        formData.append("_method", "PUT");
    }

    submitButton.disabled = true;
    submitButton.textContent = "Menyimpan...";

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: getHeaders(),
            body: formData
        });

        if (response.status === 401) {
            redirectToLogin("session-expired");
            return;
        }

        const result = await response.json();

        if (!response.ok) {
            if (result.errors) {
                showValidationErrors(result.errors);
                throw new Error("Periksa kembali field yang ditandai.");
            }
            throw new Error(result.message || "Gagal menyimpan media.");
        }

        showMessage(
            isEditing
                ? "Media berhasil diperbarui."
                : "Media berhasil ditambahkan."
        );

        resetForm();
        await loadMedia();

    } catch (error) {
        showMessage(error.message, true);

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = editingId
            ? "Simpan Perubahan"
            : "Tambahkan Media";
    }
});

function editMedia(id) {
    const media = mediaList.find(item => String(item.id) === String(id));

    if (!media) {
        showMessage("Data media tidak ditemukan.", true);
        return;
    }

    editingId = media.id;
    clearValidationErrors();

    document.querySelector("#title").value = media.title;
    document.querySelector("#jenis").value = media.jenis;
    document.querySelector("#genre").value = media.genre;
    document.querySelector("#tahun").value = media.tahun;
    document.querySelector("#description").value = media.description;

    document.querySelector("#image").value = "";

    formTitle.textContent = "Edit Media";
    submitButton.textContent = "Simpan Perubahan";

    cancelEditButton.classList.remove("hidden");

    document.querySelector("#imageNote").textContent =
        "Kosongkan jika tidak ingin mengganti gambar.";

    mediaForm.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

async function deleteMedia(id) {
    if (!requireActiveSession()) return;

    const confirmed = confirm(
        "Apakah kamu yakin ingin menghapus media ini?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(
            `${API_URL}/creator/media/${id}`,
            {
                method: "DELETE",
                headers: getHeaders()
            }
        );

        if (response.status === 401) {
            redirectToLogin("session-expired");
            return;
        }

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Gagal menghapus media.");
        }

        showMessage("Media berhasil dihapus.");

        await loadMedia();

    } catch (error) {
        showMessage(error.message, true);
    }
}

function resetForm() {
    mediaForm.reset();
    clearValidationErrors();

    editingId = null;

    formTitle.textContent = "Tambahkan Media Baru";
    submitButton.textContent = "Tambahkan Media";

    cancelEditButton.classList.add("hidden");

    document.querySelector("#imageNote").textContent =
        "Format JPG, PNG, atau WEBP. Maksimal 2 MB.";
}

mediaForm.addEventListener("input", (event) => {
    if (event.target.name) clearValidationError(event.target.name);
});

mediaForm.addEventListener("change", (event) => {
    if (event.target.name) clearValidationError(event.target.name);
});

mediaGrid.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "edit") {
        editMedia(id);
    }

    if (action === "delete") {
        deleteMedia(id);
    }
});

cancelEditButton.addEventListener("click", resetForm);

refreshButton.addEventListener("click", loadMedia);

logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;

    try {
        await fetch(`${API_URL}/auth/logout`, {
            method: "POST",
            headers: getHeaders()
        });
    } catch (error) {
        console.error("Logout gagal:", error);
    } finally {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        logoutNotification.classList.remove("hidden");
        window.setTimeout(() => {
            window.location.href = "./index.html";
        }, 1500);
    }
});

async function initialize() {
    const isCreator = await checkCreator();

    if (isCreator) {
        await loadMedia();
    }
}

initialize();
