import { createSeededSystem } from '../data/seedData.js';
import {
  DeliverySystemError,
  RestaurantMismatchError,
} from '../models/Exceptions.js';
import { BeverageItem, DessertItem, FoodItem } from '../models/MenuItem.js';
import { OrderStatus } from '../models/Order.js';
import { initAccessibleValidation, initDialogLightDismissFallback } from './validation.js';

const system = createSeededSystem();

const state = {
  activeView: 'browse',
  searchQuery: '',
  selectedCuisine: 'All',
  openOnly: false,
  selectedRestaurantId: 'REST-1',
  selectedCategory: 'All',
  deliveryMode: 'standard',
  scheduledSlot: 'Today, 6:30 PM - 7:00 PM',
  instructions: '',
  promoCode: '',
  redeemPoints: false,
  activeSummaryOrderId: null,
};

const el = {
  navTabs: document.querySelectorAll('.nav-tab'),
  views: {
    browse: document.getElementById('view-browse'),
    orders: document.getElementById('view-orders'),
    oop: document.getElementById('view-oop'),
  },
  headerPoints: document.getElementById('header-points'),
  headerCartCount: document.getElementById('header-cart-count'),
  ordersCountBadge: document.getElementById('orders-count-badge'),
  jumpCartBtn: document.getElementById('jump-cart-btn'),

  feedbackBanner: document.getElementById('feedback-banner'),
  feedbackIcon: document.getElementById('feedback-icon'),
  feedbackTitle: document.getElementById('feedback-title'),
  feedbackMessage: document.getElementById('feedback-message'),
  feedbackActions: document.getElementById('feedback-actions'),
  feedbackClose: document.getElementById('feedback-close'),

  bannerCustomerName: document.getElementById('banner-customer-name'),
  bannerCustomerAddress: document.getElementById('banner-customer-address'),
  openCustomerBtn: document.getElementById('open-customer-btn'),

  searchInput: document.getElementById('search-query'),
  openOnlyToggle: document.getElementById('open-only-toggle'),
  cuisineFilters: document.getElementById('cuisine-filters'),
  restaurantCountLabel: document.getElementById('restaurant-count-label'),
  restaurantGrid: document.getElementById('restaurant-grid'),

  selectedRestaurantCuisine: document.getElementById('selected-restaurant-cuisine'),
  menuHeading: document.getElementById('menu-heading'),
  selectedRestaurantMeta: document.getElementById('selected-restaurant-meta'),
  menuCategoryTabs: document.getElementById('menu-category-tabs'),
  menuGrid: document.getElementById('menu-grid'),

  checkoutSidebar: document.getElementById('checkout-sidebar'),
  clearCartBtn: document.getElementById('clear-cart-btn'),
  cartRestaurantLabel: document.getElementById('cart-restaurant-label'),
  cartList: document.getElementById('cart-list'),
  checkoutForm: document.getElementById('checkout-form'),
  scheduledSlotGroup: document.getElementById('scheduled-slot-group'),
  scheduledSlotSelect: document.getElementById('scheduled-slot'),
  instructionsInput: document.getElementById('delivery-instructions'),
  promoInput: document.getElementById('promo-code'),
  applyPromoBtn: document.getElementById('apply-promo-btn'),
  promoStatusText: document.getElementById('promo-status-text'),
  redeemPointsToggle: document.getElementById('redeem-points-toggle'),
  redeemPointsLabel: document.getElementById('redeem-points-label'),

  billSubtotal: document.getElementById('bill-subtotal'),
  billDiscount: document.getElementById('bill-discount'),
  billTax: document.getElementById('bill-tax'),
  billDeliveryMode: document.getElementById('bill-delivery-mode'),
  billDeliveryFee: document.getElementById('bill-delivery-fee'),
  billEta: document.getElementById('bill-eta'),
  billTotal: document.getElementById('bill-total'),

  ordersList: document.getElementById('orders-list'),
  oopLogList: document.getElementById('oop-log-list'),

  customerDialog: document.getElementById('customer-dialog'),
  customerForm: document.getElementById('customer-form'),
  closeCustomerDialog: document.getElementById('close-customer-dialog'),
  cancelCustomerDialog: document.getElementById('cancel-customer-dialog'),
  custName: document.getElementById('cust-name'),
  custPhone: document.getElementById('cust-phone'),
  custEmail: document.getElementById('cust-email'),
  custAddress: document.getElementById('cust-address'),

  summaryDialog: document.getElementById('summary-dialog'),
  summaryDialogBody: document.getElementById('summary-dialog-body'),
  closeSummaryDialog: document.getElementById('close-summary-dialog'),
  printSummaryBtn: document.getElementById('print-summary-btn'),
  doneSummaryBtn: document.getElementById('done-summary-btn'),
};

