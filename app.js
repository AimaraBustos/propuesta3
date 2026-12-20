const EVENTS = [
  {
    id: 1,
    title: 'AURA WORLD TOUR',
    category: 'Conciertos',
    tagLabel: 'Concierto',
    badge: 'AGOTÁNDOSE',
    badgeClass: 'status-agotandose',
    date: '14 MAR',
    month: 'Marzo',
    venue: 'Movistar Arena',
    city: 'Santiago',
    price: 35000,
    image: 'assets/event-1.jpg',
    featured: true,
    rank: 1
  },
  {
    id: 2,
    title: 'FESTIVAL DE VERANO 2027',
    category: 'Festivales',
    tagLabel: 'Festival',
    badge: 'DESTACADO',
    badgeClass: 'status-destacado',
    date: '22 MAR',
    month: 'Marzo',
    venue: 'Parque de la Ciudad',
    city: 'Santiago',
    price: 28000,
    image: 'assets/hero-1.jpg',
    featured: true,
    rank: 2
  },
  {
    id: 3,
    title: 'TEATRO: NOCHE DE GALA',
    category: 'Teatro',
    tagLabel: 'Cultura',
    badge: '',
    badgeClass: '',
    date: '04 ABR',
    month: 'Abril',
    venue: 'Teatro Municipal',
    city: 'Santiago',
    price: 18000,
    image: 'assets/event-2.jpg',
    featured: true,
    rank: 3
  },
  {
    id: 4,
    title: 'OUTDOOR ECO-TREK & CAMPING',
    category: 'Actividades',
    tagLabel: 'Actividad',
    badge: 'NUEVO',
    badgeClass: 'status-nuevo',
    date: '11 ABR',
    month: 'Abril',
    venue: 'Cajón del Maipo',
    city: 'Santiago',
    price: 15000,
    image: 'assets/event-3.jpg',
    featured: true,
    rank: 4
  },
  {
    id: 5,
    title: 'MARATÓN DE SANTIAGO 2027',
    category: 'Deportes',
    tagLabel: 'Deportes',
    badge: 'DESTACADO',
    badgeClass: 'status-destacado',
    date: '18 ABR',
    month: 'Abril',
    venue: 'Plaza de la Ciudadanía',
    city: 'Santiago',
    price: 22000,
    image: 'assets/event-3.jpg',
    featured: false
  },
  {
    id: 6,
    title: 'INDIE SUNSET SESSION',
    category: 'Conciertos',
    tagLabel: 'Concierto',
    badge: 'NUEVO',
    badgeClass: 'status-nuevo',
    date: '25 ABR',
    month: 'Abril',
    venue: 'Quinta Vergara',
    city: 'Viña del Mar',
    price: 24000,
    image: 'assets/hero-1.jpg',
    featured: false
  },
  {
    id: 7,
    title: 'CATA & JAZZ EN EL VALLE',
    category: 'Experiencias',
    tagLabel: 'Experiencia',
    badge: 'DESTACADO',
    badgeClass: 'status-destacado',
    date: '02 MAY',
    month: 'Mayo',
    venue: 'Valle de Casablanca',
    city: 'Valparaíso',
    price: 32000,
    image: 'assets/event-2.jpg',
    featured: false
  },
  {
    id: 8,
    title: 'SANTIAGO OPEN AIR 2027',
    category: 'Festivales',
    tagLabel: 'Festival',
    badge: 'AGOTÁNDOSE',
    badgeClass: 'status-agotandose',
    date: '15 MAY',
    month: 'Mayo',
    venue: 'Estadio Nacional',
    city: 'Santiago',
    price: 45000,
    image: 'assets/event-1.jpg',
    featured: false
  }
];

const state = {
  activeCategory: '',
  query: '',
  venue: '',
  month: '',
  showAll: false,
  cart: [],
  selectedEvent: null,
  selectedTierIndex: 0,
  qty: 1
};

const formatCLP = (amount) =>
  '$' + Number(amount).toLocaleString('es-CL');

