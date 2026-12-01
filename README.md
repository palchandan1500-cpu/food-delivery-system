# 🍽️ Online Food Delivery System (CraveCraft)

An interactive **Object-Oriented Online Food Delivery System** web application that enables customers to browse restaurants and menus, customize food items, manage delivery details, calculate itemized bills, generate order summaries, and track order statuses in real time.

The project is designed to clearly demonstrate **Classes, Objects, Inheritance, Polymorphism, Encapsulation, Collections, and Exception Handling** using modular JavaScript (ES Modules), semantic HTML5, and modern responsive CSS.

> 🌐 **Live Website:** [https://palchandan1500-cpu.github.io/food-delivery-system/](https://palchandan1500-cpu.github.io/food-delivery-system/)

---

## 📖 Project Overview

Online food ordering platforms must coordinate multiple entities simultaneously: customer profiles, restaurant availability, categorized menus, item-level customizations, delivery strategies, billing rules (taxes, promo discounts, loyalty points), and strict order lifecycle transitions.

This system models each real-world entity as an encapsulated class with clean inheritance hierarchies, polymorphic pricing and delivery fee strategies, structured collections (`Map`, `Set`, `Array`), and domain-specific exception handling—paired with an interactive web interface and a live **OOP Inspector**.

---

## 🎯 Objectives

- Allow customers to browse and search restaurants, filter by cuisine or open status, and inspect categorized menus.
- Manage customer details, restaurant information, food items, delivery options, cart selections, and order statuses.
- Calculate accurate itemized bills (subtotal, promo/loyalty discounts, 8% tax, polymorphic delivery fee, and grand total) and generate printable **Order Summaries**.
- Demonstrate core **Object-Oriented Programming (OOP)** principles:
  - **Classes & Objects**
  - **Encapsulation** (private `#` fields with validated getters/setters)
  - **Inheritance** (`Customer extends Person`, `MenuItem` subclasses, `DeliveryOption` subclasses, `DeliverySystemError` subclasses)
  - **Polymorphism** (overridden `calculatePrice()`, `getBadge()`, `calculateFee()`, and `getEstimatedWindow()`)
  - **Collections** (`Map`, `Set`, `Array`)
  - **Exception Handling** (custom domain error classes caught and surfaced cleanly in the UI)

---

## ⚙️ OOP Architecture & System Design

### Core Class Hierarchies
1. **User Hierarchy (`Person` → `Customer`)**: Encapsulates identity, phone/email validation, delivery address, loyalty points, and order history.
2. **Menu Item Hierarchy (`MenuItem` → `FoodItem`, `BeverageItem`, `DessertItem`)**: Each subclass overrides `calculatePrice(quantity, options)` and `getBadge()` to handle add-ons, beverage size upgrades (`Regular` / `Large`), or dessert gift-box packaging.
3. **Delivery Strategy Hierarchy (`DeliveryOption` → `StandardDelivery`, `ExpressDelivery`, `ScheduledDelivery`, `SelfPickup`)**: Each subclass computes delivery fees and estimated arrival windows polymorphically.
4. **Exception Hierarchy (`DeliverySystemError`)**: Includes `ValidationError`, `RestaurantClosedError`, `MenuItemUnavailableError`, `EmptyOrderError`, `RestaurantMismatchError`, `InvalidOrderTransitionError`, and `EntityNotFoundError`.

*(See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for the full class hierarchy diagram.)*

---

## 🔄 Workflow

```text
Start
  │
  ▼
Browse & Filter Restaurants (Search / Cuisine / Open Only)
  │
  ▼
Select Open Restaurant & Browse Menu Categories
  │
  ├── Restaurant Closed? ──▶ Throw RestaurantClosedError
  ├── Item Out of Stock? ──▶ Throw MenuItemUnavailableError
  └── Different Restaurant in Cart? ──▶ Throw RestaurantMismatchError
  │
  ▼
Customize Item (Food Add-on / Beverage Size / Dessert Gift Box) & Add to Cart
  │
  ▼
Enter Customer Details & Select Polymorphic Delivery Option
  │
  ├── Invalid Input? ──▶ Throw ValidationError
  └── Empty Cart?    ──▶ Throw EmptyOrderError
  │
  ▼
Calculate Subtotal, Discounts, 8% Tax & Delivery Fee ──▶ Place Order
  │
  ▼
Generate Printable Order Summary & Track Status Lifecycle
  (Placed → Confirmed → Preparing → Out for Delivery → Delivered / Cancelled)
  │
  ▼
End
```

---

## ✨ Features

- **Restaurant & Menu Browser**: Search by restaurant or dish name, filter by cuisine (`Set`), and toggle open-only kitchens.
- **Polymorphic Item Customization**: Add-ons for `FoodItem`, `Regular`/`Large` sizes for `BeverageItem`, and gift boxes for `DessertItem`.
- **Validated Customer Profile Modal**: Accessible `<dialog>` form with `:user-invalid` validation synced to `Customer` setters.
- **Dynamic Bill Calculator**: Real-time breakdown with promo codes (`SAVE10`, `FEAST5`), loyalty point redemption, 8% tax, and delivery fees.
- **Printable Order Summary Receipt**: Complete itemized summary modal with print support.
- **Order Status Tracker**: Step-by-step lifecycle progression with `InvalidOrderTransitionError` protection.
- **Live OOP Inspector Tab**: Real-time runtime OOP execution log and one-click exception demo buttons.

---

## 📊 Sample Order Input & Output

### Sample Input
- **Customer**: `Aarav Sharma` (`420 Cedar Grove Apt 4B, Downtown`)
- **Restaurant**: `Saffron & Ember Kitchen` (`2.4 km`, Open)
- **Selected Items**:
  - `2x Smoked Butter Chicken Bowl` (`FoodItem`, with `Garlic Naan` add-on: `$15.50 + $2.50` each)
  - `1x Alphonso Mango Lassi` (`BeverageItem`, `Large` size: `$5.25 + $1.75`)
- **Delivery Mode**: `StandardDelivery` (`$2.49 + 2.4 × $0.65 = $4.05`)
- **Promo & Loyalty**: `SAVE10` (`10% off`) + `100` loyalty points (`$5.00 off`)

### Sample Output (Order Summary)
```text
Order ID        : ORD-1001
Status          : Placed
Subtotal        : $43.00
Discount        : -$9.30   (SAVE10: $4.30 + 100 pts: $5.00)
Tax (8%)        : $2.70
Delivery Fee    : $4.05    (Standard Delivery)
--------------------------------------------
Total Bill      : $40.45
```

---

## 🧠 Applications

- Online Food Ordering & Restaurant Aggregator Platforms
- Cloud Kitchen & Multi-Vendor Marketplace Systems
- Academic Demonstrations of Object-Oriented Programming (OOP)
- E-Commerce Cart, Polymorphic Pricing & Billing Engines

---

## 🛠️ Technologies Used

- **Languages**: JavaScript (ES2022 Modules), HTML5, CSS3
- **Architecture**: Object-Oriented Programming (OOP)
- **Collections**: `Map`, `Set`, `Array`
- **Testing**: Built-in Node.js Test Runner (`node:test` & `node:assert/strict`)
- **Runtime / Hosting**: Node.js (zero external dependencies) & GitHub Pages

---

## 🚀 How to Run

### Option 1: Open Live Online
Visit: **[https://palchandan1500-cpu.github.io/food-delivery-system/](https://palchandan1500-cpu.github.io/food-delivery-system/)**

### Option 2: Run Locally
1. Clone the repository:
   ```bash
   git clone https://github.com/palchandan1500-cpu/food-delivery-system.git
   cd food-delivery-system
   ```
2. Run the unit test suite:
   ```bash
   node --test tests/foodDelivery.test.js
   ```
3. Start the local server:
   ```bash
   node server.js
   ```
4. Open **`http://localhost:3000`** in your browser.

---

## 👥 Team Members

| Name | Roll Number | GitHub / Contact |
| :--- | :--- | :--- |
| **Chandan Pal** | `27631725023` | [@palchandan1500-cpu](https://github.com/palchandan1500-cpu) |
| **Kunal Das** | `27631725018` | [@kunaldasdreams-create](https://github.com/kunaldasdreams-create) |
| **Simi Mallick** | `27631725022` | [@Simi-sys](https://github.com/Simi-sys) |
| **Gourab Pan** | `27631725020` | [@gourabji](https://github.com/gourabji) |
| **Raunak Kumar Singh** | `TBD` | `kumarsinghraunak317@gmail.com` |

---

## 🎓 Academic Information

- **Course**: Object-Oriented Programming / Software Engineering *(update if needed)*
- **Department**: CSE-CS
- **Academic Year**: 2025–2026

---

## 🔮 Future Enhancements

- Persistent backend database (PostgreSQL / MongoDB) for real restaurant & order storage
- Customer authentication and role-based restaurant partner dashboard
- Live map-based delivery courier tracking
- Online payment gateway integration
- Ratings, reviews, and personalized meal recommendations

---

## 📂 Project Structure

```text
food-delivery-system/
│
├── .github/
│   └── workflows/
│       └── static.yml            # GitHub Pages automated deployment workflow
│
├── docs/
│   └── ARCHITECTURE.md           # OOP class hierarchy & design documentation
│
├── src/
│   ├── data/
│   │   └── seedData.js           # Sample restaurants, menus & customer data
│   ├── models/
│   │   ├── Customer.js           # Customer class (inherits from Person)
│   │   ├── DeliveryDetails.js    # DeliveryOption & polymorphic delivery strategies
│   │   ├── Exceptions.js         # Custom DeliverySystemError exception hierarchy
│   │   ├── FoodDeliverySystem.js # Central system facade & cart/order coordinator
│   │   ├── Menu.js               # Menu class using Map & Set collections
│   │   ├── MenuItem.js           # MenuItem, FoodItem, BeverageItem, DessertItem
│   │   ├── Order.js              # Order billing, status lifecycle & summary generator
│   │   ├── OrderItem.js          # Order line item binding quantity & options
│   │   ├── Person.js             # Encapsulated Person base class
│   │   └── Restaurant.js         # Restaurant model with Menu & availability state
│   └── ui/
│       ├── app.js                # Interactive DOM controller & OOP live logger
│       └── validation.js         # Accessible form validation & dialog helpers
│
├── styles/
│   └── main.css                  # Responsive CSS Grid/Flexbox & accessible styling
│
├── tests/
│   └── foodDelivery.test.js      # Automated unit tests for OOP & domain logic
│
├── .gitignore                    # Git ignore rules
├── CONTRIBUTORS.md               # Team member roles and contributions
├── LICENSE                       # MIT License
├── package.json                  # Project metadata & npm scripts
├── README.md                     # Project overview and documentation
└── server.js                     # Zero-dependency Node.js static web server
```

---

## 🙏 Acknowledgement

We thank all team members for their collaboration, design reviews, and testing throughout the development of this project.

---

## 📚 References

- MDN Web Docs — JavaScript Classes, Private Fields, `Map` & `Set`
- MDN Web Docs — Semantic HTML5, `<dialog>`, and Accessible Forms
- Node.js Built-in Test Runner (`node:test`) Documentation

---

**⭐ If you find this project useful, consider giving it a star.**