function formatCurrency(value) {
  return `$${Number(value).toFixed(2)}`;
}

function showFeedback(tone, title, message, actions = []) {
  const icons = { error: '⚠️', success: '✅', warning: '🟠', info: 'ℹ️' };
  el.feedbackBanner.dataset.tone = tone;
  el.feedbackIcon.textContent = icons[tone] || 'ℹ️';
  el.feedbackTitle.textContent = title;
  el.feedbackMessage.textContent = message;
  el.feedbackActions.replaceChildren();

  for (const action of actions) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-outline';
    btn.textContent = action.label;
    btn.addEventListener('click', action.onClick);
    el.feedbackActions.append(btn);
  }

  el.feedbackBanner.hidden = false;
}

function hideFeedback() {
  el.feedbackBanner.hidden = true;
}

function handleDomainError(err, retryPayload = null) {
  if (err instanceof RestaurantMismatchError && retryPayload) {
    system.logEvent('Exception Caught', `${err.name}: ${err.message}`);
    showFeedback('warning', err.name, err.message, [
      {
        label: 'Clear Cart & Add This Item',
        onClick: () => {
          system.clearCart();
          try {
            system.addToCart(retryPayload);
            hideFeedback();
            renderAll();
          } catch (innerErr) {
            handleDomainError(innerErr);
          }
        },
      },
    ]);
    renderOopLog();
    return;
  }

  if (err instanceof DeliverySystemError) {
    system.logEvent('Exception Caught', `${err.name} [${err.code}]: ${err.message}`);
    showFeedback('error', `${err.name} (${err.code})`, err.message);
    renderOopLog();
    return;
  }

  showFeedback('error', 'Unexpected Error', err?.message || 'An unexpected error occurred.');
}

function getCurrentDeliveryOption() {
  const customer = system.getActiveCustomer();
  const cartRestaurant = system.getCartRestaurant();
  const selectedRestaurant = system.getRestaurant(state.selectedRestaurantId);
  const distanceKm = (cartRestaurant || selectedRestaurant)?.distanceKm ?? 3.0;

  return system.createDeliveryOption({
    mode: state.deliveryMode,
    address: customer.defaultAddress,
    instructions: state.instructions,
    distanceKm,
    slotLabel: state.scheduledSlot,
  });
}

function switchView(viewName) {
  state.activeView = viewName;
  for (const tab of el.navTabs) {
    const active = tab.dataset.view === viewName;
    tab.classList.toggle('is-active', active);
    if (active) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  }
  for (const [key, panel] of Object.entries(el.views)) {
    panel.hidden = key !== viewName;
  }
  if (viewName === 'orders') renderOrders();
  if (viewName === 'oop') renderOopLog();
}

function renderHeaderAndCustomer() {
  const customer = system.getActiveCustomer();
  el.headerPoints.textContent = `${customer.loyaltyPoints} pts`;
  el.headerCartCount.textContent = String(system.getCartItemCount());
  el.ordersCountBadge.textContent = String(system.getAllOrders().length);

  el.bannerCustomerName.textContent = customer.name;
  el.bannerCustomerAddress.textContent = customer.defaultAddress;

  const canRedeem = customer.loyaltyPoints >= 100;
  el.redeemPointsToggle.disabled = !canRedeem;
  if (!canRedeem) {
    state.redeemPoints = false;
    el.redeemPointsToggle.checked = false;
  }
  el.redeemPointsLabel.textContent = canRedeem
    ? `Redeem 100 pts for $5.00 off (Available: ${customer.loyaltyPoints} pts)`
    : `Redeem 100 pts for $5.00 off (Need 100 pts — have ${customer.loyaltyPoints})`;
}

function renderCuisineFilters() {
  const cuisines = ['All', ...system.getCuisineSet()];
  el.cuisineFilters.replaceChildren();

  for (const cuisine of cuisines) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `filter-pill ${state.selectedCuisine === cuisine ? 'is-active' : ''}`;
    btn.textContent = cuisine;
    btn.addEventListener('click', () => {
      state.selectedCuisine = cuisine;
      renderRestaurants();
      renderCuisineFilters();
    });
    el.cuisineFilters.append(btn);
  }
}

