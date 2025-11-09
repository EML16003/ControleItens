/* ========================================================
   CONTROLE TOTAL DE REGISTRO E COTAÇÃO DE ITENS
   main.js
   ======================================================== */

/* ============================= */
/* Inicialização de variáveis e categorias */
/* ============================= */
const categories = ['lubrificantes', 'tintas', 'gas', 'agua'];

// Objeto para armazenar movimentações por categoria
let movements = {};
categories.forEach(cat => {
  movements[cat] = JSON.parse(localStorage.getItem(`movements_${cat}`)) || [];
});

// Cotação
let cotacoes = JSON.parse(localStorage.getItem('cotacoes')) || [];

/* ============================= */
/* Função genérica para adicionar movimentação */
/* ============================= */
function addMovement(cat, data) {
  // Calcula saldo baseado na última movimentação
  const last = movements[cat][movements[cat].length - 1];
  const prevSaldo = last ? last.saldo : 0;
  data.saldo = data.tipo === 'Compra' ? prevSaldo + data.quantidade : prevSaldo - data.quantidade;
  data.alerta = data.saldo < data.estoqueMin ? 'Sim' : 'Não';

  movements[cat].push(data);
  localStorage.setItem(`movements_${cat}`, JSON.stringify(movements[cat]));

  renderTable(cat);
  renderDashboard();
  renderRelatorios();
}

/* ============================= */
/* Renderizar tabela de categoria */
/* ============================= */
function renderTable(cat) {
  const tbody = document.getElementById(`${cat}Table`);
  tbody.innerHTML = '';

  movements[cat].forEach((mov, index) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${mov.data}</td>
      <td>${mov.tipo}</td>
      <td>${mov.fornecedor}</td>
      <td>${mov.responsavel}</td>
      <td>${mov.item}</td>
      <td>${mov.quantidade}</td>
      <td>${mov.valor.toFixed(2)}</td>
      <td>${mov.saldo}</td>
      <td>${mov.estoqueMin}</td>
      <td>${mov.alerta}</td>
      <td>${mov.obs}</td>
      <td>
        <button onclick="editMovement('${cat}', ${index})">Editar</button>
        <button onclick="deleteMovement('${cat}', ${index})">Excluir</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

/* ============================= */
/* Função para deletar movimentação */
/* ============================= */
function deleteMovement(cat, index) {
  movements[cat].splice(index, 1);
  localStorage.setItem(`movements_${cat}`, JSON.stringify(movements[cat]));
  renderTable(cat);
  renderDashboard();
  renderRelatorios();
}

/* ============================= */
/* Função para editar movimentação */
/* ============================= */
function editMovement(cat, index) {
  const mov = movements[cat][index];
  document.getElementById(`${cat}Date`).value = mov.data;
  document.getElementById(`${cat}Type`).value = mov.tipo;
  document.getElementById(`${cat}Fornecedor`).value = mov.fornecedor;
  document.getElementById(`${cat}Responsavel`).value = mov.responsavel;
  document.getElementById(`${cat}Item`).value = mov.item;
  document.getElementById(`${cat}Quantity`).value = mov.quantidade;
  document.getElementById(`${cat}Price`).value = mov.valor;
  document.getElementById(`${cat}MinStock`).value = mov.estoqueMin;
  document.getElementById(`${cat}Obs`).value = mov.obs;

  // Remove o registro antigo para ser substituído ao salvar
  movements[cat].splice(index, 1);
  localStorage.setItem(`movements_${cat}`, JSON.stringify(movements[cat]));
  renderTable(cat);
}

/* ============================= */
/* Inicializa formulários por categoria */
/* ============================= */
categories.forEach(cat => {
  const form = document.getElementById(`${cat}Form`);
  if (form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      const data = {
        data: document.getElementById(`${cat}Date`).value,
        tipo: document.getElementById(`${cat}Type`).value,
        fornecedor: document.getElementById(`${cat}Fornecedor`).value,
        responsavel: document.getElementById(`${cat}Responsavel`).value,
        item: document.getElementById(`${cat}Item`).value,
        quantidade: parseFloat(document.getElementById(`${cat}Quantity`).value),
        valor: parseFloat(document.getElementById(`${cat}Price`).value),
        estoqueMin: parseFloat(document.getElementById(`${cat}MinStock`).value),
        obs: document.getElementById(`${cat}Obs`).value
      };
      addMovement(cat, data);
      form.reset();
    });
  }
});

