import { ValidationError } from './Exceptions.js';

/**
 * Base DeliveryOption class demonstrating encapsulation and polymorphism
 * for delivery fee and ETA calculation.
 */
export class DeliveryOption {
  #address;
  #instructions;
  #distanceKm;

  /**
   * @param {{ address: string, instructions?: string, distanceKm?: number }} params
   */
  constructor({ address, instructions = '', distanceKm = 3.0 }) {
    if (this.constructor === DeliveryOption) {
      throw new Error('DeliveryOption is an abstract base class and cannot be instantiated directly.');
    }
    this.address = address;
    this.#instructions = (instructions || '').trim();
    if (typeof distanceKm !== 'number' || distanceKm < 0) {
      throw new ValidationError('Distance must be a non-negative number.', 'distanceKm');
    }
    this.#distanceKm = Number(distanceKm.toFixed(1));
  }

  get address() {
    return this.#address;
  }

  set address(value) {
    if (typeof value !== 'string' || value.trim().length < 5) {
      throw new ValidationError('Delivery address must be at least 5 characters.', 'address');
    }
    this.#address = value.trim();
  }

  get instructions() {
    return this.#instructions;
  }

  get distanceKm() {
    return this.#distanceKm;
  }

  getModeName() {
    return 'Delivery';
  }

  /**
   * Polymorphic fee calculation.
   * @param {number} subtotal
   * @returns {number}
   */
  calculateFee(subtotal) {
    throw new Error('Subclasses must implement calculateFee(subtotal).');
  }

  /**
   * Polymorphic ETA estimation.
   * @param {number} prepMins
   * @returns {string}
   */
  getEstimatedWindow(prepMins = 20) {
    throw new Error('Subclasses must implement getEstimatedWindow(prepMins).');
  }

  toJSON(subtotal = 0, prepMins = 20) {
    return {
      mode: this.getModeName(),
      address: this.#address,
      instructions: this.#instructions,
      distanceKm: this.#distanceKm,
      fee: this.calculateFee(subtotal),
      etaWindow: this.getEstimatedWindow(prepMins),
    };
  }
}

export class StandardDelivery extends DeliveryOption {
  getModeName() {
    return 'Standard Delivery';
  }

  calculateFee(subtotal) {
    if (subtotal >= 45) return 0;
    return Number((2.49 + this.distanceKm * 0.65).toFixed(2));
  }

  getEstimatedWindow(prepMins = 20) {
    const travel = Math.round(this.distanceKm * 4);
    const min = prepMins + travel;
    return `${min}-${min + 12} mins`;
  }
}

export class ExpressDelivery extends DeliveryOption {
  getModeName() {
    return 'Express Priority';
  }

  calculateFee(subtotal) {
    return Number((4.99 + this.distanceKm * 0.85).toFixed(2));
  }

  getEstimatedWindow(prepMins = 20) {
    const travel = Math.max(5, Math.round(this.distanceKm * 2.5));
    const min = Math.max(12, prepMins - 4 + travel);
    return `${min}-${min + 6} mins`;
  }
}

export class ScheduledDelivery extends DeliveryOption {
  #slotLabel;

  constructor({ slotLabel = 'Today, 7:00 PM - 7:30 PM', ...rest }) {
    super(rest);
    this.#slotLabel = slotLabel;
  }

  get slotLabel() {
    return this.#slotLabel;
  }

  getModeName() {
    return 'Scheduled Delivery';
  }

  calculateFee(subtotal) {
    if (subtotal >= 40) return 0;
    return 1.99;
  }

  getEstimatedWindow() {
    return this.#slotLabel;
  }
}

export class SelfPickup extends DeliveryOption {
  constructor({ address = 'Pickup at Restaurant Counter', instructions = '', distanceKm = 0 }) {
    super({ address, instructions, distanceKm });
  }

  getModeName() {
    return 'Self Pickup';
  }

  calculateFee() {
    return 0;
  }

  getEstimatedWindow(prepMins = 20) {
    return `Ready in ${prepMins} mins (Pickup)`;
  }
}
