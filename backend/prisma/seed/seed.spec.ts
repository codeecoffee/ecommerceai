/**
 * Runs the seed against an in-memory fake Prisma client and asserts that every
 * generated foreign key resolves and every unique column really is unique.
 * No database required.
 */
const rows: Record<string, any[]> = {};

jest.mock('@prisma/adapter-pg', () => ({ PrismaPg: class {} }));
jest.mock('../../src/generated/prisma/client', () => ({
  PrismaClient: class {
    $disconnect = async () => {};
    constructor() {
      return new Proxy(this as any, {
        get: (target: any, key: string) =>
          key in target
            ? target[key]
            : {
                deleteMany: async () => {},
                createMany: async ({ data }: any) => {
                  (rows[key] ??= []).push(...data);
                },
              },
      });
    }
  },
}));

process.env.DATABASE_URL = 'postgresql://u:p@localhost:5432/seedtest';

const ids = (table: string, key: string) =>
  new Set(rows[table].map((r) => r[key]));

describe('seed data', () => {
  beforeAll(async () => {
    await require('./seed').seedRun;
  }, 30_000);

  it.each([
    ['user', 'address_id', 'address', 'address_id'],
    ['category', 'parent_category_id', 'category', 'category_id'],
    ['product', 'category_id', 'category', 'category_id'],
    ['cart', 'user_id', 'user', 'id'],
    ['cart_item', 'cart_id', 'cart', 'cart_id'],
    ['cart_item', 'prod_id', 'product', 'prod_id'],
    ['order', 'user_id', 'user', 'id'],
    ['order', 'address_id', 'address', 'address_id'],
    ['order_item', 'order_id', 'order', 'order_id'],
    ['order_item', 'prod_id', 'product', 'prod_id'],
    ['payment', 'order_id', 'order', 'order_id'],
    ['purchase_history', 'order_id', 'order', 'order_id'],
    ['purchase_history', 'user_id', 'user', 'id'],
    ['post', 'author_id', 'user', 'id'],
    ['post', 'product_id', 'product', 'prod_id'],
    ['recommendation', 'user_id', 'user', 'id'],
    ['recommendation', 'prod_id', 'product', 'prod_id'],
  ])('%s.%s references an existing %s', (child, fk, parent, pk) => {
    const parentIds = ids(parent, pk);
    const orphans = rows[child].filter(
      (r) => r[fk] != null && !parentIds.has(r[fk]),
    );
    expect(orphans).toHaveLength(0);
  });

  it.each([
    ['address', 'normalized_key'],
    ['user', 'email'],
    ['product', 'sku'],
    ['order', 'order_id'],
    ['payment', 'order_id'],
  ])('%s.%s is unique', (table, key) => {
    expect(ids(table, key).size).toBe(rows[table].length);
  });

  it('order totals and payment amounts match their items', () => {
    const sums: Record<string, number> = {};
    for (const i of rows.order_item) {
      sums[i.order_id] = (sums[i.order_id] ?? 0) + i.quantity * i.price_at_purchase;
    }
    for (const o of rows.order) {
      expect(o.total).toBeCloseTo(sums[o.order_id], 2);
    }
    const totals = new Map(rows.order.map((o) => [o.order_id, o.total]));
    for (const p of rows.payment) {
      expect(p.amount).toBe(totals.get(p.order_id));
    }
  });

  it('every table has rows', () => {
    for (const [table, data] of Object.entries(rows)) {
      expect(data.length).toBeGreaterThan(0);
      expect(table).toBeTruthy();
    }
  });
});
