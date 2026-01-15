/**
 * Lógica do Cadastro com Fetch API e Web Storage
 */

const form = document.getElementById('cadastroForm');
const camposIds = ['nome', 'cep', 'logradouro', 'bairro', 'cidade', 'estado'];

/**
 * Função para buscar o endereço usando a Fetch API
 * @param {string} cepCru - O valor digitado pelo usuário
 */
async function buscarEndereco(cepCru) {
    // Remove caracteres não numéricos (como hífens e pontos)
    const cep = cepCru.replace(/\D/g, '');

    // Verifica se o CEP tem o tamanho correto (8 dígitos)
    if (cep.length !== 8) return;

    try {
        // Realiza a solicitação HTTP para o servidor ViaCEP
        const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const dados = await resposta.json();

        if (dados.erro) {
            alert("CEP não encontrado. Verifique os números.");
            return;
        }

        // Preenchimento automático via DOM
        document.getElementById('logradouro').value = dados.logradouro;
        document.getElementById('bairro').value = dados.bairro;
        document.getElementById('cidade').value = dados.localidade;
        document.getElementById('estado').value = dados.uf;

        // Salva os novos dados preenchidos no Storage
        salvarNoStorage();

    } catch (erro) {
        console.error("Erro ao conectar com a API:", erro);
        alert("Erro ao buscar endereço. Tente novamente.");
    }
}

/**
 * Salva o estado atual do formulário no localStorage
 */
function salvarNoStorage() {
    const dadosParaSalvar = {};
    camposIds.forEach(id => {
        dadosParaSalvar[id] = document.getElementById(id).value;
    });
    // Converte o objeto em string JSON para salvar permanentemente
    localStorage.setItem('dados_cadastro', JSON.stringify(dadosParaSalvar));
}

/**
 * Restaura os dados ao carregar a página (Persistência)
 */
function restaurarDados() {
    const dadosSalvos = localStorage.getItem('dados_cadastro');
    if (dadosSalvos) {
        const dados = JSON.parse(dadosSalvos);
        camposIds.forEach(id => {
            if (dados[id]) document.getElementById(id).value = dados[id];
        });
    }
}

// --- EVENTOS ---

// Busca o endereço quando o usuário sai do campo CEP (evento blur)
document.getElementById('cep').addEventListener('blur', (e) => {
    buscarEndereco(e.target.value);
});

// Salva os dados em tempo real conforme o usuário digita
form.addEventListener('input', salvarNoStorage);

// Ao carregar o navegador, recupera o que estava salvo
window.addEventListener('load', restaurarDados);

// Evento final de envio
form.addEventListener('submit', (e) => {
    e.preventDefault();
    alert("Dados salvos no banco de dados com sucesso!");
    // Limpa o storage após concluir a tarefa
    localStorage.removeItem('dados_cadastro');
    form.reset();
});