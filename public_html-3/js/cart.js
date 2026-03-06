/* ═══════════════════════════════════════
   DELLUM — Cart Logic
   js/cart.js
═══════════════════════════════════════ */
let cart = [];
const shippingFee = SHIPPING_FIXED_FEE;

function addToCart(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  const existing = cart.find(c => c.id === id && c.size === selectedSize);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...p, qty: 1, size: selectedSize });
  }
  updateCart();
  closeModalDirect();
  showToast(`${p.name} adicionado ao carrinho`);
}

function quickAdd(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  const existing = cart.find(c => c.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...p, qty: 1, size: '45x45' });
  }
  updateCart();
  showToast(`${p.name} adicionado`);
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  updateCart();
}

function updateCart() {
  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const shipping = cart.length > 0 ? shippingFee : 0;
  const totalFinal = subtotal + shipping;

  const elSubtotal = document.getElementById('cartSubtotal');
  const elShipping = document.getElementById('cartShipping');
  const elTotal    = document.getElementById('cartTotal');
  const elCount    = document.getElementById('cartCount');

  if (elSubtotal) elSubtotal.textContent = '€' + subtotal.toFixed(2);
  if (elShipping) elShipping.textContent = '€' + shipping.toFixed(2);
  if (elTotal)    elTotal.textContent    = '€' + totalFinal.toFixed(2);
  if (elCount)    elCount.textContent    = cart.reduce((s, c) => s + c.qty, 0);

  renderCart();
}

function renderCart() {
  const el = document.getElementById('cartItems');
  if (!el) return;
  if (cart.length === 0) {
    el.innerHTML = `
      <div class="cart-empty">
        <span class="cart-empty-icon">◇</span>
        <p class="cart-empty-txt">O carrinho está vazio</p>
      </div>`;
    return;
  }
  el.innerHTML = cart.map(c => `
    <div class="cart-item">
      <div class="cart-item-img">
        <img src="${c.images[0]}" alt="${c.name}" style="width:72px;height:72px;object-fit:cover;" />
      </div>
      <div>
        <div class="cart-item-name">${c.name}</div>
        <div class="cart-item-size">${c.size} · Qtd: ${c.qty}</div>
        <button class="cart-item-remove" onclick="removeFromCart(${c.id})">Remover</button>
      </div>
      <div class="cart-item-price">€${(c.price * c.qty).toFixed(2)}</div>
    </div>
  `).join('');
}

function openCart() {
  document.getElementById('cartSidebar').classList.add('open');
  document.getElementById('cartOverlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartSidebar').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('active');
  document.body.style.overflow = '';
}

async function goCheckout() {
  if (cart.length === 0) {
    showToast('O carrinho está vazio');
    return;
  }

  showToast('A preparar pagamento seguro...');

  // Desativar botão para evitar cliques duplos
  const btn = document.querySelector('.checkout-btn');
  if (btn) btn.disabled = true;

  try {
    const response = await fetch(`${BACKEND_URL}/create-checkout-session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: cart.map(c => ({
          name:  c.name,
          price: c.price,
          qty:   c.qty,
          size:  c.size,
        }))
      })
    });

    const data = await response.json();

    if (data.url) {
      window.location.href = data.url; // redirecionar para Stripe Checkout
    } else {
      throw new Error(data.error || 'Erro desconhecido');
    }
  } catch (err) {
    console.error('Erro no checkout:', err);
    showToast('Erro ao iniciar pagamento. Tenta novamente.');
    if (btn) btn.disabled = false;
  }
}
