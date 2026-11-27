import { MenuItemUnavailableError, ValidationError } from './Exceptions.js';
import { MenuItem } from './MenuItem.js';

/**
 * OrderItem binds a MenuItem with a validated quantity and item-specific options.
 */
export class OrderItem {
  #menuItem;
  #quantity;
  #options;
  #specialNote;

  /**
   * @param {{
   *   menuItem: MenuItem,
   *   quantity?: number,
   *   options?: object,
   *   specialNote?: string
   * }} params
   */
  constructor({ menuItem, quantity = 1, options = {}, specialNote = '' }) {
    if (!(menuItem instanceof MenuItem)) {
      throw new ValidationError('OrderItem requires a valid MenuItem instance.', 'menuItem');
    }
    if (!menuItem.available) {
      throw new MenuItemUnavailableError(menuItem.name);
    }
    this.#menuItem = menuItem;
    this.quantity = quantity;
    this.#options = { ...options };
    this.#specialNote = (specialNote || '').trim();
  }

  get menuItem() {
    return this.#menuItem;
  }

  get quantity() {
    return this.#quantity;
  }

  set quantity(value) {
    if (!Number.isInteger(value) || value <= 0 || value > 50) {
      throw new ValidationError('Item quantity must be between 1 and 50.', 'quantity');
    }
    this.#quantity = value;
  }

  get options() {
    return { ...this.#options };
  }

  get specialNote() {
    return this.#specialNote;
  }

  /**
   * Delegates line total calculation polymorphically to MenuItem.calculatePrice().
   * @returns {number}
   */
  getLineTotal() {
    return this.#menuItem.calculatePrice(this.#quantity, this.#options);
  }

  getLineKey() {
    const optKey = JSON.stringify(this.#options);
    return `${this.#menuItem.id}::${optKey}`;
  }

  toJSON() {
    return {
      itemId: this.#menuItem.id,
      name: this.#menuItem.name,
      type: this.#menuItem.getItemType(),
      unitBasePrice: this.#menuItem.basePrice,
      quantity: this.#quantity,
      options: this.options,
      specialNote: this.#specialNote,
      lineTotal: this.getLineTotal(),
      prepNote: this.#menuItem.getPreparationNote(),
    };
  }
}