// DOM refs
const eventsGrid = document.getElementById('eventsGrid');
const trendingList = document.getElementById('trendingList');
const filterStatus = document.getElementById('filterStatus');
const filterLabel = document.getElementById('filterLabel');
const resetFilterBtn = document.getElementById('resetFilterBtn');
const toggleAllEventsBtn = document.getElementById('toggleAllEventsBtn');
const cartCountEl = document.getElementById('cartCount');
const toastEl = document.getElementById('toast');

let toastTimer = null;
function showToast(message) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 3000);
}

function getFilteredEvents() {
  const hasFilters = Boolean(
    state.activeCategory || state.query || state.venue || state.month
  );

  let list = EVENTS.filter((ev) => {
    if (state.activeCategory && ev.category !== state.activeCategory) return false;
    if (state.month && ev.month !== state.month) return false;
    if (state.venue) {
      const v = state.venue.toLowerCase();
      if (!ev.venue.toLowerCase().includes(v) && !ev.city.toLowerCase().includes(v)) {
        return false;
      }
    }
    if (state.query) {
      const q = state.query.toLowerCase();
      const match =
        ev.title.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.city.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  if (!hasFilters && !state.showAll) {
    list = list.filter((ev) => ev.featured);
  }

  return { list, hasFilters };
}

function renderEvents() {
  const { list, hasFilters } = getFilteredEvents();

  if (hasFilters) {
    const parts = [
      state.activeCategory,
      state.query && `"${state.query}"`,
      state.venue,
      state.month
    ].filter(Boolean);
    filterLabel.textContent = parts.join(' • ');
    filterStatus.hidden = false;
  } else {
    filterStatus.hidden = true;
  }

  if (list.length === 0) {
    eventsGrid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align:center; padding: 36px 16px; background: #faf8fe; border: 1px dashed #d8ccf5; border-radius: 16px;">
        <p style="margin:0 0 12px; font-weight:600; color:#17122b;">No encontramos eventos con esos filtros.</p>
        <button type="button" class="btn-outline" id="emptyResetBtn">Mostrar eventos destacados</button>
      </div>
    `;
    document.getElementById('emptyResetBtn').addEventListener('click', resetFilters);
    return;
  }

  eventsGrid.innerHTML = list
    .map(
      (ev) => `
      <article class="event-card">
        <div class="event-card-top">
          <img class="event-thumb" src="${ev.image}" alt="${ev.title}" />
          <div class="event-info">
            <div class="event-badges">
              <span class="event-cat-label">${ev.tagLabel}</span>
              ${
                ev.badge
                  ? `<span class="status-badge ${ev.badgeClass}">${ev.badge}</span>`
                  : ''
              }
            </div>
            <h3 class="event-title">${ev.title}</h3>
            <p class="event-meta">${ev.date} • ${ev.venue}</p>
          </div>
        </div>
        <div class="event-card-bottom">
          <span class="event-price">Desde ${formatCLP(ev.price)}</span>
          <button type="button" class="btn-ticket" data-buy-id="${ev.id}">
            Comprar Tickets <span aria-hidden="true">↗</span>
          </button>
        </div>
      </article>
    `
    )
    .join('');

  eventsGrid.querySelectorAll('[data-buy-id]').forEach((btn) => {
    btn.addEventListener('click', () => openTicketModal(Number(btn.dataset.buyId)));
  });
}

function renderTrending() {
  const top = EVENTS.filter((ev) => ev.rank).sort((a, b) => a.rank - b.rank);
  trendingList.innerHTML = top
    .map(
      (ev) => `
      <li class="trending-item" data-buy-id="${ev.id}">
        <img src="${ev.image}" alt="${ev.title}" />
        <div class="trending-info">
          <strong>${ev.title}</strong>
          <span>${ev.tagLabel} • ${ev.venue}</span>
        </div>
        <span class="rank-pill">#${ev.rank}</span>
      </li>
    `
    )
    .join('');

  trendingList.querySelectorAll('[data-buy-id]').forEach((item) => {
    item.addEventListener('click', () => openTicketModal(Number(item.dataset.buyId)));
  });
}

function resetFilters() {
  state.activeCategory = '';
  state.query = '';
  state.venue = '';
  state.month = '';
  state.showAll = false;
  document.getElementById('heroQuery').value = '';
  document.getElementById('heroVenue').value = '';
  document.getElementById('heroDate').value = '';
  document.getElementById('heroCategory').value = '';
  document.getElementById('navSearchInput').value = '';
  toggleAllEventsBtn.textContent = 'Ver catálogo completo →';
  syncCategoryPills();
  renderEvents();
}

function syncCategoryPills() {
  document.querySelectorAll('.pill-btn').forEach((pill) => {
    pill.classList.toggle('active', pill.dataset.pill === state.activeCategory);
  });
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.classList.toggle('active', link.dataset.filterCat === state.activeCategory);
  });
}

function applyCategoryFilter(cat) {
  state.activeCategory = state.activeCategory === cat ? '' : cat;
  document.getElementById('heroCategory').value = state.activeCategory;
  syncCategoryPills();
  renderEvents();
  document.getElementById('eventos').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---------------- Ticket Modal ----------------
const ticketModal = document.getElementById('ticketModal');
const tierListEl = document.getElementById('tierList');
const qtyValueEl = document.getElementById('qtyValue');
const modalTotalEl = document.getElementById('modalTotal');

function getTiersForEvent(ev) {
  return [
    { name: 'Entrada General', desc: 'Acceso general al recinto', price: ev.price },
    { name: 'Preferencial / Platea', desc: 'Vista privilegiada + ingreso rápido', price: Math.round(ev.price * 1.45) },
    { name: 'Experiencia VIP', desc: 'Zona exclusiva + lounge y bebida', price: Math.round(ev.price * 2.1) }
  ];
}

function openTicketModal(eventId) {
  const ev = EVENTS.find((item) => item.id === eventId);
  if (!ev) return;

  state.selectedEvent = ev;
  state.selectedTierIndex = 0;
  state.qty = 1;

  document.getElementById('modalEventImg').src = ev.image;
  document.getElementById('modalEventImg').alt = ev.title;
  document.getElementById('modalEventCat').textContent = ev.tagLabel;
  document.getElementById('modalEventTitle').textContent = ev.title;
  document.getElementById('modalEventMeta').textContent = `${ev.date} • ${ev.venue}, ${ev.city}`;

  renderTiers();
  updateModalTotal();
  ticketModal.hidden = false;
}

function renderTiers() {
  const tiers = getTiersForEvent(state.selectedEvent);
  tierListEl.innerHTML = tiers
    .map(
      (tier, idx) => `
      <div class="tier-option ${idx === state.selectedTierIndex ? 'selected' : ''}" data-tier-idx="${idx}" role="button" tabindex="0">
        <div>
          <strong>${tier.name}</strong>
          <small>${tier.desc}</small>
        </div>
        <span class="tier-price">${formatCLP(tier.price)}</span>
      </div>
    `
    )
    .join('');

  tierListEl.querySelectorAll('.tier-option').forEach((el) => {
    el.addEventListener('click', () => {
      state.selectedTierIndex = Number(el.dataset.tierIdx);
      renderTiers();
      updateModalTotal();
    });
  });
}

function updateModalTotal() {
  const tiers = getTiersForEvent(state.selectedEvent);
  const price = tiers[state.selectedTierIndex].price;
  qtyValueEl.textContent = String(state.qty);
  modalTotalEl.textContent = formatCLP(price * state.qty);
}

document.getElementById('qtyMinus').addEventListener('click', () => {
  if (state.qty > 1) {
    state.qty -= 1;
    updateModalTotal();
  }
});

document.getElementById('qtyPlus').addEventListener('click', () => {
  if (state.qty < 10) {
    state.qty += 1;
    updateModalTotal();
  }
});

document.getElementById('confirmAddCartBtn').addEventListener('click', () => {
  const ev = state.selectedEvent;
  const tier = getTiersForEvent(ev)[state.selectedTierIndex];
  const existing = state.cart.find(
    (item) => item.eventId === ev.id && item.tierName === tier.name
  );

  if (existing) {
    existing.qty += state.qty;
  } else {
    state.cart.push({
      eventId: ev.id,
      title: ev.title,
      image: ev.image,
      tierName: tier.name,
      unitPrice: tier.price,
      qty: state.qty
    });
  }

  ticketModal.hidden = true;
  renderCart();
  showToast(`Agregaste ${state.qty}x ${tier.name} para ${ev.title}`);
});

// ---------------- Cart Drawer ----------------
const cartDrawer = document.getElementById('cartDrawer');
const cartItemsContainer = document.getElementById('cartItemsContainer');
const cartSubtotalEl = document.getElementById('cartSubtotal');
const cartFooter = document.getElementById('cartFooter');

function renderCart() {
  const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
  cartCountEl.textContent = String(totalCount);

  if (state.cart.length === 0) {
    cartItemsContainer.innerHTML = `<div class="cart-empty">Tu carrito está vacío. Explora los eventos destacados y elige tus entradas.</div>`;
    cartFooter.hidden = true;
    return;
  }

  cartFooter.hidden = false;
  const subtotal = state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  cartSubtotalEl.textContent = formatCLP(subtotal);

  cartItemsContainer.innerHTML = state.cart
    .map(
      (item, idx) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.title}" />
        <div class="cart-item-info">
          <strong>${item.title}</strong>
          <span>${item.qty} × ${item.tierName}</span>
          <span><strong>${formatCLP(item.unitPrice * item.qty)}</strong></span>
        </div>
        <button type="button" class="cart-remove" data-remove-idx="${idx}">Quitar</button>
      </div>
    `
    )
    .join('');

  cartItemsContainer.querySelectorAll('[data-remove-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.cart.splice(Number(btn.dataset.removeIdx), 1);
      renderCart();
    });
  });
}