function renderRestaurants() {
  const restaurants = system.browseRestaurants({
    query: state.searchQuery,
    cuisine: state.selectedCuisine,
    openOnly: state.openOnly,
  });

  el.restaurantCountLabel.textContent = `${restaurants.length} restaurant${restaurants.length === 1 ? '' : 's'}`;
  el.restaurantGrid.replaceChildren();

  if (restaurants.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'cart-empty';
    empty.textContent = 'No restaurants match your current filters.';
    el.restaurantGrid.append(empty);
    return;
  }

  for (const r of restaurants) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `restaurant-card ${r.id === state.selectedRestaurantId ? 'is-selected' : ''} ${r.isOpen ? '' : 'is-closed'}`;

    const top = document.createElement('div');
    top.className = 'restaurant-card-top';

    const cuisine = document.createElement('span');
    cuisine.className = 'cuisine-tag';
    cuisine.textContent = r.cuisine;

    const status = document.createElement('span');
    status.className = `status-tag ${r.isOpen ? 'open' : 'closed'}`;
    status.textContent = r.isOpen ? 'Open Now' : 'Closed';

    top.append(cuisine, status);

    const title = document.createElement('h3');
    title.textContent = r.name;

    const meta = document.createElement('div');
    meta.className = 'restaurant-meta';
    meta.textContent = `⭐ ${r.rating} (${r.reviewCount}) • ${r.distanceKm} km • ~${r.estimatedPrepMins} min`;

    card.append(top, title, meta);
    card.addEventListener('click', () => {
      state.selectedRestaurantId = r.id;
      state.selectedCategory = 'All';
      renderRestaurants();
      renderMenu();
      renderBill();
    });

    el.restaurantGrid.append(card);
  }
}

function renderMenu() {
  const restaurant = system.getRestaurant(state.selectedRestaurantId);
  el.selectedRestaurantCuisine.textContent = `${restaurant.cuisine} • ${restaurant.isOpen ? 'Accepting Orders' : 'Currently Closed'}`;
  el.menuHeading.textContent = restaurant.name;
  el.selectedRestaurantMeta.textContent = `${restaurant.address} • ${restaurant.distanceKm} km away • Prep ~${restaurant.estimatedPrepMins} mins`;

  const categories = ['All', ...restaurant.menu.getCategories()];
  el.menuCategoryTabs.replaceChildren();
  for (const cat of categories) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `filter-pill ${state.selectedCategory === cat ? 'is-active' : ''}`;
    btn.textContent = cat;
    btn.addEventListener('click', () => {
      state.selectedCategory = cat;
      renderMenu();
    });
    el.menuCategoryTabs.append(btn);
  }

  let items = restaurant.menu.filterByCategory(state.selectedCategory);
  if (state.searchQuery.trim()) {
    const q = state.searchQuery.trim().toLowerCase();
    const matched = items.filter(
      (i) => i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q)
    );
    if (matched.length > 0) items = matched;
  }

  el.menuGrid.replaceChildren();

  for (const item of items) {
    const card = document.createElement('article');
    card.className = 'menu-card';

    const badges = document.createElement('div');
    badges.className = 'menu-card-badges';

    const typeBadge = document.createElement('span');
    typeBadge.className = 'type-badge';
    typeBadge.textContent = item.getItemType();

    const polyBadge = document.createElement('span');
    polyBadge.className = 'poly-badge';
    polyBadge.textContent = item.getBadge();

    badges.append(typeBadge, polyBadge);

    const title = document.createElement('h3');
    title.textContent = item.name;

    const desc = document.createElement('p');
    desc.className = 'menu-desc';
    desc.textContent = `${item.description} (${item.calories} kcal)`;

    card.append(badges, title, desc);

    // Subclass-specific polymorphic option controls
    const optionState = {};
    const optionBox = document.createElement('div');
    optionBox.className = 'menu-option-box';

    const priceEl = document.createElement('span');
    priceEl.className = 'price-tag';
    priceEl.textContent = formatCurrency(item.calculatePrice(1, optionState));

    if (item instanceof FoodItem) {
      const label = document.createElement('label');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.addEventListener('change', () => {
        optionState.includeAddOn = cb.checked;
        priceEl.textContent = formatCurrency(item.calculatePrice(1, optionState));
      });
      label.append(cb, document.createTextNode(`Add ${item.addOnName} (+${formatCurrency(item.addOnPrice)})`));
      optionBox.append(label);
    } else if (item instanceof BeverageItem) {
      optionState.size = 'Regular';
      const row = document.createElement('div');
      row.className = 'size-toggle-row';
      for (const size of ['Regular', 'Large']) {
        const label = document.createElement('label');
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = `size-${item.id}`;
        radio.value = size;
        radio.checked = size === 'Regular';
        radio.addEventListener('change', () => {
          optionState.size = size;
          priceEl.textContent = formatCurrency(item.calculatePrice(1, optionState));
        });
        const suffix = size === 'Large' ? ` (+${formatCurrency(item.largeUpgradeFee)})` : '';
        label.append(radio, document.createTextNode(`${size}${suffix}`));
        row.append(label);
      }
      optionBox.append(row);
    } else if (item instanceof DessertItem) {
      const label = document.createElement('label');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.addEventListener('change', () => {
        optionState.giftBox = cb.checked;
        priceEl.textContent = formatCurrency(item.calculatePrice(1, optionState));
      });
      label.append(cb, document.createTextNode(`Ribbon Gift Box (+${formatCurrency(item.giftBoxFee)})`));
      optionBox.append(label);
    }

    card.append(optionBox);

    const footer = document.createElement('div');
    footer.className = 'menu-card-footer';

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = item.available ? 'btn-primary' : 'btn-unavailable';
    addBtn.textContent = item.available ? 'Add to Cart' : 'Out of Stock';
    addBtn.addEventListener('click', () => {
      const payload = {
        restaurantId: restaurant.id,
        itemId: item.id,
        quantity: 1,
        options: { ...optionState },
      };
      try {
        system.addToCart(payload);
        showFeedback('success', 'Added to Cart', `${item.name} added from ${restaurant.name}.`);
        renderHeaderAndCustomer();
        renderCart();
        renderBill();
        renderOopLog();
      } catch (err) {
        handleDomainError(err, payload);
      }
    });

    footer.append(priceEl, addBtn);
    card.append(footer);
    el.menuGrid.append(card);
  }
}

