/**
 * Custom exception hierarchy for the Online Food Delivery System.
 * Demonstrates inheritance and domain-specific exception handling.
 */

export class DeliverySystemError extends Error {
  /**
   * @param {string} message - Human-readable error explanation.
   * @param {string} [code='DELIVERY_SYSTEM_ERROR'] - Machine-readable error code.
   */
  constructor(message, code = 'DELIVERY_SYSTEM_ERROR') {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.timestamp = new Date().toISOString();
  }
}

export class ValidationError extends DeliverySystemError {
  /**
   * @param {string} message
   * @param {string} [field='']
   */
  constructor(message, field = '') {
    super(message, 'VALIDATION_ERROR');
    this.field = field;
  }
}

export class RestaurantClosedError extends DeliverySystemError {
  /**
   * @param {string} restaurantName
   */
  constructor(restaurantName) {
    super(
      `"${restaurantName}" is currently closed and not accepting orders.`,
      'RESTAURANT_CLOSED'
    );
    this.restaurantName = restaurantName;
  }
}

export class MenuItemUnavailableError extends DeliverySystemError {
  /**
   * @param {string} itemName
   */
  constructor(itemName) {
    super(
      `"${itemName}" is currently out of stock or unavailable.`,
      'MENU_ITEM_UNAVAILABLE'
    );
    this.itemName = itemName;
  }
}

export class EmptyOrderError extends DeliverySystemError {
  constructor() {
    super(
      'Cannot place an order with an empty cart. Please select at least one food item.',
      'EMPTY_ORDER'
    );
  }
}

export class RestaurantMismatchError extends DeliverySystemError {
  /**
   * @param {string} currentRestaurant
   * @param {string} newRestaurant
   */
  constructor(currentRestaurant, newRestaurant) {
    super(
      `Your cart already contains items from "${currentRestaurant}". Clear the cart before ordering from "${newRestaurant}".`,
      'RESTAURANT_MISMATCH'
    );
    this.currentRestaurant = currentRestaurant;
    this.newRestaurant = newRestaurant;
  }
}

export class InvalidOrderTransitionError extends DeliverySystemError {
  /**
   * @param {string} currentStatus
   * @param {string} targetStatus
   */
  constructor(currentStatus, targetStatus) {
    super(
      `Cannot transition order from "${currentStatus}" to "${targetStatus}".`,
      'INVALID_ORDER_TRANSITION'
    );
    this.currentStatus = currentStatus;
    this.targetStatus = targetStatus;
  }
}

export class EntityNotFoundError extends DeliverySystemError {
  /**
   * @param {string} entityType
   * @param {string} id
   */
  constructor(entityType, id) {
    super(`${entityType} with ID "${id}" was not found.`, 'ENTITY_NOT_FOUND');
    this.entityType = entityType;
    this.entityId = id;
  }
}
