import { Person } from './Person.js';
import { ValidationError } from './Exceptions.js';

/**
 * Customer class inheriting from Person.
 * Demonstrates inheritance, encapsulation, and collection management (order IDs).
 */
export class Customer extends Person {
  #defaultAddress;
  #loyaltyPoints;
  #orderIds;

  /**
   * @param {{ id: string, name: string, phone: string, email: string, defaultAddress: string, loyaltyPoints?: number }} params
   */
  constructor({ id, name, phone, email, defaultAddress, loyaltyPoints = 0 }) {
    super({ id, name, phone, email });
    this.defaultAddress = defaultAddress;
    if (typeof loyaltyPoints !== 'number' || loyaltyPoints < 0) {
      throw new ValidationError('Loyalty points cannot be negative.', 'loyaltyPoints');
    }
    this.#loyaltyPoints = Math.floor(loyaltyPoints);
    this.#orderIds = [];
  }

  get defaultAddress() {
    return this.#defaultAddress;
  }

  set defaultAddress(value) {
    if (typeof value !== 'string' || value.trim().length < 5) {
      throw new ValidationError('Delivery address must be at least 5 characters long.', 'defaultAddress');
    }
    this.#defaultAddress = value.trim();
  }

  get loyaltyPoints() {
    return this.#loyaltyPoints;
  }

  get orderIds() {
    return [...this.#orderIds];
  }

  /**
   * @param {string} orderId
   */
  recordOrder(orderId) {
    if (!orderId) {
      throw new ValidationError('Order ID is required.', 'orderId');
    }
    this.#orderIds.unshift(orderId);
  }

  /**
   * @param {number} points
   */
  addLoyaltyPoints(points) {
    if (typeof points !== 'number' || points < 0) {
      throw new ValidationError('Points to add must be non-negative.', 'loyaltyPoints');
    }
    this.#loyaltyPoints += Math.floor(points);
  }

  /**
   * @param {number} points
   * @returns {number} Dollar discount redeemed ($1 per 20 points).
   */
  redeemLoyaltyPoints(points) {
    if (typeof points !== 'number' || points <= 0 || points > this.#loyaltyPoints) {
      throw new ValidationError('Insufficient loyalty points to redeem.', 'loyaltyPoints');
    }
    const redeemable = Math.floor(points);
    this.#loyaltyPoints -= redeemable;
    return Number((redeemable / 20).toFixed(2));
  }

  toJSON() {
    return {
      ...super.toJSON(),
      defaultAddress: this.#defaultAddress,
      loyaltyPoints: this.#loyaltyPoints,
      orderIds: this.orderIds,
    };
  }
}