function renderCart() {
  const cartRestaurant = system.getCartRestaurant();
  const items = system.getCartItems();
  el.cartRestaurantLabel.textContent = cartRestaurant
    ? `Ordering from: ${cartRestaurant.name}`
    : 'No restaurant selected yet';

  el.cartList.replaceChildren();

  if (items.length === 0) {
    const emptyLi = document.createElement('li');
    emptyLi.className = 'cart-empty';
    emptyLi.textContent = 'Your cart is empty. Select items from a restaurant menu to start.';
    el.cartList.append(emptyLi);
    return;
  }

  for (const orderItem of items) {
    const li = document.createElement('li');
    li.className = 'cart-item';

    const info = document.createElement('div');
    info.className = 'cart-item-info';

    const title = document.createElement('span');
    title.className = 'cart-item-title';
    title.textContent = orderItem.menuItem.name;

    const optsSummary = Object.entries(orderItem.options)
      .filter(([, v]) => v && v !== 'Regular')
      .map(([k, v]) => (v === true ? k : `${k}: ${v}`))
      .join(', ');

    const meta = document.createElement('span');
    meta.className = 'cart-item-meta';
    meta.textContent = `${orderItem.menuItem.getItemType()}${optsSummary ? ` (${optsSummary})` : ''} • ${formatCurrency(orderItem.getLineTotal())}`;

    info.append(title, meta);

    const controls = document.createElement('div');
    controls.className = 'cart-item-controls';

    const decBtn = document.createElement('button');
    decBtn.type = 'button';
    decBtn.className = 'qty-btn';
    decBtn.setAttribute('aria-label', `Decrease quantity of ${orderItem.menuItem.name}`);
    decBtn.textContent = '−';
    decBtn.addEventListener('click', () => {
      try {
        system.updateCartItemQuantity(orderItem.getLineKey(), orderItem.quantity - 1);
        renderHeaderAndCustomer();
        renderCart();
        renderBill();
      } catch (err) {
        handleDomainError(err);
      }
    });

    const qtyText = document.createElement('span');
    qtyText.textContent = String(orderItem.quantity);

    const incBtn = document.createElement('button');
    incBtn.type = 'button';
    incBtn.className = 'qty-btn';
    incBtn.setAttribute('aria-label', `Increase quantity of ${orderItem.menuItem.name}`);
    incBtn.textContent = '+';
    incBtn.addEventListener('click', () => {
      try {
        system.updateCartItemQuantity(orderItem.getLineKey(), orderItem.quantity + 1);
        renderHeaderAndCustomer();
        renderCart();
        renderBill();
      } catch (err) {
        handleDomainError(err);
      }
    });

    controls.append(decBtn, qtyText, incBtn);
    li.append(info, controls);
    el.cartList.append(li);
  }
}

