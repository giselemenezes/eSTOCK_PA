// Configuração da API
const API_URL = 'http://localhost:8000/api';

// Estado da aplicação
let scanner = null;
let isScanning = false;
let currentBarcode = '';
let currentProduct = null;

// Elementos DOM
const video = document.getElementById('video');
const btnStart = document.getElementById('btn-start');
const btnManual = document.getElementById('btn-manual');
const btnCancel = document.getElementById('btn-cancel');
const resultContainer = document.getElementById('result');
const manualForm = document.getElementById('manual-form');

// Inicializar scanner
async function initScanner() {
    try {
        // Verificar suporte a câmera
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            alert('Seu navegador não suporta acesso à câmera. Use a opção de cadastro manual.');
            return;
        }

        const codeReader = new ZXing.BrowserMultiFormatReader();
        
        // Verificar se há câmeras disponíveis
        const cameras = await ZXing.BrowserMultiFormatReader.listVideoInputDevices();
        
        if (cameras.length === 0) {
            alert('Nenhuma câmera encontrada. Use a opção de cadastro manual.');
            return;
        }

        // Usar câmera traseira se disponível
        let selectedCamera = cameras[0].deviceId;
        for (const camera of cameras) {
            if (camera.label && camera.label.toLowerCase().includes('back')) {
                selectedCamera = camera.deviceId;
                break;
            }
        }

        scanner = codeReader;
        btnStart.disabled = false;
        btnStart.textContent = '📷 Iniciar Scanner';
        btnStart.onclick = () => startScanner(codeReader, selectedCamera);
        
    } catch (error) {
        console.error('Erro ao inicializar scanner:', error);
        alert('Erro ao inicializar scanner: ' + error.message);
    }
}

// Iniciar scanner
async function startScanner(codeReader, cameraId) {
    if (isScanning) {
        stopScanner();
        return;
    }

    try {
        await codeReader.decodeFromVideoDevice(cameraId, video, (result, err) => {
            if (result) {
                // Código de barras detectado
                const barcode = result.getText();
                handleBarcode(barcode);
                stopScanner();
            }
            // Ignorar erros contínuos
        });

        isScanning = true;
        btnStart.textContent = '⏹️ Parar Scanner';
        btnStart.classList.add('scanning');
        resultContainer.classList.remove('show');
        currentBarcode = '';
        currentProduct = null;
        
    } catch (error) {
        console.error('Erro ao iniciar scanner:', error);
        alert('Erro ao iniciar scanner: ' + error.message);
        isScanning = false;
        btnStart.textContent = '📷 Iniciar Scanner';
    }
}

// Parar scanner
function stopScanner() {
    if (scanner) {
        scanner.reset();
        isScanning = false;
        btnStart.textContent = '📷 Iniciar Scanner';
        btnStart.classList.remove('scanning');
        video.srcObject = null;
    }
}

// Processar código de barras detectado
async function handleBarcode(barcode) {
    currentBarcode = barcode;
    showLoading('Buscando produto...');
    
    try {
        // Buscar produto pelo código de barras
        const response = await fetch(`${API_URL}/produtos/barcode/${encodeURIComponent(barcode)}`);
        
        if (response.ok) {
            const product = await response.json();
            currentProduct = product;
            showProductInfo(product);
        } else if (response.status === 404) {
            // Produto não encontrado, oferecer para cadastrar
            showNewProductForm(barcode);
        } else {
            throw new Error('Erro ao buscar produto');
        }
    } catch (error) {
        console.error('Erro:', error);
        showError('Erro ao buscar produto. Tente novamente ou cadastre manualmente.');
    }
}

// Exibir informações do produto
function showProductInfo(product) {
    document.getElementById('codigo-barras').textContent = product.codigo_barras;
    document.getElementById('produto-nome').textContent = product.nome;
    document.getElementById('produto-categoria').textContent = product.categoria;
    document.getElementById('produto-preco').textContent = product.preco.toFixed(2);
    document.getElementById('produto-quantidade').textContent = product.quantidade_atual;
    
    const statusEl = document.getElementById('produto-status');
    if (product.quantidade_atual <= product.quantidade_minima) {
        statusEl.textContent = '⚠️ Estoque Baixo!';
        statusEl.className = 'status status-warning';
    } else {
        statusEl.textContent = '✅ Em Estoque';
        statusEl.className = 'status status-success';
    }
    
    resultContainer.classList.add('show');
    manualForm.style.display = 'none';
    
    // Configurar botão de adicionar quantidade
    document.getElementById('btn-add-quantidade').onclick = () => addProductQuantity(product.id);
}

// Exibir formulário para novo produto
function showNewProductForm(barcode) {
    resultContainer.classList.remove('show');
    manualForm.style.display = 'block';
    
    document.getElementById('manual-codigo').value = barcode;
    document.getElementById('manual-nome').value = '';
    document.getElementById('manual-categoria').value = '';
    document.getElementById('manual-preco').value = '';
    document.getElementById('manual-quantidade').value = '1';
    document.getElementById('manual-minimo').value = '5';
    document.getElementById('manual-validade').value = '';
    
    // Configurar botão de salvar
    document.getElementById('btn-manual-salvar').onclick = () => saveNewProduct();
    document.getElementById('btn-manual-cancelar').onclick = () => {
        manualForm.style.display = 'none';
    };
}

