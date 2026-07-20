// ================================================================
// eSTOCK — login.js
// ================================================================

const API_BASE = "http://localhost:8000"; // ajuste para a URL da sua API em produção

const roleSwitch = document.getElementById("roleSwitch");
const roleOptions = roleSwitch.querySelectorAll(".role-option");
const altAdmin = document.getElementById("altAdmin");
const altOperador = document.getElementById("altOperador");

let selectedRole = "administrador";

roleSwitch.dataset.active = selectedRole;

roleOptions.forEach(btn => {
    btn.addEventListener("click", () => {
        selectedRole = btn.dataset.role;

        roleOptions.forEach(b => {
            b.classList.toggle("active", b === btn);
            b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });

        roleSwitch.dataset.active = selectedRole;

        altAdmin.hidden = selectedRole !== "administrador";
        altOperador.hidden = selectedRole !== "operador";

        hideError();
    });
});

// ---------------- Mostrar/ocultar senha ----------------

const senhaInput = document.getElementById("loginSenha");
const toggleSenha = document.getElementById("toggleSenha");

toggleSenha.addEventListener("click", () => {
    const showing = senhaInput.type === "text";
    senhaInput.type = showing ? "password" : "text";
    toggleSenha.innerHTML = showing
        ? '<i class="fa-solid fa-eye"></i>'
        : '<i class="fa-solid fa-eye-slash"></i>';
});

// ---------------- Envio do formulário ----------------

const form = document.getElementById("loginForm");
const errorBox = document.getElementById("loginError");
const submitBtn = form.querySelector(".login-submit");
const btnLabel = submitBtn.querySelector(".btn-label");
const btnSpinner = submitBtn.querySelector(".btn-spinner");

function showError(msg){
    errorBox.textContent = msg;
    errorBox.hidden = false;
}

function hideError(){
    errorBox.hidden = true;
}

function setLoading(isLoading){
    submitBtn.disabled = isLoading;
    btnSpinner.hidden = !isLoading;
    btnLabel.textContent = isLoading ? "Entrando..." : "Entrar";
}

const ROTULOS_PERFIL = {
    administrador: "Administrador",
    operador: "Funcionário"
};

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    hideError();

    const email = document.getElementById("loginEmail").value.trim();
    const senha = senhaInput.value;
    const lembrar = document.getElementById("lembrar").checked;

    setLoading(true);

    try {
        const params = new URLSearchParams({ email, senha });

        const response = await fetch(`${API_BASE}/api/login?${params.toString()}`, {
            method: "POST"
        });

        if (!response.ok) {
            if (response.status === 401) {
                throw new Error("E-mail ou senha inválidos.");
            }
            throw new Error("Não foi possível entrar. Tente novamente.");
        }

        const data = await response.json();
        const tipoUsuario = data.usuario?.tipo_usuario;

        // Garante que a pessoa está entrando pela aba de perfil correta
        if (tipoUsuario !== selectedRole) {
            throw new Error(
                `Esta conta é de ${ROTULOS_PERFIL[tipoUsuario] || "outro perfil"}. ` +
                `Selecione "${ROTULOS_PERFIL[tipoUsuario] || "o perfil correto"}" para entrar.`
            );
        }

        const sessionData = {
            token: data.access_token,
            usuario: data.usuario
        };

        const storage = lembrar ? window.localStorage : window.sessionStorage;
        storage.setItem("estock_session", JSON.stringify(sessionData));

        window.location.href = "index.html";

    } catch (err) {
        showError(err.message || "Erro ao entrar. Tente novamente.");
    } finally {
        setLoading(false);
    }
});
