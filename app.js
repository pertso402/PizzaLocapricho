// ===== APP.JS — Lógica do Cardápio + Carrinho + Checkout =====

// ---- STATE ----
let cart = [];          // [{product, borda, qty}]
let selectedDelivery = 'delivery';
let selectedPayment = null;
let pendingProduct = null;   // produto aguardando seleção de borda
let selectedBordaId = 'sem';
const DELIVERY_FEE = 7;

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
    initHero();
    renderCategoryNav();
    renderMenu();
    updateCartUI();
});

// ---- HERO INIT ----
function initHero() {
    initHeroStrip();
    initHeroParticles();
    initCountUp();
}

// Faixa de pizzas deslizando
function initHeroStrip() {
    const strip = document.getElementById('heroStrip');
    if (!strip) return;

    // Pega todas as pizzas que têm imagem
    const pizzaImgs = MENU_DATA.products
        .filter(p => p.image)
        .map(p => p.image);

    if (!pizzaImgs.length) return;

    // Duplica para loop infinito perfeito
    const allImgs = [...pizzaImgs, ...pizzaImgs, ...pizzaImgs];
    strip.innerHTML = allImgs.map(src =>
        `<img class="hero__strip-img" src="${src}" alt="pizza" loading="lazy">`
    ).join('');
}

