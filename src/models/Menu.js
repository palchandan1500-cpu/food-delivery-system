import { EntityNotFoundError, ValidationError } from './Exceptions.js';
import { MenuItem } from './MenuItem.js';

/**
 * Menu class managing a restaurant's items using Map and Set collections.
 */
export class Menu {
  #items;
  #categories;

  /**
   * @param {MenuItem[]} [initialItems=[]]
   */
  constructor(initialItems = []) {
    this.#items = new Map();
    this.#categories = new Set();
    for (const item of initialItems) {
      this.addItem(item);
    }
  }

  /**
   * @param {MenuItem} item
   */
  addItem(item) {
    if (!(item instanceof MenuItem)) {
      throw new ValidationError('Only MenuItem instances can be added to a Menu.', 'item');
    }
    this.#items.set(item.id, item);
    this.#categories.add(item.category);
  }

  /**
   * @param {string} itemId
   * @returns {MenuItem}
   */
  getItem(itemId) {
    const item = this.#items.get(itemId);
    if (!item) {
      throw new EntityNotFoundError('MenuItem', itemId);
    }
    return item;
  }

  /**
   * @returns {MenuItem[]}
   */
  getAllItems() {
    return Array.from(this.#items.values());
  }

  /**
   * @returns {string[]}
   */
  getCategories() {
    return Array.from(this.#categories);
  }

  /**
   * @param {string} category
   * @returns {MenuItem[]}
   */
  filterByCategory(category) {
    if (!category || category === 'All') {
      return this.getAllItems();
    }
    return this.getAllItems().filter((item) => item.category === category);
  }

  /**
   * @param {string} query
   * @returns {MenuItem[]}
   */
  searchItems(query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return this.getAllItems();
    return this.getAllItems().filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }

  get size() {
    return this.#items.size;
  }
}
