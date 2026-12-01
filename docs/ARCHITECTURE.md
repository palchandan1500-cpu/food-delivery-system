# OOP Architecture & Design Documentation

This document details how the **Online Food Delivery System** implements core Object-Oriented Programming (OOP) principles across its modules.

## 1. Class Hierarchy

```text
Person (#id, #name, #phone, #email)
 └── Customer (#defaultAddress, #loyaltyPoints, #orderIds)

MenuItem (#id, #name, #basePrice, #category, #available, #prepTimeMins)
 ├── FoodItem (#isVegetarian, #spiceLevel, #addOnName, #addOnPrice)
 ├── BeverageItem (#volumeMl, #isIced, #largeUpgradeFee)
 └── DessertItem (#isSugarFree, #servingTemp, #giftBoxFee)

DeliveryOption (#address, #instructions, #distanceKm)  [Abstract Base]
 ├── StandardDelivery
 ├── ExpressDelivery
 ├── ScheduledDelivery (#slotLabel)
 └── SelfPickup

Error
 └── DeliverySystemError (code, timestamp)
      ├── ValidationError
      ├── RestaurantClosedError
      ├── MenuItemUnavailableError
      ├── EmptyOrderError
      ├── RestaurantMismatchError
      ├── InvalidOrderTransitionError
      └── EntityNotFoundError
```

## 2. Where Each OOP Concept Is Implemented

| OOP Concept | Implementation Files | Details |
| :--- | :--- | :--- |
| **Classes & Objects** | `src/models/*.js` | Modular ES classes instantiated dynamically via `createSeededSystem()` and user interactions |
| **Encapsulation** | `Person.js`, `Customer.js`, `MenuItem.js`, `Restaurant.js`, `Order.js` | Private ES2022 `#` fields accessed and mutated only through validated getters/setters |
| **Inheritance** | `Customer.js`, `MenuItem.js`, `DeliveryDetails.js`, `Exceptions.js` | `extends` + `super()` hierarchies for users, menu items, delivery modes, and errors |
| **Polymorphism** | `MenuItem.js`, `DeliveryDetails.js`, `OrderItem.js`, `Order.js` | Uniform `calculatePrice()`, `getBadge()`, `calculateFee()`, and `getEstimatedWindow()` overridden per subclass |
| **Collections** | `Menu.js`, `Order.js`, `FoodDeliverySystem.js` | `Map` for O(1) lookup of restaurants, customers, menus, cart items, and orders; `Set` for cuisines & categories; `Array` for status history |
| **Exception Handling** | `Exceptions.js`, `FoodDeliverySystem.js`, `app.js` | Custom error subclasses thrown on rule violations and caught cleanly with UI recovery actions |

## 3. Academic Submission Files

Place your team's presentation slides, UML diagrams, or academic report PDF inside this `docs/` folder (for example, `docs/Project_Report.pdf` or `docs/Class_Diagram.png`).
