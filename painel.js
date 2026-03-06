// ===== PAINEL.JS — Lógica do Painel do Restaurante =====

let allOrders = [];
let currentFilter = 'todos';

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  loadAndRender();

  // Listen for real-time updates
  DB.onNewOrder((msg) => {
    if (msg.type === 'NEW_ORDER') {
      // Add order if not already present
      if (!allOrders.find(o => o.id === msg.order.id)) {
        allOrders.unshift(msg.order);
        notifyNewOrder(msg.order);
        renderOrders();
        updateStats();
      }
    } else if (msg.type === 'UPDATE_ORDER') {
      const idx = allOrders.findIndex(o => o.id === msg.order.id);
      if (idx !== -1) {
        allOrders[idx] = msg.order;
        renderOrders();
        updateStats();
      }
    }
  });
});

function loadAndRender() {
  allOrders = DB.getAllOrders().reverse(); // newest first
  renderOrders();
  updateStats();
}

// ---- FILTER ----
function setFilter(filter) {
  currentFilter = filter;
  document.querySelectorAll('.filter-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.filter === filter);
  });
  renderOrders();
}

// ---- RENDER ORDERS ----
function renderOrders() {
  const grid = document.getElementById('ordersGrid');
  const filtered = currentFilter === 'todos'
    ? allOrders
    : allOrders.filter(o => o.status === currentFilter);

  // Update tab counts
  document.getElementById('countTodos').textContent = allOrders.length;
  document.getElementById('countNovo').textContent = allOrders.filter(o => o.status === 'novo').length;
  document.getElementById('countPreparo').textContent = allOrders.filter(o => o.status === 'preparo').length;
  document.getElementById('countFinalizado').textContent = allOrders.filter(o => o.status === 'finalizado').length;

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🍕</div>
        <h3>Nenhum pedido aqui</h3>
        <p>${currentFilter === 'todos' ? 'Aguardando os primeiros pedidos...' : 'Nenhum pedido com esse status.'}</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(order => renderOrderCard(order)).join('');
}

function renderOrderCard(order) {
  const date = new Date(order.createdAt);
  const timeStr = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const dateStr = date.toLocaleDateString('pt-BR');

  const statusLabel = { novo: 'Novo', preparo: 'Em Preparo', finalizado: 'Finalizado' };
  const badgeClass = { novo: 'badge-novo', preparo: 'badge-preparo', finalizado: 'badge-finalizado' };

  const pagLabel = { pix: '📱 PIX', dinheiro: '💵 Dinheiro', cartao: '💳 Cartão' };
  const entregaLabel = order.tipoEntrega === 'delivery' ? '🛵 Delivery' : '🏠 Retirada';

  const itemsHtml = order.itens.map(item => `
    <div class="order-item-line">
      <span>
        <strong>${item.qty}x ${item.nome}</strong>
        ${item.borda && item.borda !== 'Sem borda' ? `<span class="order-item-borda">(${item.borda})</span>` : ''}
      </span>
      <span>${formatMoney(item.total)}</span>
    </div>
  `).join('');

  const trocoHtml = order.pagamento === 'dinheiro' && order.troco
    ? `<div class="order-troco">💱 Troco para: R$ ${Number(order.troco).toFixed(2).replace('.', ',')}</div>`
    : '';
  const obsHtml = order.observacoes
    ? `<div class="order-obs">📝 "${order.observacoes}"</div>`
    : '';

  const actionBtns = order.status === 'novo'
    ? `
        <button class="action-btn btn-preparo" onclick="changeStatus(${order.id}, 'preparo')">🍳 Em Preparo</button>
        <button class="action-btn btn-finalizado" onclick="changeStatus(${order.id}, 'finalizado')">✅ Finalizado</button>
      `
    : order.status === 'preparo'
      ? `<button class="action-btn btn-finalizado" onclick="changeStatus(${order.id}, 'finalizado')">✅ Finalizado</button>`
      : `<span style="font-size:12px; color: var(--text-3); flex:1; text-align:center;">✅ Pedido concluído</span>`;

  return `
    <div class="order-card ${order.status}" id="card-${order.id}">
      <div class="order-card-header">
        <div>
          <div class="order-number">#${String(order.id).padStart(3, '0')}</div>
          <div class="order-time">${dateStr} • ${timeStr}</div>
        </div>
        <span class="order-status-badge ${badgeClass[order.status]}">${statusLabel[order.status]}</span>
      </div>
      <div class="order-card-body">
        <div class="order-info-row">
          <span class="order-info-icon">👤</span>
          <div>
            <div class="order-info-text">${order.nomeCliente}</div>
            <div class="order-info-detail">${order.telefone}</div>
          </div>
        </div>
        <div class="order-info-row">
          <span class="order-info-icon">${order.tipoEntrega === 'delivery' ? '🛵' : '🏠'}</span>
          <div>
            <div class="order-info-text">${entregaLabel}</div>
            ${order.endereco ? `<div class="order-info-detail">${order.endereco}</div>` : ''}
          </div>
        </div>

        <div class="order-items-title">Itens do pedido</div>
        ${itemsHtml}

        <div class="order-total-line">
          <span>Total</span>
          <span>${formatMoney(order.total)}</span>
        </div>

        <div class="order-payment">
          ${pagLabel[order.pagamento] || order.pagamento}
        </div>
        ${trocoHtml}
        ${obsHtml}
      </div>
      <div class="order-actions">
        <button class="action-btn btn-print" onclick="printOrder(${order.id})">🖨️ Imprimir</button>
        ${actionBtns}
      </div>
    </div>
  `;
}

