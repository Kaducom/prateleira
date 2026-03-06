const API = window.location.origin;

let filtroAtual = "todos";

const form = document.getElementById("formItem");
const lista = document.getElementById("listaItens");
const contador = document.getElementById("contador");

// 🔥 SALVAR MODO DARK NO NAVEGADOR
if (localStorage.getItem("modoDark") === "ativo") {
  document.body.classList.add("dark");
}

function toggleDark() {
  document.body.classList.toggle("dark");

  if (document.body.classList.contains("dark")) {
    localStorage.setItem("modoDark", "ativo");
  } else {
    localStorage.removeItem("modoDark");
  }
}

function definirFiltro(filtro) {
  filtroAtual = filtro;
  carregarItens();
}

// 🚨 VERIFICAR ALERTAS AO ABRIR O SITE
async function verificarAlertas() {
  try {
    const resposta = await fetch(`${API}/api/alertas`);
    const itens = await resposta.json();

    let vencidos = 0;
    let alerta = 0;

    itens.forEach(item => {

      const status = item.status.trim().toLowerCase();

      if (status === "vencido") vencidos++;
      if (status === "alerta") alerta++;

    });

    if (vencidos > 0 || alerta > 0) {

      let mensagem = "🚨 ATENÇÃO NA PRATELEIRA\n\n";

      if (vencidos > 0) {
        mensagem += `❌ ${vencidos} produto(s) VENCIDO(S)\n`;
      }

      if (alerta > 0) {
        mensagem += `⚠️ ${alerta} produto(s) perto do vencimento\n`;
      }

      mensagem += "\nVerifique imediatamente.";

      mostrarNotificacao(mensagem);
    }

  } catch (erro) {
    console.error("Erro ao verificar alertas:", erro);
  }
}


async function carregarItens() {
  try {
    const resposta = await fetch(`${API}/api/alertas`);
    const itens = await resposta.json();

    // 🔥 NORMALIZA STATUS
    itens.forEach(item => {
      item.status = item.status.trim().toLowerCase();
    });

    // 🔥 ORDENA POR DATA
    itens.sort((a, b) => new Date(a.validade) - new Date(b.validade));

    // 🔥 CONTADORES
    let total = itens.length;
    let vencidos = 0;
    let alerta = 0;
    let normal = 0;

    itens.forEach(item => {
      if (item.status === "vencido") vencidos++;
      else if (item.status === "alerta") alerta++;
      else normal++;
    });

    contador.innerHTML = `
      📦 Total: ${total} |
      ❌ Vencidos: ${vencidos} |
      ⚠️ Alerta: ${alerta} |
      ✅ Normal: ${normal}
    `;

        // ===== PAINEL DE ALERTA =====

const painel = document.getElementById("painelAlertas");

if (vencidos > 0 || alerta > 0) {
  painel.innerHTML = `
    <div class="alerta-box">
      <h3>🚨 Atenção na prateleira</h3>
      <p>❌ ${vencidos} produtos vencidos</p>
      <p>⚠️ ${alerta} perto do vencimento</p>
    </div>
  `;
} else {
  painel.innerHTML = `
    <div class="ok-box">
      ✅ Nenhum produto em alerta
    </div>
  `;
}

    // 🔥 FILTRO
    let itensFiltrados = itens;
    if (filtroAtual !== "todos") {
      itensFiltrados = itens.filter(item => item.status === filtroAtual);
    }

    lista.innerHTML = "";

    // 🔥 CRIA CARDS
    itensFiltrados.forEach(item => {
      const card = document.createElement("div");
      card.classList.add("card", item.status);

      let mensagemStatus = "";

      if (item.status === "vencido") {
        mensagemStatus = "❌ VENCIDO - Retirar imediatamente";

      } else if (item.status === "alerta") {

        if (item.diasRestantes === 0) {
          mensagemStatus = "⚠️ RETIRAR HOJE";
        } else if (item.diasRestantes === 1) {
          mensagemStatus = "⚠️ Falta 1 dia";
        } else {
          mensagemStatus = `⚠️ Faltam ${item.diasRestantes} dias`;
        }

      } else {
        mensagemStatus = "✅ Normal";
      }

      const dataFormatada = item.validade
        .split("T")[0]
        .split("-")
        .reverse()
        .join("/");

      card.innerHTML = `
          ${item.imagem ? `<img src="/uploads/${item.imagem}" class="fotoProduto">` : ""}

        <h3>${item.nome}</h3>
        <p><strong>Validade:</strong> ${dataFormatada}</p>
        <p>${mensagemStatus}</p>

        <button onclick="editarItem('${item._id}', '${item.nome}', '${item.validade}', '${item.diasAntesRemover}')">
          ✏️ Editar
        </button>

        <button onclick="removerProduto('${item._id}')">
          🗑 Remover
        </button>
      `;

      lista.appendChild(card);
    });

  } catch (erro) {
    console.error("Erro ao carregar itens:", erro);
  }
}