// Partículas de luz flutuantes
function initHeroParticles() {
    const container = document.getElementById('heroParticles');
    if (!container) return;

    const count = 14;
    for (let i = 0; i < count; i++) {
        const p = document.createElement('div');
        p.className = 'hero__particle';
        const size = Math.random() * 4 + 2;        // 2–6px
        const left = Math.random() * 100;            // 0–100%
        const dur = Math.random() * 5 + 4;          // 4–9s
        const delay = Math.random() * 6;              // 0–6s
        p.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            left: ${left}%;
            animation-duration: ${dur}s;
            animation-delay: ${delay}s;
            opacity: ${Math.random() * 0.4 + 0.2};
        `;
        container.appendChild(p);
    }
}

// Count-up nos stats do hero
function initCountUp() {
    const els = document.querySelectorAll('.hero__stat-value[data-target]');
    if (!els.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCountUp(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    els.forEach(el => observer.observe(el));
}

function animateCountUp(el) {
    const target = parseFloat(el.dataset.target);
    const decimal = parseInt(el.dataset.decimal || '0');
    const suffix = el.dataset.suffix || '';
    const duration = 1400; // ms
    const start = performance.now();
    const isLarge = target >= 1000;

    function step(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // ease-out
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = target * eased;

        if (isLarge) {
            // ex: 2000 → "2k+"
            const k = (current / 1000).toFixed(1);
            el.textContent = k + (suffix.replace('k+', '') === '' ? 'k+' : suffix);
        } else {
            el.textContent = current.toFixed(decimal) + suffix;
        }

        if (progress < 1) requestAnimationFrame(step);
        else {
            if (isLarge) el.textContent = '2k+';
            else el.textContent = target.toFixed(decimal) + suffix;
        }
    }
    requestAnimationFrame(step);
}


// ---- RENDER CATEGORY NAV ----
function renderCategoryNav() {
    const nav = document.getElementById('catNavInner');
    nav.innerHTML = MENU_DATA.categories.map(cat => `
    <button class="cat-pill" data-cat="${cat.id}" onclick="scrollToSection('${cat.id}')">
      ${cat.name}
    </button>
  `).join('');
    // activate first pill
    nav.querySelector('.cat-pill').classList.add('active');

    // intersection observer for active pill
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.dataset.section;
                document.querySelectorAll('.cat-pill').forEach(p => p.classList.remove('active'));
                const pill = nav.querySelector(`[data-cat="${id}"]`);
                if (pill) {
                    pill.classList.add('active');
                    pill.scrollIntoView({ inline: 'center', behavior: 'smooth', block: 'nearest' });
                }
            }
        });
    }, { rootMargin: '-30% 0px -60% 0px', threshold: 0 });

    // observe sections after render
    setTimeout(() => {
        document.querySelectorAll('.menu-section').forEach(s => observer.observe(s));
    }, 100);
}

function scrollToSection(catId) {
    const el = document.getElementById(`section-${catId}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---- RENDER MENU ----
function renderMenu() {
    const main = document.getElementById('mainContent');
    let html = '';
    MENU_DATA.categories.forEach(cat => {
        const products = MENU_DATA.products.filter(p => p.category === cat.id);
        if (!products.length) return;
        html += `
      <section class="menu-section" id="section-${cat.id}" data-section="${cat.id}">
        <div class="section-header">
          <span class="section-title">${cat.name}</span>
          <div class="section-line"></div>
        </div>
        <div class="product-grid">
          ${products.map(renderProductCard).join('')}
        </div>
      </section>
    `;
    });
    main.innerHTML = html;
}

function renderProductCard(p) {
    const imgHtml = p.image
        ? `<img src="${p.image}" alt="${p.name}" loading="lazy">`
        : `<div class="product-emoji-img">${p.emoji || '🍕'}</div>`;
    const badgeHtml = p.badge
        ? `<span class="product-badge">${p.badge}</span>`
        : '';
    const priceFormatted = formatMoney(p.price);

    return `
    <div class="product-card">
      <div class="product-img-wrap">
        ${imgHtml}
        ${badgeHtml}
      </div>
      <div class="product-body">
        <div>
          <div class="product-name">${p.name}</div>
          <div class="product-desc">${p.description}</div>
        </div>
        <div class="product-footer">
          <div class="product-price"><sup>R$</sup>${priceFormatted.replace('R$ ', '')}</div>
          <button class="add-btn" onclick="handleAddProduct(${p.id})">Adicionar</button>
        </div>
      </div>
    </div>
  `;
}

// ---- ADD PRODUCT FLOW ----
function handleAddProduct(productId) {
    const product = MENU_DATA.products.find(p => p.id === productId);
    if (!product) return;

    if (product.isPizza) {
        // Show borda selection
        pendingProduct = product;
        openBordaModal(product);
    } else {
        addToCart(product, null);
        animateCartBump();
    }
}

// ---- BORDA MODAL ----
function openBordaModal(product) {
    selectedBordaId = 'sem';
    document.getElementById('bordaModalTitle').textContent = product.name;
    const optHtml = MENU_DATA.bordas.map(b => `
    <div class="borda-opt ${b.id === 'sem' ? 'selected' : ''}"
         id="borda-${b.id}"
         onclick="selectBorda('${b.id}')">
      <span class="borda-opt-name">${b.name}</span>
      <span class="borda-opt-price">${b.extra > 0 ? '+R$ ' + formatMoney(b.extra) : 'Grátis'}</span>
    </div>
  `).join('');
    document.getElementById('bordaOptions').innerHTML = optHtml;
    document.getElementById('bordaModal').classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeBordaModal(e) {
    if (e && e.target !== document.getElementById('bordaModal')) return;
    document.getElementById('bordaModal').classList.remove('open');
    document.body.style.overflow = '';
    pendingProduct = null;
}

function selectBorda(bordaId) {
    selectedBordaId = bordaId;
    document.querySelectorAll('.borda-opt').forEach(el => el.classList.remove('selected'));
    document.getElementById(`borda-${bordaId}`).classList.add('selected');
}

function confirmAddPizza() {
    if (!pendingProduct) return;
    const borda = MENU_DATA.bordas.find(b => b.id === selectedBordaId);
    addToCart(pendingProduct, borda);
    closeBordaModal();
    animateCartBump();
    showUpsell();
}

// ---- CART LOGIC ----
function addToCart(product, borda) {
    // Find if same product+borda already in cart
    const existing = cart.find(item =>
        item.product.id === product.id &&
        (item.borda?.id ?? 'sem') === (borda?.id ?? 'sem')
    );
    if (existing) {
        existing.qty++;
    } else {
        cart.push({ product, borda, qty: 1 });
    }
    updateCartUI();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

function changeQty(index, delta) {
    cart[index].qty += delta;
    if (cart[index].qty < 1) removeFromCart(index);
    else updateCartUI();
}

function getSubtotal() {
    return cart.reduce((sum, item) => {
        const bordaExtra = item.borda?.extra ?? 0;
        return sum + (item.product.price + bordaExtra) * item.qty;
    }, 0);
}

function getTotal() {
    const sub = getSubtotal();
    const fee = selectedDelivery === 'delivery' ? DELIVERY_FEE : 0;
    return sub + fee;
}

function getCartCount() {
    return cart.reduce((s, i) => s + i.qty, 0);
}

// ---- UPDATE UI ----
function updateCartUI() {
    const count = getCartCount();
    const subtotal = getSubtotal();
    const total = getTotal();
    const fee = selectedDelivery === 'delivery' ? DELIVERY_FEE : 0;

    // Header button
    document.getElementById('cartCountHeader').textContent = count;
    document.getElementById('cartTotalHeader').textContent = formatMoney(total);

    // Floating bar
    const bar = document.getElementById('floatingBar');
    if (count > 0) {
        bar.classList.add('show');
        document.getElementById('floatingBarCount').textContent = `${count} ${count === 1 ? 'item' : 'itens'}`;
        document.getElementById('floatingBarTotal').textContent = formatMoney(total);
    } else {
        bar.classList.remove('show');
    }

    // Cart drawer items
    const itemsEl = document.getElementById('cartItems');
    if (count === 0) {
        itemsEl.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🍕</div>
        <span>Seu carrinho está vazio.<br>Escolha suas pizzas!</span>
      </div>
    `;
    } else {
        itemsEl.innerHTML = cart.map((item, idx) => {
            const bordaLabel = item.borda && item.borda.id !== 'sem' ? ` • ${item.borda.name}` : '';
            const unitPrice = item.product.price + (item.borda?.extra ?? 0);
            return `
        <div class="cart-item">
          <div class="cart-item-info">
            <div class="cart-item-name">${item.product.name}</div>
            <div class="cart-item-detail">${item.product.isPizza ? 'Pizza 35cm' : ''}${bordaLabel}</div>
            <div class="cart-item-controls">
              <button class="qty-btn" onclick="changeQty(${idx}, -1)">−</button>
              <span class="qty-value">${item.qty}</span>
              <button class="qty-btn" onclick="changeQty(${idx}, +1)">+</button>
            </div>
          </div>
          <div class="cart-item-price">${formatMoney(unitPrice * item.qty)}</div>
        </div>
      `;
        }).join('');
    }

    // Totals
    document.getElementById('cartSubtotal').textContent = formatMoney(subtotal);
    document.getElementById('cartDeliveryFee').textContent = fee > 0 ? formatMoney(fee) : 'Grátis';
    document.getElementById('cartTotal').textContent = formatMoney(total);

    // Checkout button
    document.getElementById('checkoutBtn').disabled = count === 0;
}

// ---- OPEN / CLOSE CART ----
function openCart() {
    document.getElementById('cartOverlay').classList.add('open');
    document.getElementById('cartDrawer').classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    document.getElementById('cartOverlay').classList.remove('open');
    document.getElementById('cartDrawer').classList.remove('open');
    document.body.style.overflow = '';
}

// ---- UPSELL ----
let upsellTimer = null;
function showUpsell() {
    clearTimeout(upsellTimer);
    const bebi = MENU_DATA.upsellBebidas;
    const acomp = MENU_DATA.upsellAcompanhamentos;
    const suggesting = [...bebi, ...acomp]
        .map(id => MENU_DATA.products.find(p => p.id === id))
        .filter(Boolean)
        .slice(0, 3);

    const toast = document.getElementById('upsellToast');
    document.getElementById('upsellItems').innerHTML = suggesting.map(p => `
    <div class="upsell-item" onclick="addToCart(MENU_DATA.products.find(x=>x.id===${p.id}), null); closeUpsell();">
      <div class="upsell-item-emoji">${p.emoji || '🥤'}</div>
      <div class="upsell-item-info">
        <div class="upsell-item-name">${p.name}</div>
        <div class="upsell-item-price">${formatMoney(p.price)}</div>
      </div>
    </div>
  `).join('');

    toast.classList.add('show');
    upsellTimer = setTimeout(closeUpsell, 6000);
}

function closeUpsell() {
    document.getElementById('upsellToast').classList.remove('show');
}

// ---- CHECKOUT ----
function openCheckout() {
    closeCart();
    renderOrderSummary();
    document.getElementById('checkoutOverlay').classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeCheckout() {
    document.getElementById('checkoutOverlay').classList.remove('open');
    document.body.style.overflow = '';
}

function renderOrderSummary() {
    const fee = selectedDelivery === 'delivery' ? DELIVERY_FEE : 0;
    let html = `<div class="checkout-summary-title">Resumo do pedido</div>`;
    html += cart.map(item => {
        const bordaLabel = item.borda && item.borda.id !== 'sem' ? ` <span style="color:var(--text-3)">(${item.borda.name})</span>` : '';
        const unitPrice = item.product.price + (item.borda?.extra ?? 0);
        return `
      <div class="checkout-item-row">
        <span><span class="item-qty">${item.qty}x</span> ${item.product.name}${bordaLabel}</span>
        <span>${formatMoney(unitPrice * item.qty)}</span>
      </div>
    `;
    }).join('');
    if (fee > 0) {
        html += `<div class="checkout-item-row"><span>Taxa de entrega</span><span>${formatMoney(fee)}</span></div>`;
    }
    html += `<div class="checkout-total-row"><span>Total</span><span>${formatMoney(getTotal())}</span></div>`;
    document.getElementById('orderSummary').innerHTML = html;
}

function selectDelivery(type) {
    selectedDelivery = type;
    document.getElementById('optDelivery').classList.toggle('selected', type === 'delivery');
    document.getElementById('optRetirada').classList.toggle('selected', type === 'retirada');
    document.getElementById('addressSection').style.display = type === 'delivery' ? '' : 'none';
    updateCartUI();
    renderOrderSummary();
}

function selectPayment(type) {
    selectedPayment = type;
    ['pix', 'dinheiro', 'cartao'].forEach(p => {
        document.getElementById(`pay${p.charAt(0).toUpperCase() + p.slice(1)}`).classList.toggle('selected', p === type);
    });
    document.getElementById('trocoField').classList.toggle('show', type === 'dinheiro');
}

// ---- PLACE ORDER ----
function placeOrder() {
    const nome = document.getElementById('fieldNome').value.trim();
    const telefone = document.getElementById('fieldTelefone').value.trim();

    if (!nome || !telefone) {
        alert('Por favor, preencha seu nome e telefone.');
        return;
    }
    if (!selectedPayment) {
        alert('Escolha uma forma de pagamento.');
        return;
    }

    let endereco = '';
    if (selectedDelivery === 'delivery') {
        const end = document.getElementById('fieldEndereco').value.trim();
        const num = document.getElementById('fieldNumero').value.trim();
        const bairro = document.getElementById('fieldBairro').value.trim();
        const comp = document.getElementById('fieldComplemento').value.trim();
        if (!end || !num || !bairro) {
            alert('Preencha o endereço completo.');
            return;
        }
        endereco = `${end}, ${num}${comp ? ', ' + comp : ''} - ${bairro}`;
    }

    const troco = selectedPayment === 'dinheiro'
        ? document.getElementById('fieldTroco').value.trim()
        : '';
    const obs = document.getElementById('fieldObs').value.trim();

    const orderData = {
        nomeCliente: nome,
        telefone,
        tipoEntrega: selectedDelivery,
        endereco,
        pagamento: selectedPayment,
        troco,
        observacoes: obs,
        itens: cart.map(item => ({
            nome: item.product.name,
            borda: item.borda ? item.borda.name : 'Sem borda',
            qty: item.qty,
            precoUnit: item.product.price + (item.borda?.extra ?? 0),
            total: (item.product.price + (item.borda?.extra ?? 0)) * item.qty,
        })),
        subtotal: getSubtotal(),
        taxaEntrega: selectedDelivery === 'delivery' ? DELIVERY_FEE : 0,
        total: getTotal(),
    };

    const savedOrder = DB.saveOrder(orderData);

    // Show success
    closeCheckout();
    showSuccess(savedOrder.id, selectedDelivery);

    // Clear cart
    cart = [];
    selectedPayment = null;
    updateCartUI();
    clearCheckoutForm();
}

function showSuccess(orderId, tipo) {
    document.getElementById('successOrderNum').textContent = `#${String(orderId).padStart(3, '0')}`;
    const text = tipo === 'delivery'
        ? 'Seu pedido foi recebido! Estamos preparando com carinho. Entrega estimada: 40–50 minutos. 🛵'
        : 'Seu pedido foi recebido! Prepare para retirar em aproximadamente 30 minutos. 🏠';
    document.getElementById('successText').innerHTML = text;
    document.getElementById('successOverlay').classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeSuccess() {
    document.getElementById('successOverlay').classList.remove('open');
    document.body.style.overflow = '';
}

function clearCheckoutForm() {
    ['fieldNome', 'fieldTelefone', 'fieldEndereco', 'fieldNumero', 'fieldBairro', 'fieldComplemento', 'fieldTroco', 'fieldObs']
        .forEach(id => { document.getElementById(id).value = ''; });
    selectedPayment = null;
    ['payPix', 'payDinheiro', 'payCartao'].forEach(id => {
        document.getElementById(id).classList.remove('selected');
    });
    document.getElementById('trocoField').classList.remove('show');
}

// ---- UTILS ----
function formatMoney(v) {
    return 'R$ ' + Number(v).toFixed(2).replace('.', ',');
}

function animateCartBump() {
    const btn = document.getElementById('cartBtn');
    btn.style.transform = 'scale(1.15)';
    setTimeout(() => btn.style.transform = '', 200);
}