// ---- CHANGE STATUS ----
function changeStatus(orderId, newStatus) {
  DB.updateOrderStatus(orderId, newStatus);

  // Update local array
  const idx = allOrders.findIndex(o => o.id === orderId);
  if (idx !== -1) allOrders[idx].status = newStatus;
  renderOrders();
  updateStats();
}

// ---- STATS ----
function updateStats() {
  const today = new Date().toLocaleDateString('pt-BR');
  const todayOrders = allOrders.filter(o =>
    new Date(o.createdAt).toLocaleDateString('pt-BR') === today
  );
  const novos = allOrders.filter(o => o.status === 'novo').length;
  const faturamento = todayOrders.reduce((s, o) => s + o.total, 0);

  document.getElementById('statTotal').textContent = todayOrders.length;
  document.getElementById('statNovos').textContent = novos;
  document.getElementById('statFaturamento').textContent = 'R$ ' + faturamento.toFixed(0);

  // Notification badge
  const badge = document.getElementById('notifBadge');
  if (novos > 0) {
    badge.textContent = `🔔 ${novos} novo${novos > 1 ? 's' : ''}!`;
    badge.classList.add('show');
  } else {
    badge.classList.remove('show');
  }
}

// ---- NEW ORDER NOTIFICATION ----
function notifyNewOrder(order) {
  playBeep();
  const toast = document.getElementById('alertToast');
  document.getElementById('alertToastBody').textContent =
    `#${String(order.id).padStart(3, '0')} — ${order.nomeCliente} | ${formatMoney(order.total)}`;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 5000);
}

// ---- PRINT ----
function printOrder(orderId) {
  const order = allOrders.find(o => o.id === parseInt(orderId));
  if (!order) {
    console.error("Pedido não encontrado para impressão:", orderId);
    return;
  }

  const receipt = document.getElementById('receipt-print');
  if (!receipt) return;

  const date = new Date(order.createdAt);
  const dateStr = date.toLocaleString('pt-BR');
  const pagLabel = { pix: 'PIX', dinheiro: 'Dinheiro', cartao: 'Cartão' };
  const entregaLabel = order.tipoEntrega === 'delivery' ? 'ENTREGA 🛵' : 'RETIRADA 🏠';

  // Formata itens em uma lista limpa
  const itemsHtml = order.itens.map(item => `
        <div class="print-item">
            <div class="print-item-main">
                <span>${item.qty}x ${item.nome}</span>
                <span>${(item.total).toFixed(2).replace('.', ',')}</span>
            </div>
            ${item.borda && item.borda !== 'Sem borda' ? `<div class="print-item-sub">(${item.borda})</div>` : ''}
        </div>
    `).join('');

  receipt.innerHTML = `
        <div class="print-header">
            <div class="large bold center">PIZZARIA LOCAPRICHO</div>
            <div class="center">Premium Delivery</div>
            <div class="divider"></div>
            <div class="bold center" style="font-size: 18px; margin: 5px 0;">PEDIDO #${String(order.id).padStart(3, '0')}</div>
            <div class="center">${dateStr}</div>
        </div>

        <div class="divider"></div>

        <div class="print-section">
            <div class="bold">CLIENTE:</div>
            <div>${order.nomeCliente}</div>
            <div>Tel: ${order.telefone}</div>
        </div>

        <div class="divider"></div>

        <div class="print-section">
            <div class="bold">TIPO: ${entregaLabel}</div>
            ${order.endereco ? `<div style="margin-top:4px;">${order.endereco}</div>` : ''}
        </div>

        <div class="divider"></div>

        <div class="bold">ITENS:</div>
        <div class="print-items-list">
            ${itemsHtml}
        </div>

        <div class="divider"></div>

        <div class="print-totals">
            ${order.taxaEntrega > 0 ? `<div class="print-total-row"><span>Taxa de entrega:</span><span>R$ ${order.taxaEntrega.toFixed(2).replace('.', ',')}</span></div>` : ''}
            <div class="print-total-row bold large" style="margin-top:10px; border-top: 1px solid #000; padding-top:5px;">
                <span>TOTAL:</span>
                <span>R$ ${order.total.toFixed(2).replace('.', ',')}</span>
            </div>
        </div>

        <div class="divider"></div>

        <div class="print-section">
            <div class="bold">PAGAMENTO: ${pagLabel[order.pagamento] || order.pagamento}</div>
            ${order.troco ? `<div>Troco para: R$ ${Number(order.troco).toFixed(2).replace('.', ',')}</div>` : ''}
            ${order.observacoes ? `<div style="margin-top:8px; border:1px solid #000; padding:5px;"><strong>OBS:</strong> ${order.observacoes}</div>` : ''}
        </div>

        <div class="divider"></div>
        <div class="center bold" style="margin-top:10px;">Obrigado pela preferência!</div>
        <div class="center">★ Pizzaria Locapricho ★</div>
        <div style="height: 30px;"></div>
    `;

  // Pequeno delay para garantir que o DOM renderizou o conteúdo do hidden div antes da impressão
  setTimeout(() => {
    window.print();
  }, 150);
}

// ---- UTILS ----
function formatMoney(v) {
  return 'R$ ' + Number(v).toFixed(2).replace('.', ',');
}