// 🔥 ADICIONAR ITEM
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const nome = document.getElementById("nome").value;
  const validade = document.getElementById("validade").value;
  const diasAntesRemover = document.getElementById("dias").value;

  const imagem = document.getElementById("imagem").files[0];

const formData = new FormData();

formData.append("nome", nome);
formData.append("validade", validade);
formData.append("diasAntesRemover", diasAntesRemover);

if(imagem){
  formData.append("imagem", imagem);
}

await fetch(`${API}/api/itens`, {
  method: "POST",
  body: formData
});

  form.reset();
  carregarItens();
});

// 🔥 REMOVER ITEM
function removerProduto(id) {
  if (!confirm("Tem certeza que deseja remover?")) return;

  fetch(`${API}/api/itens/${id}`, {
    method: "DELETE"
  })
  .then(() => carregarItens())
  .catch(err => console.error("Erro ao remover:", err));
}

// 🔥 EDITAR ITEM
function editarItem(id, nomeAtual, validadeAtual, diasAtual) {

  const novoNome = prompt("Novo nome:", nomeAtual);
  if (!novoNome) return;

  const novaValidade = prompt(
    "Nova validade (AAAA-MM-DD):",
    validadeAtual.split("T")[0]
  );
  if (!novaValidade) return;

  const novoDias = prompt("Dias antes de remover:", diasAtual);
  if (!novoDias) return;

  fetch(`${API}/api/itens/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nome: novoNome,
      validade: novaValidade,
      diasAntesRemover: Number(novoDias)
    })
  })
  .then(() => carregarItens())
  .catch(err => console.error("Erro ao editar:", err));
}

document.addEventListener("DOMContentLoaded", () => {

  console.log("🚀 AVISAI carregado!");

  carregarItens();
  verificarAlertas();

});

function mostrarNotificacao(texto){

  const box = document.getElementById("notificacao");

  box.innerText = texto;

  box.classList.add("mostrar");

  setTimeout(() => {
    box.classList.remove("mostrar");
  }, 5000);
}

const modal = document.getElementById("modal")
const btnAdd = document.getElementById("btnAdd")

btnAdd.onclick = () => {

modal.style.display = "flex"

}

function fecharModal(){

modal.style.display = "none"

}

/* PRE VENCIMENTO */

const checkPre = document.getElementById("preVencimento")
const campoPre = document.getElementById("campoPre")

checkPre.addEventListener("change", () => {

campoPre.style.display = checkPre.checked ? "block" : "none"

})

/* SALVAR  MODAL */

document.getElementById("formProduto").addEventListener("submit", async function(e){
  e.preventDefault();

  const nome = document.getElementById("nome").value;
  const validade = document.getElementById("validade").value;
  const diasAntesRemover = document.getElementById("dias").value;

  const preVencimentoAtivo = document.getElementById("checkPre").checked;
  const diasPre = document.getElementById("diasPre").value;

  const imagem = document.getElementById("imagem").files[0];

  const formData = new FormData();

  formData.append("nome", nome);
  formData.append("validade", validade);
  formData.append("diasAntesRemover", diasAntesRemover);
  formData.append("preVencimentoAtivo", preVencimentoAtivo);
  formData.append("diasPre", diasPre);

  if(imagem){
    formData.append("imagem", imagem);
  }

  await fetch("/api/itens",{
    method:"POST",
    body:formData
  });

  fecharModal();
  carregarItens();
});