document.getElementById('cartBtn').addEventListener('click', () => {
  renderCart();
  cartDrawer.hidden = false;
});

document.getElementById('closeCartBtn').addEventListener('click', () => {
  cartDrawer.hidden = true;
});

cartDrawer.addEventListener('click', (e) => {
  if (e.target === cartDrawer) cartDrawer.hidden = true;
});

document.getElementById('checkoutBtn').addEventListener('click', () => {
  state.cart = [];
  renderCart();
  cartDrawer.hidden = true;
  showToast('¡Compra confirmada! Tus tickets QR fueron enviados a tu correo.');
});

// ---------------- Info Modal (Ingresar / Publicar) ----------------
const infoModal = document.getElementById('infoModal');
const infoModalTitle = document.getElementById('infoModalTitle');
const infoModalDesc = document.getElementById('infoModalDesc');
const infoField1Label = document.getElementById('infoField1Label');
const infoField1 = document.getElementById('infoField1');
const infoField2Label = document.getElementById('infoField2Label');
const infoField2 = document.getElementById('infoField2');
const infoSubmitBtn = document.getElementById('infoSubmitBtn');
let infoMode = 'login';

function openInfoModal(mode) {
  infoMode = mode;
  if (mode === 'publish') {
    infoModalTitle.textContent = 'Publicar Evento en moment tickets';
    infoModalDesc.textContent = 'Cuéntanos sobre tu evento y nuestro equipo activará tu boletería en minutos.';
    infoField1Label.textContent = 'Nombre del evento';
    infoField1.type = 'text';
    infoField1.placeholder = 'Ej. Noche Indie Valparaíso';
    infoField2Label.textContent = 'Correo de contacto';
    infoField2.type = 'email';
    infoField2.placeholder = 'productora@correo.cl';
    infoSubmitBtn.textContent = 'Enviar solicitud';
  } else {
    infoModalTitle.textContent = 'Ingresar a moment tickets';
    infoModalDesc.textContent = 'Accede a tus entradas digitales y eventos favoritos.';
    infoField1Label.textContent = 'Correo electrónico';
    infoField1.type = 'email';
    infoField1.placeholder = 'tu@correo.cl';
    infoField2Label.textContent = 'Contraseña';
    infoField2.type = 'password';
    infoField2.placeholder = '••••••••';
    infoSubmitBtn.textContent = 'Ingresar';
  }
  infoField1.value = '';
  infoField2.value = '';
  infoModal.hidden = false;
}

