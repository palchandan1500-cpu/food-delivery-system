import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { createSeededSystem } from '../src/data/seedData.js';
import { Person } from '../src/models/Person.js';
import { Customer } from '../src/models/Customer.js';
import { BeverageItem, DessertItem, FoodItem, MenuItem } from '../src/models/MenuItem.js';
import {
  DeliveryOption,
  ExpressDelivery,
  SelfPickup,
  StandardDelivery,
} from '../src/models/DeliveryDetails.js';
import {
  EmptyOrderError,
  InvalidOrderTransitionError,
  MenuItemUnavailableError,
  RestaurantClosedError,
  RestaurantMismatchError,
  ValidationError,
} from '../src/models/Exceptions.js';
import { OrderStatus } from '../src/models/Order.js';

describe('Online Food Delivery System — OOP & Domain Tests', () => {
  it('demonstrates inheritance and encapsulation on Person & Customer', () => {
    const customer = new Customer({
      id: 'C-1',
      name: 'Maya Lin',
      phone: '+1 555-888-9999',
      email: 'maya@example.com',
      defaultAddress: '100 Market Street',
      loyaltyPoints: 50,
    });

    assert.ok(customer instanceof Person);
    assert.ok(customer instanceof Customer);
    assert.equal(customer.name, 'Maya Lin');

    assert.throws(() => {
      customer.email = 'not-an-email';
    }, ValidationError);

    assert.throws(() => {
      customer.phone = '12';
    }, ValidationError);
  });

  it('demonstrates polymorphic MenuItem.calculatePrice() across subclasses', () => {
    const food = new FoodItem({
      id: 'F1',
      name: 'Curry',
      basePrice: 12.0,
      description: 'Rich curry',
      category: 'Mains',
      addOnName: 'Naan',
      addOnPrice: 2.0,
    });
    const drink = new BeverageItem({
      id: 'B1',
      name: 'Mango Lassi',
      basePrice: 5.0,
      description: 'Fresh mango drink',
      category: 'Beverages',
      largeUpgradeFee: 1.5,
    });
    const dessert = new DessertItem({
      id: 'D1',
      name: 'Tiramisu',
      basePrice: 7.0,
      description: 'Classic Italian dessert',
      category: 'Desserts',
      giftBoxFee: 2.0,
    });

    assert.ok(food instanceof MenuItem);
    assert.ok(drink instanceof MenuItem);
    assert.ok(dessert instanceof MenuItem);

    assert.equal(food.calculatePrice(2, { includeAddOn: true }), 28.0);
    assert.equal(drink.calculatePrice(2, { size: 'Large' }), 13.0);
    assert.equal(dessert.calculatePrice(2, { giftBox: true }), 16.0);
  });

  it('demonstrates polymorphic DeliveryOption strategies', () => {
    assert.throws(() => {
      new DeliveryOption({ address: '123 Main St' });
    }, /abstract/);

    const standard = new StandardDelivery({ address: '123 Main St', distanceKm: 2.0 });
    const express = new ExpressDelivery({ address: '123 Main St', distanceKm: 2.0 });
    const pickup = new SelfPickup({});

    assert.equal(standard.calculateFee(20), 3.79);
    assert.equal(standard.calculateFee(50), 0);
    assert.equal(express.calculateFee(50), 6.69);
    assert.equal(pickup.calculateFee(20), 0);
  });

  it('calculates total bill, generates order summary, and manages status transitions', () => {
    const system = createSeededSystem();

    system.addToCart({
      restaurantId: 'REST-1',
      itemId: 'F-101',
      quantity: 2,
      options: { includeAddOn: true },
    });
    system.addToCart({
      restaurantId: 'REST-1',
      itemId: 'B-101',
      quantity: 1,
      options: { size: 'Large' },
    });

    const deliveryOption = system.createDeliveryOption({
      mode: 'standard',
      address: '420 Cedar Grove Apt 4B, Downtown',
      distanceKm: 2.4,
    });

    const order = system.placeOrder({
      deliveryOption,
      promoCode: 'SAVE10',
      redeemPoints: 100,
    });

    const summary = order.generateSummary();
    assert.equal(summary.status, OrderStatus.PLACED);
    assert.equal(summary.items.length, 2);
    // 2 * (15.50 + 2.50) + (5.25 + 1.75) = 36.00 + 7.00 = 43.00
    assert.equal(summary.billing.subtotal, 43.0);
    // SAVE10 (4.30) + 100 pts ($5.00) = 9.30
    assert.equal(summary.billing.discount, 9.3);
    // Tax: 8% of (43.00 - 9.30 = 33.70) = 2.696 -> 2.70
    assert.equal(summary.billing.tax, 2.7);
    // Standard delivery for subtotal 43 (< 45) at 2.4 km: 2.49 + 2.4 * 0.65 = 4.05
    assert.equal(summary.billing.deliveryFee, 4.05);
    // Total: 43 - 9.30 + 2.70 + 4.05 = 40.45
    assert.equal(summary.billing.total, 40.45);

    system.advanceOrderStatus(order.orderId); // Confirmed
    system.advanceOrderStatus(order.orderId); // Preparing
    system.advanceOrderStatus(order.orderId); // Out for Delivery
    system.advanceOrderStatus(order.orderId); // Delivered
    assert.equal(order.status, OrderStatus.DELIVERED);

    assert.throws(() => {
      system.cancelOrder(order.orderId);
    }, InvalidOrderTransitionError);
  });

  it('throws custom domain exceptions for closed restaurants, unavailable items, mismatch, and empty orders', () => {
    const system = createSeededSystem();

    assert.throws(() => {
      const delivery = system.createDeliveryOption({
        mode: 'pickup',
        address: 'Counter',
      });
      system.placeOrder({ deliveryOption: delivery });
    }, EmptyOrderError);

    assert.throws(() => {
      system.addToCart({ restaurantId: 'REST-5', itemId: 'F-501', quantity: 1 });
    }, RestaurantClosedError);

    assert.throws(() => {
      system.addToCart({ restaurantId: 'REST-2', itemId: 'F-203', quantity: 1 });
    }, MenuItemUnavailableError);

    system.addToCart({ restaurantId: 'REST-1', itemId: 'F-101', quantity: 1 });
    assert.throws(() => {
      system.addToCart({ restaurantId: 'REST-2', itemId: 'F-201', quantity: 1 });
    }, RestaurantMismatchError);
  });
});