// Adicionar quantidade ao produto
async function addProductQuantity(productId) {
    const quantidade = prompt('Digite a quantidade a adicionar:', '1');
    if (quantidade === null) return;
    
    const qtd = parseInt(quantidade);
    if (isNaN(qtd) || qtd <= 0) {
        alert('Quantidade inválida');
        return;
    }
    
    try {
        // Buscar produto atual
        const response = await fetch(`${API_URL}/produtos/${productId}`);
        if (!response.ok) throw new Error('Produto não encontrado');
        
        const product = await response.json();
        const updatedProduct = {
            ...product,
            quantidade_atual: product.quantidade_atual + qtd
        };
        
        // Atualizar produto
        const updateResponse = await fetch(`${API_URL}/produtos/${productId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedProduct)
        });
        
        if (updateResponse.ok) {
            alert(`✅ ${qtd} unidades adicionadas com sucesso!`);
            showProductInfo(updatedProduct);
        } else {
            throw new Error('Erro ao atualizar estoque');
        }
    } catch (error) {
        console.error('Erro:', error);
        alert('Erro ao adicionar quantidade: ' + error.message);
    }
}

// Salvar novo produto
async function saveNewProduct() {
    const produto = {
        nome: document.getElementById('manual-nome').value.trim(),
        categoria: document.getElementById('manual-categoria').value.trim(),
        codigo_barras: document.getElementById('manual-codigo').value.trim(),
        preco: parseFloat(document.getElementById('manual-preco').value),
        quantidade_atual: parseInt(document.getElementById('manual-quantidade').value) || 0,
        quantidade_minima: parseInt(document.getElementById('manual-minimo').value) || 5,
        validade: document.getElementById('manual-validade').value || null
    };
    
    // Validação
    if (!produto.nome || !produto.categoria || !produto.codigo_barras || isNaN(produto.preco)) {
        alert('Preencha todos os campos obrigatórios (*)');
        return;
    }
    
    if (produto.preco <= 0) {
        alert('Preço deve ser maior que zero');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/produtos/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(produto)
        });
        
        if (response.ok) {
            const newProduct = await response.json();
            alert(`✅ Produto "${produto.nome}" cadastrado com sucesso!`);
            manualForm.style.display = 'none';
            showProductInfo(newProduct);
            carregarProdutosNoPainel();
        } else {
            const error = await response.json();
            alert('Erro ao cadastrar produto: ' + (error.detail || 'Erro desconhecido'));
        }
    } catch (error) {
        console.error('Erro:', error);
        alert('Erro ao cadastrar produto: ' + error.message);
    }
}

// Mostrar loading
function showLoading(message) {
    resultContainer.classList.remove('show');
    // Não há elemento específico de loading, usamos o próprio resultado
    resultContainer.innerHTML = `
        <div class="loading">
            <div class="spinner"></div>
            <p>${message}</p>
        </div>
    `;
    resultContainer.classList.add('show');
}

// Mostrar erro
function showError(message) {
    resultContainer.innerHTML = `
        <h3>❌ Erro</h3>
        <p style="color: #721c24;">${message}</p>
        <button class="btn-add" onclick="manualForm.style.display='block'; resultContainer.classList.remove('show');">Cadastrar Manualmente</button>
    `;
    resultContainer.classList.add('show');
}

// Botão de cadastro manual
document.getElementById('btn-manual').addEventListener('click', () => {
    if (isScanning) {
        stopScanner();
    }
    resultContainer.classList.remove('show');
    manualForm.style.display = 'block';
    document.getElementById('manual-codigo').value = '';
    document.getElementById('manual-nome').value = '';
    document.getElementById('manual-categoria').value = '';
    document.getElementById('manual-preco').value = '';
    document.getElementById('manual-quantidade').value = '1';
    document.getElementById('manual-minimo').value = '5';
    document.getElementById('manual-validade').value = '';
    
    // Configurar botão de salvar
    document.getElementById('btn-manual-salvar').onclick = () => saveNewProduct();
    document.getElementById('btn-manual-cancelar').onclick = () => {
        manualForm.style.display = 'none';
    };
});

// Função para carregar produtos no painel web (opcional)
function carregarProdutosNoPainel() {
    // Esta função pode ser chamada para atualizar o painel web
    // Se o painel estiver aberto em outra aba, pode usar localStorage ou BroadcastChannel
    try {
        // Tentar enviar mensagem para outra aba
        const channel = new BroadcastChannel('eSTOCK_channel');
        channel.postMessage({ type: 'atualizar_produtos' });
        channel.close();
    } catch (error) {
        // Ignorar erro (BroadcastChannel não suportado)
    }
}

// Inicializar ao carregar a página
document.addEventListener('DOMContentLoaded', initScanner);

// Limpar scanner ao fechar a página
window.addEventListener('beforeunload', () => {
    if (scanner) {
        scanner.reset();
    }
});

// Tratamento de teclas para entrada manual rápida
document.addEventListener('keydown', (e) => {
    // Ctrl+M para abrir cadastro manual
    if (e.ctrlKey && e.key === 'm') {
        e.preventDefault();
        document.getElementById('btn-manual').click();
    }
    
    // Escape para fechar formulários
    if (e.key === 'Escape') {
        if (manualForm.style.display === 'block') {
            manualForm.style.display = 'none';
        }
        if (resultContainer.classList.contains('show')) {
            resultContainer.classList.remove('show');
        }
        if (isScanning) {
            stopScanner();
        }
    }
});

console.log('📸 eSTOCK Scanner - Pronto para uso!');
console.log('📌 Dica: Use Ctrl+M para cadastro manual rápido');