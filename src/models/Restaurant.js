import { ValidationError } from './Exceptions.js';
import { Menu } from './Menu.js';

/**
 * Restaurant class encapsulating metadata, open/closed status,
 * distance, and its Menu collection.
 */
export class Restaurant {
  #id;
  #name;
  #cuisine;
  #rating;
  #reviewCount;
  #address;
  #distanceKm;
  #isOpen;
  #estimatedPrepMins;
  #accentColor;
  #menu;

  /**
   * @param {{
   *   id: string,
   *   name: string,
   *   cuisine: string,
   *   rating: number,
   *   reviewCount?: number,
   *   address: string,
   *   distanceKm: number,
   *   isOpen?: boolean,
   *   estimatedPrepMins?: number,
   *   accentColor?: string,
   *   menu?: Menu
   * }} params
   */
  constructor({
    id,
    name,
    cuisine,
    rating,
    reviewCount = 120,
    address,
    distanceKm,
    isOpen = true,
    estimatedPrepMins = 20,
    accentColor = '#EA580C',
    menu = new Menu(),
  }) {
    if (!id || typeof id !== 'string') {
      throw new ValidationError('Restaurant ID is required.', 'id');
    }
    if (typeof rating !== 'number' || rating < 0 || rating > 5) {
      throw new ValidationError('Rating must be between 0 and 5.', 'rating');
    }
    if (!(menu instanceof Menu)) {
      throw new ValidationError('Restaurant menu must be a Menu instance.', 'menu');
    }

    this.#id = id.trim();
    this.#name = name.trim();
    this.#cuisine = cuisine.trim();
    this.#rating = Number(rating.toFixed(1));
    this.#reviewCount = Math.max(0, Math.floor(reviewCount));
    this.#address = address.trim();
    this.#distanceKm = Number(Math.max(0.2, distanceKm).toFixed(1));
    this.#isOpen = Boolean(isOpen);
    this.#estimatedPrepMins = Math.max(5, Math.floor(estimatedPrepMins));
    this.#accentColor = accentColor;
    this.#menu = menu;
  }

  get id() {
    return this.#id;
  }

  get name() {
    return this.#name;
  }

  get cuisine() {
    return this.#cuisine;
  }

  get rating() {
    return this.#rating;
  }

  get reviewCount() {
    return this.#reviewCount;
  }

  get address() {
    return this.#address;
  }

  get distanceKm() {
    return this.#distanceKm;
  }

  get isOpen() {
    return this.#isOpen;
  }

  set isOpen(open) {
    this.#isOpen = Boolean(open);
  }

  get estimatedPrepMins() {
    return this.#estimatedPrepMins;
  }

  get accentColor() {
    return this.#accentColor;
  }

  get menu() {
    return this.#menu;
  }

  toJSON() {
    return {
      id: this.#id,
      name: this.#name,
      cuisine: this.#cuisine,
      rating: this.#rating,
      reviewCount: this.#reviewCount,
      address: this.#address,
      distanceKm: this.#distanceKm,
      isOpen: this.#isOpen,
      estimatedPrepMins: this.#estimatedPrepMins,
      itemCount: this.#menu.size,
    };
  }
}