document.getElementById('infoModalForm').addEventListener('submit', (e) => {
  e.preventDefault();
  infoModal.hidden = true;
  showToast(
    infoMode === 'publish'
      ? '¡Solicitud recibida! Te contactaremos muy pronto.'
      : '¡Sesión iniciada correctamente!'
  );
});

// ---------------- Event Listeners ----------------
document.querySelectorAll('[data-close-modal]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.getElementById(btn.dataset.closeModal).hidden = true;
  });
});

[ticketModal, infoModal].forEach((backdrop) => {
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) backdrop.hidden = true;
  });
});

document.getElementById('heroSearchForm').addEventListener('submit', (e) => {
  e.preventDefault();
  state.query = document.getElementById('heroQuery').value.trim();
  state.venue = document.getElementById('heroVenue').value.trim();
  state.month = document.getElementById('heroDate').value;
  state.activeCategory = document.getElementById('heroCategory').value;
  syncCategoryPills();
  renderEvents();
  document.getElementById('eventos').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

document.getElementById('navSearchInput').addEventListener('input', (e) => {
  state.query = e.target.value.trim();
  renderEvents();
});

document.querySelectorAll('.pill-btn').forEach((btn) => {
  btn.addEventListener('click', () => applyCategoryFilter(btn.dataset.pill));
});

document.querySelectorAll('[data-filter-cat]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    applyCategoryFilter(el.dataset.filterCat);
    document.getElementById('mobileNav').hidden = true;
  });
});