function renderBill() {
  try {
    const deliveryOption = getCurrentDeliveryOption();
    const preview = system.previewBill({
      deliveryOption,
      promoCode: state.promoCode,
      redeemPoints: state.redeemPoints ? 100 : 0,
    });

    el.billSubtotal.textContent = formatCurrency(preview.subtotal);
    el.billDiscount.textContent = `-${formatCurrency(preview.discount)}`;
    el.billTax.textContent = formatCurrency(preview.tax);
    el.billDeliveryMode.textContent = preview.deliveryMode;
    el.billDeliveryFee.textContent = formatCurrency(preview.deliveryFee);
    el.billEta.textContent = system.getCartItems().length ? preview.etaWindow : '—';
    el.billTotal.textContent = formatCurrency(preview.total);
    el.promoStatusText.textContent = preview.promoMessage;
  } catch (err) {
    handleDomainError(err);
  }
}

function openOrderSummaryDialog(orderId) {
  const order = system.getOrder(orderId);
  const summary = order.generateSummary();
  state.activeSummaryOrderId = orderId;

  el.summaryDialogBody.replaceChildren();

  const headerBox = document.createElement('div');
  headerBox.className = 'summary-box';
  const hOrder = document.createElement('h2');
  hOrder.textContent = `Order ${summary.orderId} • ${summary.status}`;
  const pRest = document.createElement('p');
  pRest.className = 'meta-sub';
  pRest.textContent = `${summary.restaurant.name} (${summary.restaurant.cuisine}) — ${summary.restaurant.address}`;
  const pCust = document.createElement('p');
  pCust.className = 'meta-sub';
  pCust.textContent = `Customer: ${summary.customer.name} • ${summary.customer.phone} • ${summary.customer.email}`;
  const pDel = document.createElement('p');
  pDel.className = 'meta-sub';
  pDel.textContent = `${summary.delivery.mode}: ${summary.delivery.address} (ETA: ${summary.delivery.etaWindow})`;
  headerBox.append(hOrder, pRest, pCust, pDel);

  const itemsBox = document.createElement('div');
  itemsBox.className = 'summary-box';
  const hItems = document.createElement('h2');
  hItems.textContent = 'Ordered Items';
  const ul = document.createElement('ul');
  ul.className = 'summary-items';
  for (const item of summary.items) {
    const li = document.createElement('li');
    li.className = 'summary-item-row';
    const left = document.createElement('span');
    left.textContent = `${item.quantity}x ${item.name} [${item.type}]`;
    const right = document.createElement('strong');
    right.textContent = formatCurrency(item.lineTotal);
    li.append(left, right);
    ul.append(li);
  }
  itemsBox.append(hItems, ul);

  const billBox = document.createElement('div');
  billBox.className = 'summary-box';
  const hBill = document.createElement('h2');
  hBill.textContent = 'Bill Breakdown';
  const billList = document.createElement('ul');
  billList.className = 'summary-items';

  const rows = [
    ['Subtotal', formatCurrency(summary.billing.subtotal)],
    ['Discount', `-${formatCurrency(summary.billing.discount)}`],
    ['Tax (8%)', formatCurrency(summary.billing.tax)],
    [`Delivery (${summary.delivery.mode})`, formatCurrency(summary.billing.deliveryFee)],
    ['Total Paid', formatCurrency(summary.billing.total)],
  ];
  for (const [label, val] of rows) {
    const li = document.createElement('li');
    li.className = 'summary-item-row';
    const l = document.createElement('span');
    l.textContent = label;
    const r = document.createElement('strong');
    r.textContent = val;
    li.append(l, r);
    billList.append(li);
  }
  billBox.append(hBill, billList);

  el.summaryDialogBody.append(headerBox, itemsBox, billBox);
  el.summaryDialog.showModal();
}

