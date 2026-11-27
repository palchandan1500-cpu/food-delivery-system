import { ValidationError } from './Exceptions.js';

/**
 * Base Person class demonstrating encapsulation with private fields
 * and validated getters/setters.
 */
export class Person {
  #id;
  #name;
  #phone;
  #email;

  /**
   * @param {{ id: string, name: string, phone: string, email: string }} params
   */
  constructor({ id, name, phone, email }) {
    if (!id || typeof id !== 'string') {
      throw new ValidationError('A valid ID is required.', 'id');
    }
    this.#id = id.trim();
    this.name = name;
    this.phone = phone;
    this.email = email;
  }

  get id() {
    return this.#id;
  }

  get name() {
    return this.#name;
  }

  set name(value) {
    if (typeof value !== 'string' || value.trim().length < 2) {
      throw new ValidationError('Full name must be at least 2 characters long.', 'name');
    }
    this.#name = value.trim();
  }

  get phone() {
    return this.#phone;
  }

  set phone(value) {
    const cleaned = typeof value === 'string' ? value.trim() : '';
    if (!/^[+\d\s()-]{7,18}$/.test(cleaned)) {
      throw new ValidationError('Please enter a valid phone number (7-18 digits/characters).', 'phone');
    }
    this.#phone = cleaned;
  }

  get email() {
    return this.#email;
  }

  set email(value) {
    const cleaned = typeof value === 'string' ? value.trim() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      throw new ValidationError('Please enter a valid email address.', 'email');
    }
    this.#email = cleaned;
  }

  toJSON() {
    return {
      id: this.#id,
      name: this.#name,
      phone: this.#phone,
      email: this.#email,
    };
  }
}
