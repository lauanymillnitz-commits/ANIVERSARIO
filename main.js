// Referência do banco
const db = database.ref('aniversariantes');

// Funções
function mostrarMensagem(texto, tipo) {
    const msg = document.getElementById('mensagem');
    msg.textContent = texto;
    msg.className = `mensagem ${tipo}`;
    setTimeout(() => {
        msg.className = 'mensagem';
    }, 3000);
}

function previewImagem(input) {
    const preview = document.getElementById('preview');
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}">`;
        };
        reader.readAsDataURL(input.files[0]);
    }
}

function formatarData(dataStr) {
    // Formata apenas dia/mês
    const partes = dataStr.split('-');
    if (partes.length === 3) {
        return `${partes[2]}/${partes[1]}`;
    }
    return dataStr;
}

// ===== FUNÇÕES CORRIGIDAS RADICALMENTE =====

// Verificar se é aniversário hoje (IGNORANDO O ANO COMPLETAMENTE)
function ehHoje(dataNasc) {
    const hoje = new Date();
    
    // Extrair dia e mês da data de nascimento (formato YYYY-MM-DD)
    const partes = dataNasc.split('-');
    const diaNasc = parseInt(partes[2]);
    const mesNasc = parseInt(partes[1]) - 1; // Mês em JS começa do 0
    
    const hojeDia = hoje.getDate();
    const hojeMes = hoje.getMonth();
    
    const resultado = (hojeDia === diaNasc && hojeMes === mesNasc);
    
    console.log(`🔍 Comparando: Hoje=${hojeDia}/${hojeMes+1} | Aniversário=${diaNasc}/${mesNasc+1} | É hoje? ${resultado}`);
    
    return resultado;
}

// Calcular dias faltando (IGNORANDO O ANO DA DATA CADASTRADA)
function calcularDiasFaltando(dataNasc) {
    const hoje = new Date();
    
    // Extrair APENAS dia e mês da data de nascimento
    const partes = dataNasc.split('-');
    const diaNasc = parseInt(partes[2]);
    const mesNasc = parseInt(partes[1]) - 1; // Mês em JS começa do 0
    
    // Criar data do aniversário neste ano (usando ano atual)
    let proximoAniversario = new Date(hoje.getFullYear(), mesNasc, diaNasc);
    
    // Se o aniversário deste ano já passou, vai para o próximo ano
    if (proximoAniversario < hoje) {
        proximoAniversario = new Date(hoje.getFullYear() + 1, mesNasc, diaNasc);
    }
    
    // Calcular diferença em dias
    const diffMilissegundos = proximoAniversario - hoje;
    const diffDias = Math.ceil(diffMilissegundos / (1000 * 60 * 60 * 24));
    
    console.log(`📅 Data nasc: ${dataNasc} | Dia/Mês: ${diaNasc}/${mesNasc+1} | Próximo: ${proximoAniversario.toLocaleDateString()} | Faltam: ${diffDias} dias`);
    
    return diffDias;
}

// ===== FIM DAS FUNÇÕES CORRIGIDAS =====

// Cadastrar
async function cadastrar(nome, data, foto) {
    const id = Date.now().toString();
    const aniversariante = {
        id: id,
        nome: nome,
        data: data,  // Formato: YYYY-MM-DD (ex: 1990-03-28)
        foto: foto,
        criadoEm: new Date().toISOString()
    };
    
    console.log("Cadastrando:", aniversariante);
    
    try {
        await db.child(id).set(aniversariante);
        return true;
    } catch (error) {
        console.error('Erro:', error);
        return false;
    }
}

// Carregar todos
function carregarAniversariantes() {
    db.on('value', (snapshot) => {
        const dados = snapshot.val();
        const lista = dados ? Object.values(dados) : [];
        console.log("Lista carregada:", lista);
        atualizarTela(lista);
    });
}

// Deletar
async function deletar(id) {
    if (confirm('Tem certeza que deseja excluir?')) {
        try {
            await db.child(id).remove();
            mostrarMensagem('Excluído com sucesso!', 'sucesso');
        } catch (error) {
            mostrarMensagem('Erro ao excluir', 'erro');
        }
    }
}

