/**
 * Database Seed Script
 * Creates sample data for development and testing
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...\n');

  // Clean existing data
  console.log('Cleaning existing data...');
  await prisma.orderMessage.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.review.deleteMany();
  await prisma.portfolioItem.deleteMany();
  await prisma.product.deleteMany();
  await prisma.license.deleteMany();
  await prisma.user.deleteMany();

  // Create password hash
  const passwordHash = await bcrypt.hash('password123', 10);

  // ============================================
  // Create Users
  // ============================================
  console.log('Creating users...');

  const buyer = await prisma.user.create({
    data: {
      email: 'buyer@example.com',
      passwordHash,
      role: 'BUYER',
      displayName: 'Jane Buyer',
    },
  });

  const seller1 = await prisma.user.create({
    data: {
      email: 'sweetmary@example.com',
      passwordHash,
      role: 'SELLER',
      businessName: "Sweet Mary's Kitchen",
      displayName: "Sweet Mary's Kitchen",
      city: 'Hartford',
      state: 'CT',
      industries: ['food'],
      bio: 'Third-generation baker bringing my grandmother\'s recipes to your table. All baked goods are made fresh with locally-sourced ingredients.',
      licenses: {
        create: [
          {
            type: 'COTTAGE_FOOD',
            jurisdiction: 'CT',
            number: 'CT-CF-2024-001',
            issuedAt: new Date('2024-01-15'),
            expiresAt: new Date('2025-01-15'),
            verified: true,
          },
        ],
      },
    },
  });

  const seller2 = await prisma.user.create({
    data: {
      email: 'candlemaker@example.com',
      passwordHash,
      role: 'SELLER',
      businessName: 'Woodland Candle Co.',
      displayName: 'Woodland Candle Co.',
      city: 'Stamford',
      state: 'CT',
      industries: ['candles'],
      bio: 'Handcrafted soy candles inspired by New England forests. Every candle is poured with care using natural essential oils.',
    },
  });

  const seller3 = await prisma.user.create({
    data: {
      email: 'soapartisan@example.com',
      passwordHash,
      role: 'SELLER',
      businessName: 'Pure Earth Soaps',
      displayName: 'Pure Earth Soaps',
      city: 'New Haven',
      state: 'CT',
      industries: ['bath_body'],
      bio: 'Natural, cold-processed soaps made with organic oils and botanical ingredients. Gentle on skin, kind to the earth.',
    },
  });

  const seller4 = await prisma.user.create({
    data: {
      email: 'woodworker@example.com',
      passwordHash,
      role: 'SELLER',
      businessName: 'Rustic Roots Woodworks',
      displayName: 'Rustic Roots Woodworks',
      city: 'Brooklyn',
      state: 'NY',
      industries: ['woodworking'],
      bio: 'Custom cutting boards and kitchen accessories crafted from reclaimed hardwoods. Each piece tells a story.',
    },
  });

  console.log(`Created ${4} sellers and 1 buyer`);

  // ============================================
  // Create Products
  // ============================================
  console.log('Creating products...');

  // Sweet Mary's products
  const product1 = await prisma.product.create({
    data: {
      sellerId: seller1.id,
      name: 'Classic Chocolate Chip Cookies',
      description: 'Our signature chocolate chip cookies, made with real butter and premium chocolate chips. Crispy edges, chewy centers - just like grandma used to make.',
      price: 12.99,
      industry: 'food',
      category: 'baked_goods',
      images: ['/images/products/cookies-1.jpg', '/images/products/cookies-2.jpg'],
      details: {
        ingredients: ['flour', 'butter', 'sugar', 'brown sugar', 'eggs', 'vanilla', 'chocolate chips', 'baking soda', 'salt'],
        allergens: ['wheat', 'eggs', 'milk'],
        unit: 'dozen',
        shelfLife: '5 days',
      },
      status: 'APPROVED',
      jurisdiction: 'CT',
      disclosures: [
        'Made in a home kitchen that also processes tree nuts',
        'Best consumed within 5 days of purchase',
      ],
      compliance: {
        validated: true,
        validatedAt: new Date().toISOString(),
        decision: 'APPROVED',
      },
    },
  });

  const product2 = await prisma.product.create({
    data: {
      sellerId: seller1.id,
      name: 'Artisan Sourdough Bread',
      description: 'Naturally leavened sourdough bread with a crispy crust and tangy, open crumb. Made with a 100-year-old starter.',
      price: 8.99,
      industry: 'food',
      category: 'baked_goods',
      images: ['/images/products/sourdough-1.jpg'],
      details: {
        ingredients: ['flour', 'water', 'salt', 'sourdough starter'],
        allergens: ['wheat'],
        unit: 'loaf',
        shelfLife: '3 days',
      },
      status: 'APPROVED',
      jurisdiction: 'CT',
      disclosures: ['Made in a home kitchen', 'Best consumed within 3 days'],
      compliance: {
        validated: true,
        validatedAt: new Date().toISOString(),
        decision: 'APPROVED',
      },
    },
  });

  const product3 = await prisma.product.create({
    data: {
      sellerId: seller1.id,
      name: 'Seasonal Fruit Jam Trio',
      description: 'Three jars of our small-batch fruit preserves: strawberry, blueberry, and peach. Made with Connecticut-grown fruit when in season.',
      price: 24.99,
      industry: 'food',
      category: 'preserves',
      images: ['/images/products/jams-1.jpg'],
      details: {
        ingredients: ['fruit', 'sugar', 'pectin', 'lemon juice'],
        allergens: [],
        unit: 'set of 3',
        shelfLife: '1 year unopened',
      },
      status: 'APPROVED',
      jurisdiction: 'CT',
      disclosures: ['Made in a home kitchen', 'Refrigerate after opening'],
      compliance: {
        validated: true,
        validatedAt: new Date().toISOString(),
        decision: 'APPROVED',
      },
    },
  });

  // Woodland Candle products
  const product4 = await prisma.product.create({
    data: {
      sellerId: seller2.id,
      name: 'Forest Pine Soy Candle',
      description: 'Transport yourself to a New England forest with this refreshing pine-scented candle. Made with 100% soy wax and essential oils.',
      price: 24.99,
      industry: 'candles',
      category: 'scented_candles',
      images: ['/images/products/candle-pine-1.jpg'],
      details: {
        waxType: 'soy',
        burnTime: '45 hours',
        weight: '8 oz',
      },
      status: 'APPROVED',
      jurisdiction: 'CT',
      disclosures: [
        'Warning: Keep away from flammable materials',
        'Never leave burning candle unattended',
        'Burn time: approximately 45 hours',
      ],
      compliance: {
        validated: true,
        validatedAt: new Date().toISOString(),
        decision: 'APPROVED',
      },
    },
  });

  const product5 = await prisma.product.create({
    data: {
      sellerId: seller2.id,
      name: 'Lavender Dreams Candle',
      description: 'Relaxing lavender scent perfect for unwinding after a long day. Hand-poured in small batches.',
      price: 22.99,
      industry: 'candles',
      category: 'scented_candles',
      images: ['/images/products/candle-lavender-1.jpg'],
      details: {
        waxType: 'soy',
        burnTime: '40 hours',
        weight: '8 oz',
      },
      status: 'APPROVED',
      jurisdiction: 'CT',
      disclosures: [
        'Warning: Keep away from flammable materials',
        'Never leave burning candle unattended',
        'Burn time: approximately 40 hours',
      ],
      compliance: {
        validated: true,
        validatedAt: new Date().toISOString(),
        decision: 'APPROVED',
      },
    },
  });

  // Pure Earth Soaps products
  const product6 = await prisma.product.create({
    data: {
      sellerId: seller3.id,
      name: 'Oatmeal Honey Soap Bar',
      description: 'Gentle, moisturizing soap with colloidal oatmeal and local honey. Perfect for sensitive skin.',
      price: 8.99,
      industry: 'bath_body',
      category: 'soap',
      images: ['/images/products/soap-oatmeal-1.jpg'],
      details: {
        ingredients: ['olive oil', 'coconut oil', 'shea butter', 'oatmeal', 'honey', 'lye'],
        weight: '4 oz',
      },
      status: 'APPROVED',
      jurisdiction: 'CT',
      disclosures: [
        'For external use only',
        'Discontinue use if irritation occurs',
        'Contains bee products',
      ],
      compliance: {
        validated: true,
        validatedAt: new Date().toISOString(),
        decision: 'APPROVED',
      },
    },
  });

  const product7 = await prisma.product.create({
    data: {
      sellerId: seller3.id,
      name: 'Charcoal Detox Soap',
      description: 'Activated charcoal soap for deep cleansing. Tea tree essential oil adds natural antibacterial properties.',
      price: 9.99,
      industry: 'bath_body',
      category: 'soap',
      images: ['/images/products/soap-charcoal-1.jpg'],
      details: {
        ingredients: ['olive oil', 'coconut oil', 'activated charcoal', 'tea tree oil', 'lye'],
        weight: '4 oz',
      },
      status: 'APPROVED',
      jurisdiction: 'CT',
      disclosures: ['For external use only', 'May stain light-colored washcloths'],
      compliance: {
        validated: true,
        validatedAt: new Date().toISOString(),
        decision: 'APPROVED',
      },
    },
  });

  // Rustic Roots products
  const product8 = await prisma.product.create({
    data: {
      sellerId: seller4.id,
      name: 'Walnut End-Grain Cutting Board',
      description: 'Beautiful end-grain cutting board crafted from reclaimed black walnut. Gentle on knife edges and built to last generations.',
      price: 89.99,
      industry: 'woodworking',
      category: 'kitchen',
      images: ['/images/products/cutting-board-1.jpg'],
      details: {
        woodType: 'black walnut',
        dimensions: '16" x 12" x 1.5"',
        finish: 'food-safe mineral oil',
      },
      status: 'APPROVED',
      jurisdiction: 'NY',
      disclosures: [
        'Hand wash only, do not put in dishwasher',
        'Oil monthly with food-safe mineral oil',
        'Made from reclaimed materials - each piece is unique',
      ],
      compliance: {
        validated: true,
        validatedAt: new Date().toISOString(),
        decision: 'APPROVED',
      },
    },
  });

  const product9 = await prisma.product.create({
    data: {
      sellerId: seller4.id,
      name: 'Maple Serving Board',
      description: 'Elegant serving board perfect for charcuterie or appetizers. Features a natural live edge and leather hanging strap.',
      price: 54.99,
      industry: 'woodworking',
      category: 'kitchen',
      images: ['/images/products/serving-board-1.jpg'],
      details: {
        woodType: 'maple',
        dimensions: '18" x 8"',
        finish: 'food-safe finish',
      },
      status: 'APPROVED',
      jurisdiction: 'NY',
      disclosures: ['Food safe finish', 'Hand wash recommended'],
      compliance: {
        validated: true,
        validatedAt: new Date().toISOString(),
        decision: 'APPROVED',
      },
    },
  });

  console.log(`Created ${9} products`);

  // ============================================
  // Create Reviews
  // ============================================
  console.log('Creating reviews...');

  await prisma.review.createMany({
    data: [
      {
        type: 'PRODUCT',
        productId: product1.id,
        sellerId: seller1.id,
        buyerId: buyer.id,
        rating: 5,
        title: 'Best cookies ever!',
        body: 'These cookies are absolutely incredible. The perfect balance of crispy and chewy. My whole family loved them!',
        verifiedPurchase: true,
        helpfulVotes: 12,
      },
      {
        type: 'PRODUCT',
        productId: product4.id,
        sellerId: seller2.id,
        buyerId: buyer.id,
        rating: 5,
        title: 'Smells like a real forest',
        body: "This candle fills my entire living room with the most wonderful pine scent. It's not artificial at all - truly smells like walking through the woods.",
        verifiedPurchase: true,
        helpfulVotes: 8,
      },
      {
        type: 'PRODUCT',
        productId: product6.id,
        sellerId: seller3.id,
        buyerId: buyer.id,
        rating: 4,
        title: 'Great for sensitive skin',
        body: "My skin has never felt better since switching to this soap. The oatmeal is so soothing. Taking off one star only because I wish it lasted a bit longer.",
        verifiedPurchase: true,
        helpfulVotes: 5,
      },
      {
        type: 'PRODUCT',
        productId: product8.id,
        sellerId: seller4.id,
        buyerId: buyer.id,
        rating: 5,
        title: 'Heirloom quality',
        body: "This cutting board is a work of art. The craftsmanship is impeccable and it's so beautiful I almost don't want to use it. Almost.",
        verifiedPurchase: true,
        helpfulVotes: 15,
      },
    ],
  });

  console.log(`Created ${4} reviews`);

  // ============================================
  // Create Portfolio Items
  // ============================================
  console.log('Creating portfolio items...');

  await prisma.portfolioItem.createMany({
    data: [
      {
        sellerId: seller1.id,
        title: 'Holiday Cookie Collection',
        description: 'Custom holiday cookie boxes for the 2023 season. Each set included decorated sugar cookies, gingerbread, and our signature chocolate chip.',
        images: ['/images/portfolio/holiday-cookies.jpg'],
        industry: 'food',
        category: 'custom_orders',
      },
      {
        sellerId: seller1.id,
        title: 'Wedding Dessert Table',
        description: 'Full dessert table for a 150-guest wedding featuring assorted cookies, mini pies, and a stunning three-tier cookie tower.',
        images: ['/images/portfolio/wedding-desserts.jpg'],
        industry: 'food',
        category: 'events',
      },
      {
        sellerId: seller2.id,
        title: 'Corporate Gift Set',
        description: 'Custom candle gift sets created for a local tech company. Featured their brand colors and custom scent blend.',
        images: ['/images/portfolio/corporate-candles.jpg'],
        industry: 'candles',
        category: 'custom_orders',
      },
      {
        sellerId: seller4.id,
        title: 'Restaurant Serving Boards',
        description: 'Set of 20 custom serving boards for a farm-to-table restaurant in Brooklyn. Each board features the restaurant\'s logo.',
        images: ['/images/portfolio/restaurant-boards.jpg'],
        industry: 'woodworking',
        category: 'commercial',
      },
    ],
  });

  console.log(`Created ${4} portfolio items`);

  // ============================================
  // Create Sample Order
  // ============================================
  console.log('Creating sample order...');

  await prisma.order.create({
    data: {
      buyerId: buyer.id,
      sellerId: seller1.id,
      status: 'COMPLETED',
      subtotal: 25.98,
      total: 25.98,
      fulfillmentType: 'PICKUP',
      deliveryAddress: '123 Main St, Hartford, CT 06103',
      deliveryNotes: 'Ring doorbell, I work from home',
      completedAt: new Date(),
      items: {
        create: [
          {
            productId: product1.id,
            quantity: 2,
            unitPrice: 12.99,
            total: 25.98,
          },
        ],
      },
      messages: {
        create: [
          {
            senderId: buyer.id,
            message: 'Hi! Can I pick up on Saturday around 2pm?',
          },
          {
            senderId: seller1.id,
            message: 'Saturday at 2pm works great! See you then.',
          },
        ],
      },
    },
  });

  console.log(`Created 1 sample order`);

  // ============================================
  // Create Favorites
  // ============================================
  console.log('Creating favorites...');

  await prisma.favorite.createMany({
    data: [
      { userId: buyer.id, productId: product1.id },
      { userId: buyer.id, productId: product4.id },
      { userId: buyer.id, productId: product8.id },
    ],
  });

  console.log(`Created ${3} favorites`);

  console.log('\n✅ Database seeded successfully!');
  console.log('\n📧 Test Accounts:');
  console.log('   Buyer: buyer@example.com / password123');
  console.log('   Seller 1: sweetmary@example.com / password123');
  console.log('   Seller 2: candlemaker@example.com / password123');
  console.log('   Seller 3: soapartisan@example.com / password123');
  console.log('   Seller 4: woodworker@example.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
