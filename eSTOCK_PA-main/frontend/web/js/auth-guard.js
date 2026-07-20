// ================================================================
// eSTOCK — auth-guard.js
// Inclua este script ANTES de js/app.js no index.html:
// <script src="js/auth-guard.js"></script>
// <script src="js/app.js"></script>
// ================================================================

(function () {
    const raw =
        window.localStorage.getItem("estock_session") ||
        window.sessionStorage.getItem("estock_session");

    if (!raw) {
        window.location.href = "login.html";
        return;
    }

    let session;
    try {
        session = JSON.parse(raw);
    } catch (e) {
        window.location.href = "login.html";
        return;
    }

    // Disponível globalmente para o app.js usar (ex.: Authorization: Bearer ...)
    window.ESTOCK_SESSION = session;

    window.estockLogout = function () {
        window.localStorage.removeItem("estock_session");
        window.sessionStorage.removeItem("estock_session");
        window.location.href = "login.html";
    };

    function iniciais(nome) {
        return nome
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map(p => p[0].toUpperCase())
            .join("");
    }

    document.addEventListener("DOMContentLoaded", () => {
        const nome = session.usuario?.nome || "Usuária";
        const email = session.usuario?.email || "";
        const sigla = iniciais(nome);

        const avatarBtn = document.getElementById("avatarBtn");
        const dropdown = document.getElementById("userDropdown");
        const dropdownAvatar = document.getElementById("dropdownAvatar");
        const dropdownNome = document.getElementById("dropdownNome");
        const dropdownEmail = document.getElementById("dropdownEmail");
        const btnSair = document.getElementById("btnSair");

        if (!avatarBtn || !dropdown) return;

        avatarBtn.textContent = sigla;
        if (dropdownAvatar) dropdownAvatar.textContent = sigla;
        if (dropdownNome) dropdownNome.textContent = nome;
        if (dropdownEmail) dropdownEmail.textContent = email;

        avatarBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            dropdown.hidden = !dropdown.hidden;
        });

        document.addEventListener("click", (e) => {
            if (!dropdown.hidden && !dropdown.contains(e.target) && e.target !== avatarBtn) {
                dropdown.hidden = true;
            }
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") dropdown.hidden = true;
        });

        if (btnSair) {
            btnSair.addEventListener("click", () => {
                window.estockLogout();
            });
        }
    });
})();