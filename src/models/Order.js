import {
  EmptyOrderError,
  InvalidOrderTransitionError,
  RestaurantClosedError,
  ValidationError,
} from './Exceptions.js';
import { Customer } from './Customer.js';
import { Restaurant } from './Restaurant.js';
import { DeliveryOption } from './DeliveryDetails.js';
import { OrderItem } from './OrderItem.js';

export const OrderStatus = Object.freeze({
  PLACED: 'Placed',
  CONFIRMED: 'Confirmed',
  PREPARING: 'Preparing',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
});

const VALID_TRANSITIONS = Object.freeze({
  [OrderStatus.PLACED]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
  [OrderStatus.CONFIRMED]: [OrderStatus.PREPARING, OrderStatus.CANCELLED],
  [OrderStatus.PREPARING]: [OrderStatus.OUT_FOR_DELIVERY, OrderStatus.CANCELLED],
  [OrderStatus.OUT_FOR_DELIVERY]: [OrderStatus.DELIVERED],
  [OrderStatus.DELIVERED]: [],
  [OrderStatus.CANCELLED]: [],
});

/**
 * Order class managing line items (Map collection), bill calculation,
 * status lifecycle transitions, and order summary generation.
 */
export class Order {
  static TAX_RATE = 0.08;

  #orderId;
  #customer;
  #restaurant;
  #items;
  #deliveryDetails;
  #status;
  #statusHistory;
  #promoCode;
  #discountAmount;
  #createdAt;

  /**
   * @param {{
   *   orderId: string,
   *   customer: Customer,
   *   restaurant: Restaurant,
   *   items: OrderItem[],
   *   deliveryDetails: DeliveryOption,
   *   promoCode?: string,
   *   discountAmount?: number
   * }} params
   */
  constructor({
    orderId,
    customer,
    restaurant,
    items,
    deliveryDetails,
    promoCode = '',
    discountAmount = 0,
  }) {
    if (!orderId) {
      throw new ValidationError('Order ID is required.', 'orderId');
    }
    if (!(customer instanceof Customer)) {
      throw new ValidationError('Valid Customer object is required.', 'customer');
    }
    if (!(restaurant instanceof Restaurant)) {
      throw new ValidationError('Valid Restaurant object is required.', 'restaurant');
    }
    if (!restaurant.isOpen) {
      throw new RestaurantClosedError(restaurant.name);
    }
    if (!Array.isArray(items) || items.length === 0) {
      throw new EmptyOrderError();
    }
    if (!(deliveryDetails instanceof DeliveryOption)) {
      throw new ValidationError('Valid DeliveryOption is required.', 'deliveryDetails');
    }

    this.#orderId = orderId;
    this.#customer = customer;
    this.#restaurant = restaurant;
    this.#items = new Map();
    for (const orderItem of items) {
      if (!(orderItem instanceof OrderItem)) {
        throw new ValidationError('All items must be OrderItem instances.', 'items');
      }
      this.#items.set(orderItem.getLineKey(), orderItem);
    }
    this.#deliveryDetails = deliveryDetails;
    this.#promoCode = (promoCode || '').trim().toUpperCase();
    this.#discountAmount = Number(Math.max(0, discountAmount).toFixed(2));
    this.#status = OrderStatus.PLACED;
    this.#createdAt = new Date();
    this.#statusHistory = [
      {
        status: OrderStatus.PLACED,
        timestamp: this.#createdAt.toISOString(),
        note: 'Order received by system',
      },
    ];
  }

  get orderId() {
    return this.#orderId;
  }

  get customer() {
    return this.#customer;
  }

  get restaurant() {
    return this.#restaurant;
  }

  get deliveryDetails() {
    return this.#deliveryDetails;
  }

  get status() {
    return this.#status;
  }

  get promoCode() {
    return this.#promoCode;
  }

  get createdAt() {
    return this.#createdAt;
  }

  get statusHistory() {
    return this.#statusHistory.map((entry) => ({ ...entry }));
  }

  /**
   * @returns {OrderItem[]}
   */
  getItems() {
    return Array.from(this.#items.values());
  }

  calculateSubtotal() {
    let sum = 0;
    for (const item of this.#items.values()) {
      sum += item.getLineTotal();
    }
    return Number(sum.toFixed(2));
  }

  calculateDiscount() {
    const subtotal = this.calculateSubtotal();
    let promoDiscount = 0;
    if (this.#promoCode === 'SAVE10') {
      promoDiscount = subtotal * 0.1;
    } else if (this.#promoCode === 'FEAST5' && subtotal >= 25) {
      promoDiscount = 5;
    }
    const combined = promoDiscount + this.#discountAmount;
    return Number(Math.min(subtotal, combined).toFixed(2));
  }

  calculateTax() {
    const taxable = Math.max(0, this.calculateSubtotal() - this.calculateDiscount());
    return Number((taxable * Order.TAX_RATE).toFixed(2));
  }

  calculateDeliveryFee() {
    return this.#deliveryDetails.calculateFee(this.calculateSubtotal());
  }

  calculateTotalBill() {
    const subtotal = this.calculateSubtotal();
    const discount = this.calculateDiscount();
    const tax = this.calculateTax();
    const deliveryFee = this.calculateDeliveryFee();
    return Number((subtotal - discount + tax + deliveryFee).toFixed(2));
  }

  /**
   * Transitions order to a valid next status.
   * @param {string} nextStatus
   * @param {string} [note='']
   */
  updateStatus(nextStatus, note = '') {
    const allowed = VALID_TRANSITIONS[this.#status] || [];
    if (!allowed.includes(nextStatus)) {
      throw new InvalidOrderTransitionError(this.#status, nextStatus);
    }
    this.#status = nextStatus;
    this.#statusHistory.push({
      status: nextStatus,
      timestamp: new Date().toISOString(),
      note: note || `Status updated to ${nextStatus}`,
    });
  }

  /**
   * Advances order along the happy-path lifecycle.
   * @returns {string} New status.
   */
  advanceStatus() {
    const allowed = VALID_TRANSITIONS[this.#status] || [];
    const next = allowed.find((s) => s !== OrderStatus.CANCELLED);
    if (!next) {
      throw new InvalidOrderTransitionError(this.#status, 'Next Stage');
    }
    this.updateStatus(next);
    return next;
  }

  cancel(reason = 'Cancelled by customer') {
    this.updateStatus(OrderStatus.CANCELLED, reason);
  }

  /**
   * Generates a complete structured Order Summary object & formatted text receipt.
   */
  generateSummary() {
    const subtotal = this.calculateSubtotal();
    const discount = this.calculateDiscount();
    const tax = this.calculateTax();
    const deliveryFee = this.calculateDeliveryFee();
    const total = this.calculateTotalBill();

    return {
      orderId: this.#orderId,
      createdAt: this.#createdAt.toISOString(),
      status: this.#status,
      statusHistory: this.statusHistory,
      customer: this.#customer.toJSON(),
      restaurant: {
        id: this.#restaurant.id,
        name: this.#restaurant.name,
        cuisine: this.#restaurant.cuisine,
        address: this.#restaurant.address,
      },
      items: this.getItems().map((item) => item.toJSON()),
      delivery: this.#deliveryDetails.toJSON(subtotal, this.#restaurant.estimatedPrepMins),
      billing: {
        subtotal,
        promoCode: this.#promoCode || null,
        discount,
        taxRate: Order.TAX_RATE,
        tax,
        deliveryFee,
        total,
      },
    };
  }
}
