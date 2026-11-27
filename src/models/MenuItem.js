import { ValidationError } from './Exceptions.js';

/**
 * Base MenuItem class demonstrating encapsulation, inheritance,
 * and polymorphic pricing / metadata methods.
 */
export class MenuItem {
  #id;
  #name;
  #basePrice;
  #description;
  #category;
  #available;
  #prepTimeMins;
  #calories;

  /**
   * @param {{
   *   id: string,
   *   name: string,
   *   basePrice: number,
   *   description: string,
   *   category: string,
   *   available?: boolean,
   *   prepTimeMins?: number,
   *   calories?: number
   * }} params
   */
  constructor({
    id,
    name,
    basePrice,
    description,
    category,
    available = true,
    prepTimeMins = 15,
    calories = 350,
  }) {
    if (!id || typeof id !== 'string') {
      throw new ValidationError('Menu item ID is required.', 'id');
    }
    if (typeof basePrice !== 'number' || Number.isNaN(basePrice) || basePrice <= 0) {
      throw new ValidationError('Base price must be a positive number.', 'basePrice');
    }
    this.#id = id.trim();
    this.name = name;
    this.#basePrice = Number(basePrice.toFixed(2));
    this.#description = (description || '').trim();
    this.#category = (category || 'Mains').trim();
    this.#available = Boolean(available);
    this.#prepTimeMins = Math.max(1, Math.floor(prepTimeMins));
    this.#calories = Math.max(0, Math.floor(calories));
  }

  get id() {
    return this.#id;
  }

  get name() {
    return this.#name;
  }

  set name(value) {
    if (typeof value !== 'string' || value.trim().length < 2) {
      throw new ValidationError('Item name must be at least 2 characters.', 'name');
    }
    this.#name = value.trim();
  }

  get basePrice() {
    return this.#basePrice;
  }

  get description() {
    return this.#description;
  }

  get category() {
    return this.#category;
  }

  get available() {
    return this.#available;
  }

  set available(flag) {
    this.#available = Boolean(flag);
  }

  get prepTimeMins() {
    return this.#prepTimeMins;
  }

  get calories() {
    return this.#calories;
  }

  /**
   * Polymorphic item type label.
   * @returns {string}
   */
  getItemType() {
    return 'MenuItem';
  }

  /**
   * Polymorphic badge summary shown in UI and receipts.
   * @returns {string}
   */
  getBadge() {
    return this.#category;
  }

  /**
   * Polymorphic preparation/handling note.
   * @returns {string}
   */
  getPreparationNote() {
    return `Prepared fresh (~${this.#prepTimeMins} min)`;
  }

  /**
   * Polymorphic price calculation for a given quantity & options.
   * @param {number} quantity
   * @param {object} [options={}]
   * @returns {number}
   */
  calculatePrice(quantity, options = {}) {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new ValidationError('Quantity must be a positive whole number.', 'quantity');
    }
    return Number((this.#basePrice * quantity).toFixed(2));
  }

  toJSON() {
    return {
      id: this.#id,
      type: this.getItemType(),
      name: this.#name,
      basePrice: this.#basePrice,
      description: this.#description,
      category: this.#category,
      available: this.#available,
      prepTimeMins: this.#prepTimeMins,
      calories: this.#calories,
      badge: this.getBadge(),
    };
  }
}

/**
 * FoodItem subclass adding dietary info, spice level, and optional add-on surcharge.
 */
export class FoodItem extends MenuItem {
  #isVegetarian;
  #spiceLevel;
  #addOnName;
  #addOnPrice;

  /**
   * @param {object} params
   */
  constructor({
    isVegetarian = false,
    spiceLevel = 'Medium',
    addOnName = 'Extra Sauce / Dip',
    addOnPrice = 1.5,
    ...base
  }) {
    super(base);
    this.#isVegetarian = Boolean(isVegetarian);
    this.#spiceLevel = spiceLevel;
    this.#addOnName = addOnName;
    this.#addOnPrice = Number(Math.max(0, addOnPrice).toFixed(2));
  }

  get isVegetarian() {
    return this.#isVegetarian;
  }

  get spiceLevel() {
    return this.#spiceLevel;
  }

