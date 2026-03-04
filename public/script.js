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

async function carregarItens() {
  try {
    const resposta = await fetch("/api/alertas");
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

  await fetch("/api/itens", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nome,
      validade,
      diasAntesRemover
    })
  });

  form.reset();
  carregarItens();
});

// 🔥 REMOVER ITEM
function removerProduto(id) {
  if (!confirm("Tem certeza que deseja remover?")) return;

  fetch(`/api/itens/${id}`, {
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

  fetch(`/api/itens/${id}`, {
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

// 🔥 INICIAR
carregarItens();