/* ============================= */
/* Cotações */
/* ============================= */
function renderCotacoes() {
  const tbody = document.getElementById('cotacoesTable');
  tbody.innerHTML = '';
  cotacoes.forEach((c, index) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${c.data}</td>
      <td>${c.item}</td>
      <td>${c.fornecedor}</td>
      <td>${c.preco.toFixed(2)}</td>
      <td>${c.obs}</td>
      <td>
        <button onclick="deleteCotacao(${index})">Excluir</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function deleteCotacao(index) {
  cotacoes.splice(index, 1);
  localStorage.setItem('cotacoes', JSON.stringify(cotacoes));
  renderCotacoes();
}

const cotacaoForm = document.getElementById('cotacaoForm');
if (cotacaoForm) {
  cotacaoForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const novaCotacao = {
      data: document.getElementById('cotacaoDate').value,
      item: document.getElementById('cotacaoItem').value,
      fornecedor: document.getElementById('cotacaoFornecedor').value,
      preco: parseFloat(document.getElementById('cotacaoPrice').value),
      obs: document.getElementById('cotacaoObs').value
    };
    cotacoes.push(novaCotacao);
    localStorage.setItem('cotacoes', JSON.stringify(cotacoes));
    renderCotacoes();
    cotacaoForm.reset();
  });
}
renderCotacoes();

/* ============================= */
/* Relatórios */
/* ============================= */
function renderRelatorios() {
  const tbody = document.getElementById('relatoriosTable');
  tbody.innerHTML = '';
  const resumoDiv = document.getElementById('relatorioResumo');
  resumoDiv.innerHTML = '';

  categories.forEach(cat => {
    movements[cat].forEach(mov => {
      if (mov.tipo === 'Uso') {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${mov.data}</td>
          <td>${mov.item}</td>
          <td>${mov.fornecedor}</td>
          <td>${mov.quantidade}</td>
          <td>${mov.responsavel}</td>
        `;
        tbody.appendChild(tr);
      }
    });
  });

  // Resumo total por item
  const resumo = {};
  categories.forEach(cat => {
    movements[cat].forEach(mov => {
      if (mov.tipo === 'Uso') {
        resumo[mov.item] = (resumo[mov.item] || 0) + mov.quantidade;
      }
    });
  });
  for (let key in resumo) {
    resumoDiv.innerHTML += `<p>${key} - Total: ${resumo[key]}</p>`;
  }
}
renderRelatorios();

/* ============================= */
/* Dashboard - Resumo Geral */
/* ============================= */
function renderDashboard() {
  const tbody = document.getElementById('dashboardTable');
  tbody.innerHTML = '';

  categories.forEach(cat => {
    let totalQtde = 0;
    let totalValor = 0;
    let estoqueCritico = 'Não';

    movements[cat].forEach(mov => {
      if (mov.tipo === 'Compra') {
        totalQtde += mov.quantidade;
        totalValor += mov.quantidade * mov.valor;
      } else {
        totalQtde -= mov.quantidade;
        totalValor -= mov.quantidade * mov.valor;
      }
    });

    if (totalQtde <= 0) estoqueCritico = 'Sim';

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${cat.charAt(0).toUpperCase() + cat.slice(1)}</td>
      <td>${totalQtde}</td>
      <td>R$ ${totalValor.toFixed(2)}</td>
      <td>${estoqueCritico}</td>
    `;
    tbody.appendChild(tr);
  });
}
renderDashboard();