// Atualizar tela
function atualizarTela(aniversariantes) {
    console.log("Atualizando tela com", aniversariantes.length, "aniversariantes");
    
    // ANIVERSARIANTES DE HOJE
    const hojeLista = aniversariantes.filter(a => ehHoje(a.data));
    const hojeDiv = document.getElementById('hoje');
    
    console.log("Aniversariantes de hoje:", hojeLista.length);
    
    if (hojeLista.length === 0) {
        hojeDiv.innerHTML = '<div class="vazio">🎈 Nenhum aniversariante hoje 🎈</div>';
    } else {
        hojeDiv.innerHTML = hojeLista.map(a => {
            const partes = a.data.split('-');
            const dataFormatada = `${partes[2]}/${partes[1]}`;
            return `
                <div class="card-hoje">
                    <img src="${a.foto}" onerror="this.src='https://via.placeholder.com/150'">
                    <h3>🎉 ${a.nome} 🎉</h3>
                    <p>📅 ${dataFormatada}</p>
                    <p><strong style="font-size: 22px;">🎂 HOJE É O DIA! 🎂</strong></p>
                    <p>🎉🎈🎁🎊✨</p>
                </div>
            `;
        }).join('');
    }
    
    // TODOS ANIVERSARIANTES
    const todosDiv = document.getElementById('todos');
    
    if (aniversariantes.length === 0) {
        todosDiv.innerHTML = '<div class="vazio">📭 Nenhum aniversariante cadastrado</div>';
    } else {
        const ordenados = [...aniversariantes].sort((a, b) => {
            return calcularDiasFaltando(a.data) - calcularDiasFaltando(b.data);
        });
        
        todosDiv.innerHTML = ordenados.map(a => {
            const dias = calcularDiasFaltando(a.data);
            const ehAniversarioHoje = ehHoje(a.data);
            const partes = a.data.split('-');
            const dataFormatada = `${partes[2]}/${partes[1]}`;
            
            let textoDias = '';
            let corTexto = '';
            
            if (ehAniversarioHoje) {
                textoDias = '🎉 HOJE É O ANIVERSÁRIO! 🎉';
                corTexto = 'style="color: #e74c3c; font-size: 14px; font-weight: bold;"';
            } else if (dias === 1) {
                textoDias = '⚠️ AMANHÃ É O SEU ANIVERSÁRIO! ⚠️';
                corTexto = 'style="color: #ff8800; font-size: 14px; font-weight: bold;"';
            } else if (dias <= 7) {
                textoDias = `⏰ Faltam ${dias} dias ⏰`;
                corTexto = 'style="color: #ff6b6b; font-size: 13px; font-weight: bold;"';
            } else {
                textoDias = `📅 Faltam ${dias} dias 📅`;
                corTexto = 'style="color: #666; font-size: 13px;"';
            }
            
            return `
                <div class="card-pessoa ${ehAniversarioHoje ? 'hoje-card' : ''}">
                    <img src="${a.foto}" onerror="this.src='https://via.placeholder.com/150'">
                    <h3>${a.nome}</h3>
                    <div class="data">🎂 ${dataFormatada} 🎂</div>
                    <div ${corTexto} style="margin-top: 8px;">${textoDias}</div>
                    ${ehAniversarioHoje ? '<div class="badge-hoje">🎉 HOJE! 🎉</div>' : ''}
                    <button class="btn-excluir" onclick="deletar(\'${a.id}\')">🗑️ Excluir</button>
                </div>
            `;
        }).join('');
    }
}

// Eventos
document.getElementById('fotoArquivo').addEventListener('change', function() {
    previewImagem(this);
});

document.getElementById('btnCadastrar').addEventListener('click', async () => {
    const nome = document.getElementById('nome').value;
    const data = document.getElementById('data').value;
    const fotoUrl = document.getElementById('fotoUrl').value;
    const fotoArquivo = document.getElementById('fotoArquivo').files[0];
    
    if (!nome || !data) {
        mostrarMensagem('Preencha nome e data!', 'erro');
        return;
    }
    
    let foto = 'https://via.placeholder.com/150';
    
    if (fotoUrl) {
        foto = fotoUrl;
    } else if (fotoArquivo) {
        const reader = new FileReader();
        reader.onload = async function(e) {
            foto = e.target.result;
            const sucesso = await cadastrar(nome, data, foto);
            if (sucesso) {
                mostrarMensagem('Cadastrado com sucesso!', 'sucesso');
                document.getElementById('nome').value = '';
                document.getElementById('data').value = '';
                document.getElementById('fotoUrl').value = '';
                document.getElementById('fotoArquivo').value = '';
                document.getElementById('preview').innerHTML = '';
            } else {
                mostrarMensagem('Erro ao cadastrar', 'erro');
            }
        };
        reader.readAsDataURL(fotoArquivo);
        return;
    }
    
    const sucesso = await cadastrar(nome, data, foto);
    if (sucesso) {
        mostrarMensagem('Cadastrado com sucesso!', 'sucesso');
        document.getElementById('nome').value = '';
        document.getElementById('data').value = '';
        document.getElementById('fotoUrl').value = '';
        document.getElementById('fotoArquivo').value = '';
    } else {
        mostrarMensagem('Erro ao cadastrar', 'erro');
    }
});

// Iniciar
carregarAniversariantes();

console.log("✅ SISTEMA CORRIGIDO!");
console.log("✅ Agora a data de aniversário IGNORA o ano cadastrado!");
console.log("✅ Se você cadastrar alguém com dia/mês igual a hoje, vai aparecer como HOJE!");