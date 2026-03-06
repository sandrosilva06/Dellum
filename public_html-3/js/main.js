/* ═══════════════════════════════════════
   DELLUM — UI & App Logic
   js/main.js
═══════════════════════════════════════ */

let currentProduct = null;
let selectedSize = '45x45';
let currentImageIndex = 0;

/* ── PRODUCTS ── */

function renderProducts(filter = 'all') {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  const filtered = filter === 'all' ? products : products.filter(p => p.type === filter);
  
  grid.innerHTML = filtered.map(p => `
    <article class="product-card" onclick="openModal(${p.id})" itemscope itemtype="https://schema.org/Product">
      <div class="product-image-wrap">
        <img class="product-img" src="${p.images[0]}" alt="${p.name}" loading="lazy" itemprop="image" />
        ${p.tag ? `<span class="product-badge ${p.tagType}">${p.tag}</span>` : ''}
      </div>
      <div class="product-info">
        <div class="product-stars">${p.stars}</div>
        <h3 class="product-name" itemprop="name">${p.name}</h3>
        <p class="product-desc-short">${p.shortDesc}</p>
        <div class="product-price-row">
          <span class="product-price" itemprop="price" content="${p.price}">
            €${Number(p.price).toFixed(2)}
            ${p.oldPrice ? `<span class="product-price-old">€${Number(p.oldPrice).toFixed(2)}</span>` : ''}
          </span>
          <button class="add-to-cart" onclick="event.stopPropagation(); quickAdd(${p.id})" aria-label="Adicionar ao carrinho">+</button>
        </div>
      </div>
    </article>
  `).join('');
}

function filterProducts(type, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderProducts(type);
}

/* ── MODAL ── */

function openModal(id) {
  currentProduct = products.find(p => p.id === id);
  if (!currentProduct) return;
  currentImageIndex = 0;

  renderModalGallery();
  
  document.getElementById('modalTag').textContent = currentProduct.shortDesc;
  document.getElementById('modalTitle').textContent = currentProduct.name;
  
  // Preço formatado no modal
  const priceHTML = `€${Number(currentProduct.price).toFixed(2)}${currentProduct.oldPrice ? `<span>€${Number(currentProduct.oldPrice).toFixed(2)}</span>` : ''}`;
  document.getElementById('modalPrice').innerHTML = priceHTML;
  
  document.getElementById('modalDesc').textContent = currentProduct.desc;
  document.getElementById('modalFeatures').innerHTML = currentProduct.features.map(f => `<li>${f}</li>`).join('');
  
  document.getElementById('modalBuyBtn').onclick = () => addToCart(currentProduct.id);
  document.getElementById('modalOverlay').classList.add('active');
  document.body.style.overflow = 'hidden';

  // Reset de seleção de tamanho
  document.querySelectorAll('.size-opt').forEach(b => b.classList.remove('active'));
  const defaultSizeBtn = document.querySelector('.size-opt');
  if (defaultSizeBtn) defaultSizeBtn.classList.add('active');
  selectedSize = '45x45';
}

function renderModalGallery() {
  const imgs = currentProduct.images;
  const side = document.getElementById('modalImage');
  if (!side) return;

  side.innerHTML = `
    <div class="modal-gallery">
      <img class="modal-main-img" src="${imgs[currentImageIndex]}" alt="${currentProduct.name}" />
      ${imgs.length > 1 ? `
        <div class="modal-thumbs">
          ${imgs.map((src, i) => `
            <img class="modal-thumb ${i === currentImageIndex ? 'active' : ''}"
              src="${src}" alt="${currentProduct.name} ${i + 1}"
              onclick="setModalImage(${i})" />
          `).join('')}
        </div>
      ` : ''}
    </div>
  `;
}

function setModalImage(index) {
  currentImageIndex = index;
  renderModalGallery();
}

function closeModal(e) {
  if (e.target === document.getElementById('modalOverlay')) closeModalDirect();
}

function closeModalDirect() {
  const overlay = document.getElementById('modalOverlay');
  if (overlay) overlay.classList.remove('active');
  document.body.style.overflow = '';
}

function selectSize(btn, size) {
  document.querySelectorAll('.size-opt').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  selectedSize = size;
}

/* ── TOAST ── */

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

/* ── INIT ── */
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  
  // Fechar modal ao clicar na cruz ou fora dele
  const closeBtn = document.querySelector('.modal-close');
  if (closeBtn) closeBtn.onclick = closeModalDirect;
  
  const overlay = document.getElementById('modalOverlay');
  if (overlay) overlay.onclick = closeModal;
});