  get addOnName() {
    return this.#addOnName;
  }

  get addOnPrice() {
    return this.#addOnPrice;
  }

  getItemType() {
    return 'Food';
  }

  getBadge() {
    const diet = this.#isVegetarian ? 'Veg' : 'Non-Veg';
    return `${diet} • ${this.#spiceLevel} Spice`;
  }

  getPreparationNote() {
    return `Hot kitchen prep • ${this.#spiceLevel} spice`;
  }

  /**
   * Overrides MenuItem.calculatePrice to include optional add-on per unit.
   * @param {number} quantity
   * @param {{ includeAddOn?: boolean }} [options={}]
   */
  calculatePrice(quantity, options = {}) {
    const baseTotal = super.calculatePrice(quantity, options);
    const addOnTotal = options.includeAddOn ? this.#addOnPrice * quantity : 0;
    return Number((baseTotal + addOnTotal).toFixed(2));
  }
}

/**
 * BeverageItem subclass supporting size upgrades (Regular vs Large) and temperature.
 */
export class BeverageItem extends MenuItem {
  #volumeMl;
  #isIced;
  #largeUpgradeFee;

  constructor({
    volumeMl = 350,
    isIced = true,
    largeUpgradeFee = 1.75,
    ...base
  }) {
    super(base);
    this.#volumeMl = Math.max(100, Math.floor(volumeMl));
    this.#isIced = Boolean(isIced);
    this.#largeUpgradeFee = Number(Math.max(0, largeUpgradeFee).toFixed(2));
  }

  get volumeMl() {
    return this.#volumeMl;
  }

  get isIced() {
    return this.#isIced;
  }

  get largeUpgradeFee() {
    return this.#largeUpgradeFee;
  }

  getItemType() {
    return 'Beverage';
  }

  getBadge() {
    return `${this.#isIced ? 'Chilled' : 'Hot'} • ${this.#volumeMl} ml`;
  }

  getPreparationNote() {
    return this.#isIced ? 'Served chilled in insulated cup' : 'Brewed fresh & sealed hot';
  }

  /**
   * Overrides MenuItem.calculatePrice to add a size upgrade surcharge when size === 'Large'.
   * @param {number} quantity
   * @param {{ size?: 'Regular' | 'Large' }} [options={}]
   */
  calculatePrice(quantity, options = {}) {
    const baseTotal = super.calculatePrice(quantity, options);
    const surcharge = options.size === 'Large' ? this.#largeUpgradeFee * quantity : 0;
    return Number((baseTotal + surcharge).toFixed(2));
  }
}

/**
 * DessertItem subclass supporting sugar-free flag and gift-box packaging option.
 */
export class DessertItem extends MenuItem {
  #isSugarFree;
  #servingTemp;
  #giftBoxFee;

  constructor({
    isSugarFree = false,
    servingTemp = 'Chilled',
    giftBoxFee = 2.0,
    ...base
  }) {
    super(base);
    this.#isSugarFree = Boolean(isSugarFree);
    this.#servingTemp = servingTemp;
    this.#giftBoxFee = Number(Math.max(0, giftBoxFee).toFixed(2));
  }

  get isSugarFree() {
    return this.#isSugarFree;
  }

  get servingTemp() {
    return this.#servingTemp;
  }

  get giftBoxFee() {
    return this.#giftBoxFee;
  }

  getItemType() {
    return 'Dessert';
  }

  getBadge() {
    return `${this.#isSugarFree ? 'Sugar-Free' : 'Classic Sweet'} • ${this.#servingTemp}`;
  }

  getPreparationNote() {
    return `Packed in tamper-evident ${this.#servingTemp.toLowerCase()} box`;
  }

  /**
   * Overrides MenuItem.calculatePrice to add optional gift-box packaging once per line.
   * @param {number} quantity
   * @param {{ giftBox?: boolean }} [options={}]
   */
  calculatePrice(quantity, options = {}) {
    const baseTotal = super.calculatePrice(quantity, options);
    const boxFee = options.giftBox ? this.#giftBoxFee : 0;
    return Number((baseTotal + boxFee).toFixed(2));
  }
}
