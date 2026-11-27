import {
  EmptyOrderError,
  EntityNotFoundError,
  MenuItemUnavailableError,
  RestaurantClosedError,
  RestaurantMismatchError,
  ValidationError,
} from './Exceptions.js';
import { Customer } from './Customer.js';
import { Restaurant } from './Restaurant.js';
import { OrderItem } from './OrderItem.js';
import { Order } from './Order.js';
import {
  DeliveryOption,
  ExpressDelivery,
  ScheduledDelivery,
  SelfPickup,
  StandardDelivery,
} from './DeliveryDetails.js';

/**
 * Central facade coordinating customers, restaurants, shopping cart,
 * delivery strategies, orders, and OOP execution logs.
 */
export class FoodDeliverySystem {
  #restaurants;
  #customers;
  #orders;
  #cartRestaurantId;
  #cartItems;
  #activeCustomerId;
  #orderCounter;
  #oopLog;

  constructor() {
    this.#restaurants = new Map();
    this.#customers = new Map();
    this.#orders = new Map();
    this.#cartRestaurantId = null;
    this.#cartItems = new Map();
    this.#activeCustomerId = null;
    this.#orderCounter = 1001;
    this.#oopLog = [];
  }

  /**
   * Records a human-readable OOP trace event for educational inspection.
   * @param {string} concept
   * @param {string} detail
   */
  logEvent(concept, detail) {
    this.#oopLog.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString(),
      concept,
      detail,
    });
    if (this.#oopLog.length > 40) {
      this.#oopLog.length = 40;
    }
  }

  getOopLog() {
    return [...this.#oopLog];
  }

  /**
   * @param {Restaurant} restaurant
   */
  registerRestaurant(restaurant) {
    if (!(restaurant instanceof Restaurant)) {
      throw new ValidationError('Must register a Restaurant instance.', 'restaurant');
    }
    this.#restaurants.set(restaurant.id, restaurant);
  }

  /**
   * @param {Customer} customer
   */
  registerCustomer(customer) {
    if (!(customer instanceof Customer)) {
      throw new ValidationError('Must register a Customer instance.', 'customer');
    }
    this.#customers.set(customer.id, customer);
    if (!this.#activeCustomerId) {
      this.#activeCustomerId = customer.id;
    }
  }

  getActiveCustomer() {
    if (!this.#activeCustomerId) {
      throw new EntityNotFoundError('Customer', 'active');
    }
    return this.#customers.get(this.#activeCustomerId);
  }

  /**
   * Updates active customer details via encapsulated setters.
   * @param {{ name: string, phone: string, email: string, defaultAddress: string }} details
   */
  updateActiveCustomer(details) {
    const customer = this.getActiveCustomer();
    customer.name = details.name;
    customer.phone = details.phone;
    customer.email = details.email;
    customer.defaultAddress = details.defaultAddress;
    this.logEvent('Encapsulation', `Validated & updated Customer(${customer.id}) profile via setters`);
    return customer;
  }

  getAllRestaurants() {
    return Array.from(this.#restaurants.values());
  }

  /**
   * @param {{ query?: string, cuisine?: string, openOnly?: boolean }} filters
   * @returns {Restaurant[]}
   */
  browseRestaurants({ query = '', cuisine = 'All', openOnly = false } = {}) {
    const q = query.trim().toLowerCase();
    return this.getAllRestaurants().filter((r) => {
      if (openOnly && !r.isOpen) return false;
      if (cuisine && cuisine !== 'All' && r.cuisine !== cuisine) return false;
      if (!q) return true;
      const matchesRestaurant =
        r.name.toLowerCase().includes(q) ||
        r.cuisine.toLowerCase().includes(q);
      const matchesMenu = r.menu.searchItems(q).length > 0;
      return matchesRestaurant || matchesMenu;
    });
  }

  getCuisineSet() {
    const cuisines = new Set();
    for (const r of this.#restaurants.values()) {
      cuisines.add(r.cuisine);
    }
    return Array.from(cuisines);
  }

  /**
   * @param {string} restaurantId
   * @returns {Restaurant}
   */
  getRestaurant(restaurantId) {
    const restaurant = this.#restaurants.get(restaurantId);
    if (!restaurant) {
      throw new EntityNotFoundError('Restaurant', restaurantId);
    }
    return restaurant;
  }

  getCartRestaurant() {
    return this.#cartRestaurantId ? this.getRestaurant(this.#cartRestaurantId) : null;
  }

  getCartItems() {
    return Array.from(this.#cartItems.values());
  }

  getCartItemCount() {
    let count = 0;
    for (const item of this.#cartItems.values()) {
      count += item.quantity;
    }
    return count;
  }

  clearCart() {
    this.#cartItems.clear();
    this.#cartRestaurantId = null;
    this.logEvent('Collections', 'Cleared cart Map collection');
  }

  /**
   * Adds a menu item to the cart with strict domain validations.
   * @param {{ restaurantId: string, itemId: string, quantity?: number, options?: object, specialNote?: string }} params
   */
  addToCart({ restaurantId, itemId, quantity = 1, options = {}, specialNote = '' }) {
    const restaurant = this.getRestaurant(restaurantId);
    if (!restaurant.isOpen) {
      throw new RestaurantClosedError(restaurant.name);
    }

    const menuItem = restaurant.menu.getItem(itemId);
    if (!menuItem.available) {
      throw new MenuItemUnavailableError(menuItem.name);
    }

    if (this.#cartRestaurantId && this.#cartRestaurantId !== restaurantId) {
      const current = this.getRestaurant(this.#cartRestaurantId);
      throw new RestaurantMismatchError(current.name, restaurant.name);
    }

    const candidate = new OrderItem({ menuItem, quantity, options, specialNote });
    const key = candidate.getLineKey();

    if (this.#cartItems.has(key)) {
      const existing = this.#cartItems.get(key);
      existing.quantity += quantity;
      this.logEvent(
        'Polymorphism',
        `${menuItem.constructor.name}.calculatePrice(${existing.quantity}) = $${existing.getLineTotal().toFixed(2)}`
      );
    } else {
      this.#cartItems.set(key, candidate);
      this.#cartRestaurantId = restaurantId;
      this.logEvent(
        'Objects & Polymorphism',
        `Added ${menuItem.constructor.name}("${menuItem.name}") -> $${candidate.getLineTotal().toFixed(2)}`
      );
    }

    return this.getCartItems();
  }

  /**
   * Updates quantity of an existing cart line. Removes if delta drops to 0.
   * @param {string} lineKey
   * @param {number} newQuantity
   */
  updateCartItemQuantity(lineKey, newQuantity) {
    const item = this.#cartItems.get(lineKey);
    if (!item) {
      throw new EntityNotFoundError('CartItem', lineKey);
    }
    if (newQuantity <= 0) {
      this.#cartItems.delete(lineKey);
      if (this.#cartItems.size === 0) {
        this.#cartRestaurantId = null;
      }
      return;
    }
    item.quantity = newQuantity;
    this.logEvent(
      'Polymorphism',
      `Updated ${item.menuItem.name} x${newQuantity} -> $${item.getLineTotal().toFixed(2)}`
    );
  }

  /**
   * Factory helper demonstrating polymorphic DeliveryOption instantiation.
   * @param {{ mode: 'standard' | 'express' | 'scheduled' | 'pickup', address: string, instructions?: string, distanceKm?: number, slotLabel?: string }} params
   * @returns {DeliveryOption}
   */
  createDeliveryOption({ mode, address, instructions = '', distanceKm = 3.0, slotLabel }) {
    switch (mode) {
      case 'express':
        return new ExpressDelivery({ address, instructions, distanceKm });
      case 'scheduled':
        return new ScheduledDelivery({ address, instructions, distanceKm, slotLabel });
      case 'pickup':
        return new SelfPickup({ address: address || 'Restaurant Pickup Counter', instructions, distanceKm: 0 });
      case 'standard':
      default:
        return new StandardDelivery({ address, instructions, distanceKm });
    }
  }

  /**
   * Calculates live cart bill preview without placing the order yet.
   * @param {{ deliveryOption: DeliveryOption, promoCode?: string, redeemPoints?: number }} params
   */
  previewBill({ deliveryOption, promoCode = '', redeemPoints = 0 }) {
    const items = this.getCartItems();
    const subtotal = Number(
      items.reduce((acc, item) => acc + item.getLineTotal(), 0).toFixed(2)
    );
    const normalizedPromo = (promoCode || '').trim().toUpperCase();
    let promoDiscount = 0;
    let promoValid = false;
    let promoMessage = '';

    if (normalizedPromo === 'SAVE10') {
      promoDiscount = subtotal * 0.1;
      promoValid = true;
      promoMessage = '10% off applied (SAVE10)';
    } else if (normalizedPromo === 'FEAST5') {
      if (subtotal >= 25) {
        promoDiscount = 5;
        promoValid = true;
        promoMessage = '$5.00 off orders $25+ (FEAST5)';
      } else if (subtotal > 0) {
        promoMessage = 'FEAST5 requires $25.00 minimum subtotal';
      }
    } else if (normalizedPromo) {
      promoMessage = 'Unknown code. Try SAVE10 or FEAST5';
    }

    const pointsDiscount = redeemPoints > 0 ? Number((redeemPoints / 20).toFixed(2)) : 0;
    const discount = Number(Math.min(subtotal, promoDiscount + pointsDiscount).toFixed(2));
    const taxable = Math.max(0, subtotal - discount);
    const tax = Number((taxable * Order.TAX_RATE).toFixed(2));
    const deliveryFee = items.length > 0 ? deliveryOption.calculateFee(subtotal) : 0;
    const total = Number((subtotal - discount + tax + deliveryFee).toFixed(2));
    const restaurant = this.getCartRestaurant();
    const etaWindow = deliveryOption.getEstimatedWindow(restaurant?.estimatedPrepMins ?? 20);

    return {
      subtotal,
      discount,
      tax,
      deliveryFee,
      total,
      etaWindow,
      promoValid,
      promoMessage,
      deliveryMode: deliveryOption.getModeName(),
    };
  }

  /**
   * Places an order, updates customer loyalty points, clears cart, and returns the Order.
   * @param {{ deliveryOption: DeliveryOption, promoCode?: string, redeemPoints?: number }} params
   * @returns {Order}
   */
  placeOrder({ deliveryOption, promoCode = '', redeemPoints = 0 }) {
    if (this.#cartItems.size === 0 || !this.#cartRestaurantId) {
      throw new EmptyOrderError();
    }

    const customer = this.getActiveCustomer();
    const restaurant = this.getRestaurant(this.#cartRestaurantId);

    let pointsDiscount = 0;
    if (redeemPoints > 0) {
      pointsDiscount = customer.redeemLoyaltyPoints(redeemPoints);
    }

    const orderId = `ORD-${this.#orderCounter++}`;
    const order = new Order({
      orderId,
      customer,
      restaurant,
      items: this.getCartItems(),
      deliveryDetails: deliveryOption,
      promoCode,
      discountAmount: pointsDiscount,
    });

    this.#orders.set(order.orderId, order);
    customer.recordOrder(order.orderId);
    const earnedPoints = Math.floor(order.calculateTotalBill());
    customer.addLoyaltyPoints(earnedPoints);

    this.logEvent(
      'Order & Billing',
      `Created ${order.orderId} (${deliveryOption.getModeName()}) • Total $${order.calculateTotalBill().toFixed(2)} • +${earnedPoints} pts`
    );

    this.clearCart();
    return order;
  }

  /**
   * @param {string} orderId
   * @returns {Order}
   */
  getOrder(orderId) {
    const order = this.#orders.get(orderId);
    if (!order) {
      throw new EntityNotFoundError('Order', orderId);
    }
    return order;
  }

  getAllOrders() {
    return Array.from(this.#orders.values()).reverse();
  }

  advanceOrderStatus(orderId) {
    const order = this.getOrder(orderId);
    const next = order.advanceStatus();
    this.logEvent('State Transition', `${orderId} moved to "${next}"`);
    return order;
  }

  cancelOrder(orderId, reason) {
    const order = this.getOrder(orderId);
    order.cancel(reason);
    this.logEvent('State Transition', `${orderId} cancelled`);
    return order;
  }
}
