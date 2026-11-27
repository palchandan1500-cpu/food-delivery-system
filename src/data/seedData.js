import { Customer } from '../models/Customer.js';
import { Menu } from '../models/Menu.js';
import { BeverageItem, DessertItem, FoodItem } from '../models/MenuItem.js';
import { Restaurant } from '../models/Restaurant.js';
import { FoodDeliverySystem } from '../models/FoodDeliverySystem.js';

/**
 * Seeds a FoodDeliverySystem instance with sample restaurants,
 * polymorphic menu items (FoodItem, BeverageItem, DessertItem), and a default customer.
 * @returns {FoodDeliverySystem}
 */
export function createSeededSystem() {
  const system = new FoodDeliverySystem();

  const defaultCustomer = new Customer({
    id: 'CUST-101',
    name: 'Aarav Sharma',
    phone: '+1 (555) 234-8910',
    email: 'aarav.sharma@example.com',
    defaultAddress: '420 Cedar Grove Apt 4B, Downtown',
    loyaltyPoints: 140,
  });
  system.registerCustomer(defaultCustomer);

  const saffronBistro = new Restaurant({
    id: 'REST-1',
    name: 'Saffron & Ember Kitchen',
    cuisine: 'Indian',
    rating: 4.8,
    reviewCount: 412,
    address: '88 Spice Market Ave',
    distanceKm: 2.4,
    isOpen: true,
    estimatedPrepMins: 22,
    accentColor: '#EA580C',
    menu: new Menu([
      new FoodItem({
        id: 'F-101',
        name: 'Smoked Butter Chicken Bowl',
        basePrice: 15.5,
        description: 'Charred tandoori chicken simmered in velvety tomato-fenugreek gravy with jeera rice.',
        category: 'Mains',
        prepTimeMins: 20,
        calories: 680,
        isVegetarian: false,
        spiceLevel: 'Mild',
        addOnName: 'Garlic Naan',
        addOnPrice: 2.5,
      }),
      new FoodItem({
        id: 'F-102',
        name: 'Paneer Tikka Masala',
        basePrice: 13.75,
        description: 'Flame-roasted cottage cheese cubes folded into spiced onion-tomato reduction.',
        category: 'Mains',
        prepTimeMins: 18,
        calories: 590,
        isVegetarian: true,
        spiceLevel: 'Medium',
        addOnName: 'Truffle Butter Roti',
        addOnPrice: 2.25,
      }),
      new FoodItem({
        id: 'F-103',
        name: 'Crispy Samosa Chaat',
        basePrice: 8.5,
        description: 'Crushed pastry pockets topped with spiced chickpeas, tamarind glaze, and mint yogurt.',
        category: 'Starters',
        prepTimeMins: 10,
        calories: 410,
        isVegetarian: true,
        spiceLevel: 'Hot',
        addOnName: 'Extra Tamarind & Mint Dip',
        addOnPrice: 1.25,
      }),
      new BeverageItem({
        id: 'B-101',
        name: 'Alphonso Mango Lassi',
        basePrice: 5.25,
        description: 'Creamy probiotic yogurt blended with ripe Alphonso mango and crushed cardamom.',
        category: 'Beverages',
        prepTimeMins: 5,
        calories: 240,
        volumeMl: 350,
        isIced: true,
        largeUpgradeFee: 1.75,
      }),
      new DessertItem({
        id: 'D-101',
        name: 'Warm Gulab Jamun Duo',
        basePrice: 6.0,
        description: 'Golden milk dumplings steeped in saffron-rosewater syrup with crushed pistachios.',
        category: 'Desserts',
        prepTimeMins: 8,
        calories: 320,
        isSugarFree: false,
        servingTemp: 'Warm',
        giftBoxFee: 2.0,
      }),
    ]),
  });

  const nonnaTrattoria = new Restaurant({
    id: 'REST-2',
    name: 'Nonna Roma Woodfire',
    cuisine: 'Italian',
    rating: 4.7,
    reviewCount: 328,
    address: '142 Via Veneto Plaza',
    distanceKm: 3.1,
    isOpen: true,
    estimatedPrepMins: 18,
    accentColor: '#B91C1C',
    menu: new Menu([
      new FoodItem({
        id: 'F-201',
        name: 'Margherita Bufala Pizza',
        basePrice: 16.0,
        description: '72-hour sourdough crust, San Marzano tomatoes, fresh buffalo mozzarella, sweet basil.',
        category: 'Mains',
        prepTimeMins: 16,
        calories: 740,
        isVegetarian: true,
        spiceLevel: 'Mild',
        addOnName: 'Calabrian Chili Oil',
        addOnPrice: 1.5,
      }),
      new FoodItem({
        id: 'F-202',
        name: 'Truffle Wild Mushroom Pasta',
        basePrice: 17.5,
        description: 'Fresh tagliatelle tossed in roasted porcini cream, aged Parmigiano, and thyme.',
        category: 'Mains',
        prepTimeMins: 18,
        calories: 690,
        isVegetarian: true,
        spiceLevel: 'Mild',
        addOnName: 'Extra Aged Parmigiano',
        addOnPrice: 2.0,
      }),
      new FoodItem({
        id: 'F-203',
        name: 'Seasonal Truffle Burrata',
        basePrice: 12.0,
        description: 'Artisanal Pugliese burrata with heirloom tomatoes and aged balsamic (Limited Batch).',
        category: 'Starters',
        available: false,
        prepTimeMins: 8,
        calories: 380,
        isVegetarian: true,
        spiceLevel: 'Mild',
      }),
      new BeverageItem({
        id: 'B-201',
        name: 'Blood Orange Italian Soda',
        basePrice: 4.5,
        description: 'Sparkling Sicilian blood orange spritz over crushed ice with rosemary sprig.',
        category: 'Beverages',
        prepTimeMins: 3,
        calories: 130,
        volumeMl: 330,
        isIced: true,
        largeUpgradeFee: 1.5,
      }),
      new DessertItem({
        id: 'D-201',
        name: 'Espresso Tiramisu Cup',
        basePrice: 7.5,
        description: 'Mascarpone mousse layered with espresso-soaked savoiardi and bitter cocoa.',
        category: 'Desserts',
        prepTimeMins: 5,
        calories: 360,
        isSugarFree: false,
        servingTemp: 'Chilled',
        giftBoxFee: 2.5,
      }),
    ]),
  });

  const kyotoBento = new Restaurant({
    id: 'REST-3',
    name: 'Kyoto Ramen & Bento',
    cuisine: 'Japanese',
    rating: 4.9,
    reviewCount: 540,
    address: '19 Lantern Alley',
    distanceKm: 1.8,
    isOpen: true,
    estimatedPrepMins: 16,
    accentColor: '#0F766E',
    menu: new Menu([
      new FoodItem({
        id: 'F-301',
        name: 'Tonkotsu Chashu Ramen',
        basePrice: 16.25,
        description: '18-hour pork bone broth, braised chashu belly, ajitama egg, nori, and scallions.',
        category: 'Mains',
        prepTimeMins: 15,
        calories: 710,
        isVegetarian: false,
        spiceLevel: 'Medium',
        addOnName: 'Extra Ajitama Egg',
        addOnPrice: 2.0,
      }),
      new FoodItem({
        id: 'F-302',
        name: 'Spicy Edamame & Gyoza',
        basePrice: 9.25,
        description: 'Pan-seared vegetable dumplings paired with togarashi-tossed steamed edamame.',
        category: 'Starters',
        prepTimeMins: 10,
        calories: 340,
        isVegetarian: true,
        spiceLevel: 'Hot',
        addOnName: 'Yuzu Ponzu Dip',
        addOnPrice: 1.25,
      }),
      new BeverageItem({
        id: 'B-301',
        name: 'Ceremonial Matcha Latte',
        basePrice: 5.75,
        description: 'Stone-ground Uji matcha whisked with oat milk and light cane syrup.',
        category: 'Beverages',
        prepTimeMins: 4,
        calories: 160,
        volumeMl: 300,
        isIced: false,
        largeUpgradeFee: 1.75,
      }),
      new DessertItem({
        id: 'D-301',
        name: 'Sugar-Free Black Sesame Mochi',
        basePrice: 6.5,
        description: 'Soft glutinous rice cakes filled with roasted black sesame cream (zero added sugar).',
        category: 'Desserts',
        prepTimeMins: 5,
        calories: 190,
        isSugarFree: true,
        servingTemp: 'Chilled',
        giftBoxFee: 1.75,
      }),
    ]),
  });

  const verdeBowl = new Restaurant({
    id: 'REST-4',
    name: 'Verde Harvest Bowls',
    cuisine: 'Healthy',
    rating: 4.6,
    reviewCount: 195,
    address: '305 Greenway Blvd',
    distanceKm: 4.2,
    isOpen: true,
    estimatedPrepMins: 14,
    accentColor: '#15803D',
    menu: new Menu([
      new FoodItem({
        id: 'F-401',
        name: 'Mediterranean Quinoa Bowl',
        basePrice: 13.5,
        description: 'Tri-color quinoa, roasted chickpeas, avocado, feta, cucumber, and lemon-herb tahini.',
        category: 'Mains',
        prepTimeMins: 12,
        calories: 520,
        isVegetarian: true,
        spiceLevel: 'Mild',
        addOnName: 'Grilled Halloumi',
        addOnPrice: 3.0,
      }),
      new BeverageItem({
        id: 'B-401',
        name: 'Cold-Pressed Green Elixir',
        basePrice: 6.25,
        description: 'Kale, green apple, ginger, cucumber, and fresh lime pressed to order.',
        category: 'Beverages',
        prepTimeMins: 4,
        calories: 110,
        volumeMl: 350,
        isIced: true,
        largeUpgradeFee: 2.0,
      }),
      new DessertItem({
        id: 'D-401',
        name: 'Chia Berry Parfait',
        basePrice: 5.95,
        description: 'Organic coconut chia pudding topped with macerated berries and toasted almonds.',
        category: 'Desserts',
        prepTimeMins: 4,
        calories: 210,
        isSugarFree: true,
        servingTemp: 'Chilled',
        giftBoxFee: 1.5,
      }),
    ]),
  });

  const midnightGrill = new Restaurant({
    id: 'REST-5',
    name: 'Midnight Smoke & Grill',
    cuisine: 'American',
    rating: 4.5,
    reviewCount: 260,
    address: '711 Harbor Dock Rd',
    distanceKm: 5.0,
    isOpen: false,
    estimatedPrepMins: 25,
    accentColor: '#7C2D12',
    menu: new Menu([
      new FoodItem({
        id: 'F-501',
        name: 'Hickory Brisket Smash Burger',
        basePrice: 14.95,
        description: 'Double smashed brisket patties, aged cheddar, caramelized onions, smoky house sauce.',
        category: 'Mains',
        prepTimeMins: 20,
        calories: 820,
        isVegetarian: false,
        spiceLevel: 'Mild',
      }),
    ]),
  });

  system.registerRestaurant(saffronBistro);
  system.registerRestaurant(nonnaTrattoria);
  system.registerRestaurant(kyotoBento);
  system.registerRestaurant(verdeBowl);
  system.registerRestaurant(midnightGrill);

  system.logEvent(
    'Initialization',
    'Seeded 5 Restaurants, 18 polymorphic MenuItems (Food/Beverage/Dessert), and Customer CUST-101'
  );

  return system;
}