function renderOrders() {
  const orders = system.getAllOrders();
  el.ordersList.replaceChildren();

  if (orders.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'cart-empty';
    empty.textContent = 'No orders placed yet. Add items from a restaurant and click "Place Order".';
    el.ordersList.append(empty);
    return;
  }

  for (const order of orders) {
    const summary = order.generateSummary();
    const card = document.createElement('article');
    card.className = 'order-card';

    const head = document.createElement('div');
    head.className = 'order-card-head';

    const titleWrap = document.createElement('div');
    const h3 = document.createElement('h3');
    h3.style.margin = '0';
    h3.textContent = `${summary.orderId} — ${summary.restaurant.name}`;
    const sub = document.createElement('p');
    sub.className = 'meta-sub';
    sub.textContent = `${summary.items.length} item line(s) • Total ${formatCurrency(summary.billing.total)} • ${summary.delivery.mode}`;
    titleWrap.append(h3, sub);

    const statusPill = document.createElement('span');
    statusPill.className = 'order-status-pill';
    statusPill.dataset.status = summary.status;
    statusPill.textContent = summary.status;

    head.append(titleWrap, statusPill);

    const eta = document.createElement('p');
    eta.className = 'meta-sub';
    eta.textContent = `Delivering to: ${summary.delivery.address} (${summary.delivery.etaWindow})`;

    const actions = document.createElement('div');
    actions.className = 'order-actions';

    const summaryBtn = document.createElement('button');
    summaryBtn.type = 'button';
    summaryBtn.className = 'btn-secondary';
    summaryBtn.textContent = 'View Summary';
    summaryBtn.addEventListener('click', () => openOrderSummaryDialog(order.orderId));

    const advanceBtn = document.createElement('button');
    advanceBtn.type = 'button';
    advanceBtn.className = 'btn-primary';
    advanceBtn.textContent = 'Advance Status';
    advanceBtn.addEventListener('click', () => {
      try {
        system.advanceOrderStatus(order.orderId);
        showFeedback('success', 'Status Updated', `${order.orderId} is now "${order.status}".`);
        renderOrders();
        renderOopLog();
      } catch (err) {
        handleDomainError(err);
      }
    });

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn-outline';
    cancelBtn.textContent = 'Cancel Order';
    cancelBtn.addEventListener('click', () => {
      try {
        system.cancelOrder(order.orderId);
        showFeedback('warning', 'Order Cancelled', `${order.orderId} has been cancelled.`);
        renderOrders();
        renderOopLog();
      } catch (err) {
        handleDomainError(err);
      }
    });

    actions.append(summaryBtn, advanceBtn, cancelBtn);
    card.append(head, eta, actions);
    el.ordersList.append(card);
  }
}

function renderOopLog() {
  const logs = system.getOopLog();
  el.oopLogList.replaceChildren();

  for (const entry of logs) {
    const li = document.createElement('li');
    li.className = 'oop-log-entry';

    const time = document.createElement('span');
    time.className = 'meta-sub';
    time.textContent = `[${entry.timestamp}]`;

    const concept = document.createElement('span');
    concept.className = 'log-concept';
    concept.textContent = entry.concept;

    const detail = document.createElement('span');
    detail.textContent = entry.detail;

    li.append(time, concept, detail);
    el.oopLogList.append(li);
  }
}

function renderAll() {
  renderHeaderAndCustomer();
  renderCuisineFilters();
  renderRestaurants();
  renderMenu();
  renderCart();
  renderBill();
  renderOrders();
  renderOopLog();
}

