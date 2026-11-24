/**
 * Deterministic fake-data seed. Re-runnable: wipes the seeded tables first.
 * Run: pnpm run seed   (or: npx prisma db seed)
 */
import * as bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../src/generated/prisma/client';
import { AddressNormalizer } from '../../src/address/utils/address-normalizer';

// ---------------------------------------------------------------- config
const COUNTS = {
  addresses: 120,
  users: 150,
  products: 300,
  orders: 200,
  posts: 250,
  recommendations: 400,
};
const SEED_PASSWORD = 'Passw0rd!';
const BASE_DATE = new Date('2026-01-01T00:00:00Z');

// ------------------------------------------------------------ randomness
// Fixed-seed PRNG so every run produces the exact same dataset.
let state = 0x9e3779b9;
function rnd(): number {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const int = (min: number, max: number) =>
  min + Math.floor(rnd() * (max - min + 1));
const pick = <T>(arr: readonly T[]): T => arr[int(0, arr.length - 1)];
const money = (min: number, max: number) =>
  Math.round((min + rnd() * (max - min)) * 100) / 100;
const uuid = () => {
  const hex = '0123456789abcdef';
  let s = '';
  for (let i = 0; i < 32; i++) s += hex[int(0, 15)];
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-4${s.slice(13, 16)}-${'89ab'[int(0, 3)]}${s.slice(17, 20)}-${s.slice(20)}`;
};
const daysAgo = (d: number) => new Date(BASE_DATE.getTime() - d * 86_400_000);

// ----------------------------------------------------------- word banks
const FIRST = ['Ana','Bruno','Carla','Diego','Elena','Felipe','Grace','Hugo','Iris','Joao','Karin','Lucas','Maya','Nuno','Olivia','Pedro','Quinn','Rita','Samir','Tania','Ugo','Vera','Wes','Xena','Yuri','Zoe','Alice','Bento','Clara','Davi'];
const LAST = ['Almeida','Barros','Costa','Duarte','Esteves','Ferreira','Gomes','Henriques','Infante','Jardim','Klein','Lopes','Moreira','Nunes','Oliveira','Pinto','Queiroz','Ramos','Santos','Teixeira','Ursini','Vieira','Wagner','Xavier','Yamada','Zanetti'];
const CITIES: ReadonlyArray<[string, string, string, string]> = [
  ['Austin', 'TX', '73301', 'US'],
  ['Denver', 'CO', '80202', 'US'],
  ['Seattle', 'WA', '98101', 'US'],
  ['Chicago', 'IL', '60601', 'US'],
  ['Lisbon', 'Lisboa', '1000-001', 'PT'],
  ['Porto', 'Porto', '4000-007', 'PT'],
  ['Sao Paulo', 'SP', '01310-000', 'BR'],
  ['Rio de Janeiro', 'RJ', '20040-020', 'BR'],
  ['Toronto', 'ON', 'M5H 2N2', 'CA'],
  ['Berlin', 'BE', '10115', 'DE'],
  ['Madrid', 'MD', '28001', 'ES'],
  ['Dublin', 'D', 'D02 XY45', 'IE'],
];
const STREETS = ['Oak Street','Maple Avenue','Rua das Flores','Cedar Lane','Avenida Paulista','Harbor Road','Pine Boulevard','Rua do Carmo','Elm Court','King Street'];
const ADJ = ['Compact','Premium','Rustic','Sleek','Ergonomic','Handcrafted','Modular','Vintage','Lightweight','Insulated','Wireless','Adjustable'];
const NOUN = ['Kettle','Backpack','Desk Lamp','Headphones','Chair','Notebook','Blender','Keyboard','Jacket','Mug','Monitor','Sneakers','Toolkit','Speaker','Watch','Planter'];
const REVIEW_TITLES = ['Exactly as described','Great quality','Would buy again','Not what I expected','Solid value','Disappointed','Daily driver now','Better than the photos','Mixed feelings','Arrived fast'];
const REVIEW_BODIES = ['Build quality is better than the price suggests.','Shipping was quick and the packaging was solid.','Works fine, but the finish scratches easily.','Using it every day for a month with no issues.','The colour is a bit off compared to the listing.','Does the job, nothing more, nothing less.','Support replaced it without any fuss.'];
const REASONS = ['Frequently bought with items in your order history','Similar to products you purchased recently','Popular with customers who bought the same category','Complements an item already in your cart'];

const CATEGORY_TREE: ReadonlyArray<[string, readonly string[]]> = [
  ['Electronics', ['Audio', 'Computers', 'Wearables', 'Accessories']],
  ['Home & Kitchen', ['Cookware', 'Small Appliances', 'Furniture', 'Decor']],
  ['Clothing', ['Men', 'Women', 'Footwear', 'Outerwear']],
  ['Sports & Outdoors', ['Camping', 'Fitness', 'Cycling']],
  ['Beauty', ['Haircare', 'Skincare']],
  ['Office', ['Stationery', 'Desk Setup']],
  ['Toys & Games', ['Board Games', 'Puzzles']],
  ['Pets', ['Dogs', 'Cats']],
];

// Order status -> payment status. PENDING orders have no payment row yet.
const ORDER_STATUSES = ['PENDING','CONFIRMED','PROCESSING','SHIPPED','DELIVERED','DELIVERED','DELIVERED','CANCELLED','REFUNDED'] as const;
const PAYMENT_FOR_ORDER: Record<string, string | null> = {
  PENDING: null,
  CONFIRMED: 'COMPLETED',
  PROCESSING: 'COMPLETED',
  SHIPPED: 'COMPLETED',
  DELIVERED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  REFUNDED: 'REFUNDED',
};

// ----------------------------------------------------------------- main
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function wipe() {
  // Reverse FK order.
  await prisma.recommendation.deleteMany();
  await prisma.purchase_history.deleteMany();
  await prisma.post.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.order_item.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cart_item.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();
  await prisma.address.deleteMany();
}

async function main() {
  const url = process.env.DATABASE_URL ?? '';
  if (!url) throw new Error('DATABASE_URL is not set');
  if (
    !/@(localhost|127\.0\.0\.1|postgres|db)[:/]/.test(url) &&
    process.env.SEED_FORCE !== '1'
  ) {
    throw new Error(
      `Refusing to wipe/seed a non-local database (${url.replace(/\/\/.*@/, '//***@')}). Set SEED_FORCE=1 to override.`,
    );
  }

  console.log('Wiping seeded tables...');
  await wipe();

  // ---------------------------------------------------------- addresses
  const addresses = Array.from({ length: COUNTS.addresses }, (_, i) => {
    const [city, region, postal, country] = CITIES[i % CITIES.length];
    // The street number carries the index, so normalized_key stays unique.
    const street = `${100 + i} ${pick(STREETS)}`;
    return {
      address_id: uuid(),
      street,
      city,
      state: region,
      postal_code: postal,
      country,
      normalized_key: AddressNormalizer.buildKey({
        street,
        city,
        state: region,
        postalCode: postal,
        countryCode: country,
      }),
    };
  });
  await prisma.address.createMany({ data: addresses });

  // --------------------------------------------------------------- users
  const password_hash = await bcrypt.hash(SEED_PASSWORD, 10);
  const users = Array.from({ length: COUNTS.users }, (_, i) => {
    const first_name = pick(FIRST);
    const last_name = pick(LAST);
    return {
      id: uuid(),
      first_name,
      last_name,
      email: `${first_name}.${last_name}${i}@example.com`.toLowerCase(),
      photo_url: rnd() < 0.6 ? `https://i.pravatar.cc/200?img=${int(1, 70)}` : null,
      address_id: rnd() < 0.85 ? pick(addresses).address_id : null,
      role: i < 2 ? ('ADMIN' as const) : ('USER' as const),
      password_hash,
      created_at: daysAgo(int(60, 540)),
      updated_at: daysAgo(int(0, 59)),
    };
  });
  await prisma.user.createMany({ data: users });

  // ---------------------------------------------------------- categories
  const roots = CATEGORY_TREE.map(([name]) => ({
    category_id: uuid(),
    name,
    description: `Everything in ${name}.`,
    parent_category_id: null as string | null,
  }));
  const leaves = CATEGORY_TREE.flatMap(([name, subs], i) =>
    subs.map((sub) => ({
      category_id: uuid(),
      name: sub,
      description: `${sub} products within ${name}.`,
      parent_category_id: roots[i].category_id,
    })),
  );
  await prisma.category.createMany({ data: roots });
  await prisma.category.createMany({ data: leaves });

  // ------------------------------------------------------------ products
  const products = Array.from({ length: COUNTS.products }, (_, i) => ({
    prod_id: uuid(),
    sku: `SKU-${String(i + 1).padStart(5, '0')}`,
    name: `${pick(ADJ)} ${pick(NOUN)}`,
    description: `${pick(ADJ)} ${pick(NOUN).toLowerCase()} built for everyday use. Ships in recyclable packaging.`,
    photo_url: `https://picsum.photos/seed/prod${i}/600/600`,
    price: money(7.5, 1499),
    stock_qty: rnd() < 0.08 ? 0 : int(1, 500),
    is_active: rnd() < 0.92,
    category_id: pick(leaves).category_id,
    created_at: daysAgo(int(30, 600)),
    updated_at: daysAgo(int(0, 29)),
  }));
  await prisma.product.createMany({ data: products });
  const priceOf = new Map(products.map((p) => [p.prod_id, p.price]));

  // --------------------------------------------------------------- carts
  // One cart per user. CONVERTED carts are left empty (they became orders).
  const carts = users.map((u) => {
    const created = daysAgo(int(0, 120));
    return {
      cart_id: uuid(),
      user_id: u.id,
      status: pick(['ACTIVE', 'ACTIVE', 'ABANDONED', 'CONVERTED'] as const),
      created_at: created,
      updated_at: created,
    };
  });
  await prisma.cart.createMany({ data: carts });

  const cartItems: any[] = [];
  for (const cart of carts) {
    if (cart.status === 'CONVERTED') continue;
    const chosen = new Set<string>();
    for (let n = int(1, 4); n > 0; n--) {
      const p = pick(products);
      if (chosen.has(p.prod_id)) continue;
      chosen.add(p.prod_id);
      cartItems.push({
        cart_item_id: uuid(),
        cart_id: cart.cart_id,
        prod_id: p.prod_id,
        quantity: int(1, 3),
        price_at_add: p.price,
      });
    }
  }
  await prisma.cart_item.createMany({ data: cartItems });

  // -------------------------------------------------- orders + children
  const orders: any[] = [];
  const orderItems: any[] = [];
  const payments: any[] = [];
  const history: any[] = [];

  for (let i = 0; i < COUNTS.orders; i++) {
    const user = pick(users);
    const status = pick(ORDER_STATUSES);
    const createdAt = daysAgo(int(1, 400));
    const order_id = uuid();
    const chosen = new Set<string>();
    let total = 0;

    for (let n = int(1, 3); n > 0; n--) {
      const p = pick(products);
      if (chosen.has(p.prod_id)) continue;
      chosen.add(p.prod_id);
      const quantity = int(1, 4);
      const price_at_purchase = priceOf.get(p.prod_id)!;
      total += quantity * price_at_purchase;
      orderItems.push({
        order_item_id: uuid(),
        order_id,
        prod_id: p.prod_id,
        quantity,
        price_at_purchase,
      });
      // Purchase history only mirrors orders that were actually paid for.
      if (PAYMENT_FOR_ORDER[status] === 'COMPLETED') {
        history.push({
          history_id: uuid(),
          user_id: user.id,
          order_id,
          prod_id: p.prod_id,
          quantity,
          price_paid: price_at_purchase,
          purchased_at: createdAt,
        });
      }
    }
    total = Math.round(total * 100) / 100;

    orders.push({
      order_id,
      user_id: user.id,
      // Orders ship to the user's address; users without one get any address.
      address_id: user.address_id ?? pick(addresses).address_id,
      status,
      total,
      created_at: createdAt,
      updated_at: createdAt,
    });

    const paymentStatus = PAYMENT_FOR_ORDER[status];
    if (paymentStatus) {
      payments.push({
        payment_id: uuid(),
        order_id,
        provider: 'stripe',
        transaction_id: `pi_test_${uuid().replace(/-/g, '').slice(0, 24)}`,
        status: paymentStatus,
        amount: total,
        created_at: createdAt,
        updated_at: createdAt,
      });
    }
  }
  await prisma.order.createMany({ data: orders });
  await prisma.order_item.createMany({ data: orderItems });
  await prisma.payment.createMany({ data: payments });
  await prisma.purchase_history.createMany({ data: history });

  // --------------------------------------------------------------- posts
  // Reviews only come from users who actually bought the product.
  const seenReview = new Set<string>();
  const posts: any[] = [];
  for (let i = 0; i < COUNTS.posts * 5 && posts.length < COUNTS.posts; i++) {
    if (history.length === 0) break;
    const h = pick(history);
    const key = `${h.user_id}|${h.prod_id}`;
    if (seenReview.has(key)) continue;
    seenReview.add(key);
    const created = new Date(h.purchased_at.getTime() + int(1, 20) * 86_400_000);
    posts.push({
      post_id: uuid(),
      author_id: h.user_id,
      product_id: h.prod_id,
      title: pick(REVIEW_TITLES),
      rating: int(1, 5),
      comment: rnd() < 0.75 ? pick(REVIEW_BODIES) : null,
      created_at: created,
      updated_at: created,
    });
  }
  await prisma.post.createMany({ data: posts });

  // ----------------------------------------------------- recommendations
  // Mirrors one batch run: users with >=3 purchases get CF, the rest popularity.
  const purchaseCount = new Map<string, number>();
  const purchasedPairs = new Set<string>();
  for (const h of history) {
    purchaseCount.set(h.user_id, (purchaseCount.get(h.user_id) ?? 0) + 1);
    purchasedPairs.add(`${h.user_id}|${h.prod_id}`);
  }
  const activeProducts = products.filter((p) => p.is_active);
  const recommendations: any[] = [];
  const seenRec = new Set<string>();
  for (
    let i = 0;
    i < COUNTS.recommendations * 5 &&
    recommendations.length < COUNTS.recommendations;
    i++
  ) {
    const user = pick(users);
    const product = pick(activeProducts);
    const key = `${user.id}|${product.prod_id}`;
    // The schema has no unique constraint on (user, product), but a single
    // batch run never emits the same pair twice nor recommends an owned item.
    if (seenRec.has(key) || purchasedPairs.has(key)) continue;
    seenRec.add(key);
    const coldStart = (purchaseCount.get(user.id) ?? 0) < 3;
    recommendations.push({
      recommendation_id: uuid(),
      user_id: user.id,
      prod_id: product.prod_id,
      score:
        Math.round(
          (coldStart ? 0.2 + rnd() * 0.4 : 0.45 + rnd() * 0.55) * 10000,
        ) / 10000,
      reason: coldStart ? 'Top seller overall' : pick(REASONS),
      model_version: coldStart ? 'popularity-v1' : 'item-cf-v1',
      is_dismissed: rnd() < 0.1,
      generated_at: daysAgo(int(0, 3)),
    });
  }
  await prisma.recommendation.createMany({ data: recommendations });

  console.table({
    addresses: addresses.length,
    users: users.length,
    categories: roots.length + leaves.length,
    products: products.length,
    carts: carts.length,
    cart_items: cartItems.length,
    orders: orders.length,
    order_items: orderItems.length,
    payments: payments.length,
    purchase_history: history.length,
    posts: posts.length,
    recommendations: recommendations.length,
  });
}

// Exported so the spec can await the run; also the normal entrypoint.
export const seedRun = main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
