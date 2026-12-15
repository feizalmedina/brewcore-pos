const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { createApp } = require('../server');

const TEST_DB = path.join(__dirname, 'test-db.json');

test('BrewCore POS — Alur Transaksi & Atomic Stock Validation', async (t) => {
  if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
  const app = createApp(TEST_DB);
  const server = app.listen(0);
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  t.after(() => {
    server.close();
    if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
  });

  await t.test('1. Checkout valid memotong stok dan menghitung pajak 10%', async () => {
    const res = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Meja 01',
        paymentMethod: 'Cash',
        cashPaid: 50000,
        items: [{ id: 1, qty: 2 }] // 2x Espresso @18.000 = 36.000 + pajak 3.600 = 39.600
      })
    });
    const order = await res.json();
    assert.equal(res.status, 201);
    assert.equal(order.subtotal, 36000);
    assert.equal(order.tax, 3600);
    assert.equal(order.total, 39600);
    assert.equal(order.change, 10400);

    const stateRes = await fetch(`${baseUrl}/api/state`);
    const state = await stateRes.json();
    const espresso = state.menus.find(m => m.id === 1);
    assert.equal(espresso.stock, 23); // Stok awal 25 - 2 = 23
  });

  await t.test('2. Menolak transaksi jika stok kurang tanpa merusak stok item lain (Atomic)', async () => {
    const res = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        paymentMethod: 'QRIS',
        items: [
          { id: 1, qty: 1 },  // Espresso tersedia
          { id: 6, qty: 99 }  // Croissant stoknya hanya 4 -> harus ditolak!
        ]
      })
    });
    assert.equal(res.status, 400);

    // Pastikan stok Espresso tetap 23 (tidak ikut terpotong)
    const state = await (await fetch(`${baseUrl}/api/state`)).json();
    assert.equal(state.menus.find(m => m.id === 1).stock, 23);
  });

  await t.test('3. Menolak pembayaran tunai jika uang kurang dari total bayar', async () => {
    const res = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        paymentMethod: 'Cash',
        cashPaid: 10000,
        items: [{ id: 2, qty: 1 }] // Americano 22.000 + pajak 2.200 = 24.200
      })
    });
    assert.equal(res.status, 400);
  });

  await t.test('4. Endpoint restock menambah stok menu dengan akurat', async () => {
    const res = await fetch(`${baseUrl}/api/menus/6/restock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ qty: 10 })
    });
    const updated = await res.json();
    assert.equal(res.status, 200);
    assert.equal(updated.stock, 14); // Stok awal 4 + 10 = 14
  });
});
