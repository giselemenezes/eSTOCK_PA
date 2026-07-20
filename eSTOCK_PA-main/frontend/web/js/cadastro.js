// ================================================================
// eSTOCK — cadastro.js
// ================================================================

const API_BASE = "http://localhost:8000"; // ajuste para a URL da sua API em produção

const senhaInput = document.getElementById("cadastroSenha");
const toggleSenha = document.getElementById("toggleSenhaCadastro");

toggleSenha.addEventListener("click", () => {
    const showing = senhaInput.type === "text";
    senhaInput.type = showing ? "password" : "text";
    toggleSenha.innerHTML = showing
        ? '<i class="fa-solid fa-eye"></i>'
        : '<i class="fa-solid fa-eye-slash"></i>';
});

const form = document.getElementById("cadastroForm");
const errorBox = document.getElementById("cadastroError");
const sucessoBox = document.getElementById("cadastroSucesso");
const submitBtn = form.querySelector(".login-submit");
const btnLabel = submitBtn.querySelector(".btn-label");
const btnSpinner = submitBtn.querySelector(".btn-spinner");

function showError(msg){
    sucessoBox.hidden = true;
    errorBox.textContent = msg;
    errorBox.hidden = false;
}

function hideMessages(){
    errorBox.hidden = true;
    sucessoBox.hidden = true;
}

function setLoading(isLoading){
    submitBtn.disabled = isLoading;
    btnSpinner.hidden = !isLoading;
    btnLabel.textContent = isLoading ? "Criando conta..." : "Criar conta";
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    hideMessages();

    const nome = document.getElementById("cadastroNome").value.trim();
    const email = document.getElementById("cadastroEmail").value.trim();
    const senha = senhaInput.value;
    const confirmacao = document.getElementById("cadastroSenhaConfirma").value;

    if(senha !== confirmacao){
        showError("As senhas não coincidem.");
        return;
    }

    if(senha.length < 6){
        showError("A senha precisa ter pelo menos 6 caracteres.");
        return;
    }

    setLoading(true);

    try {
        const response = await fetch(`${API_BASE}/api/usuarios/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                nome,
                email,
                senha,
                tipo_usuario: "administrador"
            })
        });

        if (!response.ok) {
            if (response.status === 400) {
                throw new Error("Este e-mail já está cadastrado.");
            }
            throw new Error("Não foi possível criar a conta. Tente novamente.");
        }

        sucessoBox.textContent = "Conta criada! Redirecionando para o login...";
        sucessoBox.hidden = false;
        form.reset();

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1800);

    } catch (err) {
        showError(err.message || "Erro ao criar conta. Tente novamente.");
    } finally {
        setLoading(false);
    }
});