# CraveCraft — Online Food Delivery System

An interactive Online Food Delivery System web application demonstrating core **Object-Oriented Programming (OOP)** principles in modern JavaScript (ES Modules), semantic HTML5, and responsive CSS.

## Features

- **Browse Restaurants & Menus**: Search dishes/restaurants, filter by cuisine (`Set`), and toggle open-only kitchens.
- **Polymorphic Menu Items**: Customize `FoodItem` add-ons, `BeverageItem` sizes (`Regular`/`Large`), and `DessertItem` gift packaging.
- **Customer & Delivery Management**: Validated customer profile (`Person` -> `Customer`) and polymorphic delivery options (`StandardDelivery`, `ExpressDelivery`, `ScheduledDelivery`, `SelfPickup`).
- **Billing & Order Summary**: Live calculation of subtotal, promo codes (`SAVE10`, `FEAST5`), loyalty point redemption, 8% tax, delivery fee, and printable receipt modal.
- **Order Status Lifecycle**: Track and advance orders (`Placed → Confirmed → Preparing → Out for Delivery → Delivered` or `Cancelled`) with transition guards.
- **Live OOP Inspector**: Real-time runtime log and one-click exception demos (`ValidationError`, `RestaurantClosedError`, `MenuItemUnavailableError`, `EmptyOrderError`, `RestaurantMismatchError`, `InvalidOrderTransitionError`).

## OOP Concepts Mapping

| Concept | Implementation |
|---|---|
| **Classes & Objects** | `Person`, `Customer`, `Restaurant`, `Menu`, `MenuItem`, `OrderItem`, `Order`, `FoodDeliverySystem` |
| **Inheritance** | `Customer extends Person`; `FoodItem`/`BeverageItem`/`DessertItem extends MenuItem`; `StandardDelivery`/`ExpressDelivery`/`ScheduledDelivery`/`SelfPickup extends DeliveryOption` |
| **Polymorphism** | `MenuItem.calculatePrice()`, `getBadge()`, `DeliveryOption.calculateFee()`, `getEstimatedWindow()` |
| **Encapsulation** | Private fields (`#name`, `#items`, `#status`, etc.) with validated getters/setters |
| **Collections** | `Map` (restaurants, customers, menus, cart items, orders), `Set` (cuisines, categories), `Array` (status history) |
| **Exception Handling** | `DeliverySystemError` hierarchy (`ValidationError`, `RestaurantClosedError`, `MenuItemUnavailableError`, `EmptyOrderError`, `RestaurantMismatchError`, `InvalidOrderTransitionError`, `EntityNotFoundError`) |

## Quick Start

```bash
# Run the built-in Node unit tests (no dependencies required)
npm test

# Start the local web server
npm start
# Open http://localhost:3000
```