resetFilterBtn.addEventListener('click', resetFilters);

toggleAllEventsBtn.addEventListener('click', () => {
  state.showAll = !state.showAll;
  toggleAllEventsBtn.textContent = state.showAll
    ? 'Ver solo destacados →'
    : 'Ver catálogo completo →';
  renderEvents();
});

// Location dropdown
const locationBtn = document.getElementById('locationBtn');
const locationMenu = document.getElementById('locationMenu');
const currentCityLabel = document.getElementById('currentCityLabel');

locationBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const isHidden = locationMenu.hidden;
  locationMenu.hidden = !isHidden;
  locationBtn.setAttribute('aria-expanded', String(isHidden));
});

locationMenu.querySelectorAll('li').forEach((li) => {
  li.addEventListener('click', () => {
    locationMenu.querySelectorAll('li').forEach((item) => item.classList.remove('active'));
    li.classList.add('active');
    currentCityLabel.textContent = li.dataset.city;
    locationMenu.hidden = true;
    locationBtn.setAttribute('aria-expanded', 'false');
    showToast(`Ubicación actualizada a ${li.dataset.city}`);
  });
});

document.addEventListener('click', () => {
  locationMenu.hidden = true;
  locationBtn.setAttribute('aria-expanded', 'false');
});

// Mobile menu & modal triggers
document.getElementById('mobileMenuBtn').addEventListener('click', () => {
  const nav = document.getElementById('mobileNav');
  nav.hidden = !nav.hidden;
});

document.getElementById('loginBtn').addEventListener('click', () => openInfoModal('login'));
document.getElementById('mobileLoginBtn').addEventListener('click', () => openInfoModal('login'));
document.getElementById('publishBtn').addEventListener('click', () => openInfoModal('publish'));
document.getElementById('mobilePublishBtn').addEventListener('click', () => openInfoModal('publish'));
document.getElementById('footerPublishLink').addEventListener('click', (e) => {
  e.preventDefault();
  openInfoModal('publish');
});

// Background switcher (3 opciones)
const bgButtons = document.querySelectorAll('[data-bg-opt]');
function setBackgroundTheme(theme) {
  document.body.setAttribute('data-bg', theme);
  bgButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.bgOpt === theme);
  });
  try {
    localStorage.setItem('moment_tickets_bg_theme', theme);
  } catch (_) {}
}

bgButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    setBackgroundTheme(btn.dataset.bgOpt);
    showToast(`Fondo cambiado a: ${btn.textContent.trim()}`);
  });
});

try {
  const savedBg = localStorage.getItem('moment_tickets_bg_theme');
  if (savedBg && ['aurora', 'ritmo', 'malla'].includes(savedBg)) {
    setBackgroundTheme(savedBg);
  }
} catch (_) {}

// Init
renderEvents();
renderTrending();
renderCart();
if (window.lucide) {
  window.lucide.createIcons();
}