function wireEvents() {
  const { syncControl } = initAccessibleValidation(document);
  initDialogLightDismissFallback();

  for (const tab of el.navTabs) {
    tab.addEventListener('click', () => switchView(tab.dataset.view));
  }

  el.jumpCartBtn.addEventListener('click', () => {
    el.checkoutSidebar.scrollIntoView({ behavior: 'smooth' });
  });

  el.feedbackClose.addEventListener('click', hideFeedback);

  el.searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderRestaurants();
    renderMenu();
  });

  el.openOnlyToggle.addEventListener('change', (e) => {
    state.openOnly = e.target.checked;
    renderRestaurants();
  });

  el.clearCartBtn.addEventListener('click', () => {
    system.clearCart();
    renderHeaderAndCustomer();
    renderCart();
    renderBill();
    renderOopLog();
  });

  el.checkoutForm.addEventListener('change', (e) => {
    if (e.target.name === 'deliveryMode') {
      state.deliveryMode = e.target.value;
      el.scheduledSlotGroup.hidden = state.deliveryMode !== 'scheduled';
      system.logEvent('Polymorphism', `Switched DeliveryOption strategy to "${state.deliveryMode}"`);
      renderBill();
      renderOopLog();
    } else if (e.target.id === 'scheduled-slot') {
      state.scheduledSlot = e.target.value;
      renderBill();
    } else if (e.target.id === 'redeem-points-toggle') {
      state.redeemPoints = e.target.checked;
      renderBill();
    }
  });

  el.instructionsInput.addEventListener('input', (e) => {
    state.instructions = e.target.value;
  });

  el.applyPromoBtn.addEventListener('click', () => {
    state.promoCode = el.promoInput.value;
    renderBill();
  });

  el.checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      const deliveryOption = getCurrentDeliveryOption();
      const order = system.placeOrder({
        deliveryOption,
        promoCode: state.promoCode,
        redeemPoints: state.redeemPoints ? 100 : 0,
      });
      state.redeemPoints = false;
      el.redeemPointsToggle.checked = false;
      showFeedback('success', 'Order Placed!', `Order ${order.orderId} confirmed. Total bill: ${formatCurrency(order.calculateTotalBill())}.`);
      renderAll();
      openOrderSummaryDialog(order.orderId);
    } catch (err) {
      handleDomainError(err);
    }
  });

  // Customer Dialog
  el.openCustomerBtn.addEventListener('click', () => {
    const c = system.getActiveCustomer();
    el.custName.value = c.name;
    el.custPhone.value = c.phone;
    el.custEmail.value = c.email;
    el.custAddress.value = c.defaultAddress;
    for (const field of [el.custName, el.custPhone, el.custEmail, el.custAddress]) {
      syncControl(field);
    }
    el.customerDialog.showModal();
  });

  const closeCustModal = () => el.customerDialog.close();
  el.closeCustomerDialog.addEventListener('click', closeCustModal);
  el.cancelCustomerDialog.addEventListener('click', closeCustModal);

  el.customerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!el.customerForm.checkValidity()) {
      const firstInvalid = el.customerForm.querySelector(':invalid');
      firstInvalid?.focus();
      return;
    }
    try {
      system.updateActiveCustomer({
        name: el.custName.value,
        phone: el.custPhone.value,
        email: el.custEmail.value,
        defaultAddress: el.custAddress.value,
      });
      el.customerDialog.close();
      showFeedback('success', 'Customer Updated', 'Customer & delivery details saved.');
      renderHeaderAndCustomer();
      renderBill();
      renderOopLog();
    } catch (err) {
      handleDomainError(err);
    }
  });

  // Summary Dialog
  el.closeSummaryDialog.addEventListener('click', () => el.summaryDialog.close());
  el.printSummaryBtn.addEventListener('click', () => window.print());
  el.doneSummaryBtn.addEventListener('click', () => {
    el.summaryDialog.close();
    switchView('orders');
  });

  // Live Exception Demo Buttons in OOP Inspector
  for (const btn of document.querySelectorAll('[data-demo-error]')) {
    btn.addEventListener('click', () => {
      const kind = btn.dataset.demoError;
      try {
        if (kind === 'empty') {
          system.clearCart();
          system.placeOrder({ deliveryOption: getCurrentDeliveryOption() });
        } else if (kind === 'closed') {
          system.addToCart({ restaurantId: 'REST-5', itemId: 'F-501', quantity: 1 });
        } else if (kind === 'unavailable') {
          system.addToCart({ restaurantId: 'REST-2', itemId: 'F-203', quantity: 1 });
        } else if (kind === 'validation') {
          system.updateActiveCustomer({
            name: 'A',
            phone: '123',
            email: 'bad-email',
            defaultAddress: 'no',
          });
        } else if (kind === 'transition') {
          const existing = system.getAllOrders()[0];
          if (existing) {
            existing.updateStatus(OrderStatus.PLACED, 'Invalid backward jump');
          } else {
            throw new DeliverySystemError(
              'Place at least one order first, or cancel a Delivered order to see InvalidOrderTransitionError.',
              'DEMO_HINT'
            );
          }
        }
      } catch (err) {
        handleDomainError(err);
      }
    });
  }
}

wireEvents();
renderAll();
