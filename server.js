const express = require('express');
const fs = require('fs');
const path = require('path');

function createApp(dbPath = path.join(__dirname, 'db.json')) {
  const app = express();
  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'public')));

  function loadDB() {
    if (!fs.existsSync(dbPath)) {
      const initial = {
        menus: [
          { id: 1, name: 'Espresso', category: 'Coffee', price: 18000, stock: 25 },
          { id: 2, name: 'Americano', category: 'Coffee', price: 22000, stock: 20 },
          { id: 3, name: 'Caffe Latte', category: 'Coffee', price: 26000, stock: 18 },
          { id: 4, name: 'Kopi Susu Gula Aren', category: 'Signature', price: 25000, stock: 15 },
          { id: 5, name: 'Matcha Latte', category: 'Non-Coffee', price: 28000, stock: 10 },
          { id: 6, name: 'Butter Croissant', category: 'Pastry', price: 24000, stock: 4 }
        ],
        orders: []
      };
      fs.writeFileSync(dbPath, JSON.stringify(initial, null, 2));
    }
    return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  }

  function saveDB(data) {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
  }

  app.get('/api/state', (req, res) => {
    res.json(loadDB());
  });

  app.post('/api/orders', (req, res) => {
    const { items, paymentMethod, cashPaid, customerName, promoCode } = req.body;
    if (!items || !items.length) return res.status(400).json({ error: 'Keranjang kosong' });

    const db = loadDB();
    let subtotal = 0;

    // Fase 1: Validasi stok secara atomik sebelum ada perubahan data
    for (const item of items) {
      const menu = db.menus.find(m => m.id === item.id);
      if (!menu) return res.status(404).json({ error: `Menu ID ${item.id} tidak ditemukan` });
      if (menu.stock < item.qty) {
        return res.status(400).json({ error: `Stok ${menu.name} tidak mencukupi (sisa ${menu.stock})` });
      }
      subtotal += menu.price * item.qty;
    }

    const discount = (promoCode || '').trim().toUpperCase() === 'BREW10' ? Math.round(subtotal * 0.1) : 0;
    const afterDiscount = subtotal - discount;
    const tax = Math.round(afterDiscount * 0.1);
    const total = afterDiscount + tax;
    if (paymentMethod === 'Cash' && Number(cashPaid) < total) {
      return res.status(400).json({ error: 'Uang tunai kurang dari total bayar' });
    }

    // Fase 2: Eksekusi pengurangan stok & penyimpanan invoice
    const detailedItems = items.map(item => {
      const menu = db.menus.find(m => m.id === item.id);
      menu.stock -= item.qty;
      return { id: menu.id, name: menu.name, price: menu.price, qty: item.qty, note: (item.note || '').trim() };
    });

    const order = {
      id: 'INV-' + Date.now().toString().slice(-6),
      customerName: (customerName || '').trim() || 'Walk-in Guest',
      items: detailedItems,
      subtotal,
      discount,
      tax,
      total,
      paymentMethod: paymentMethod || 'QRIS',
      cashPaid: paymentMethod === 'Cash' ? Number(cashPaid) : total,
      change: paymentMethod === 'Cash' ? Number(cashPaid) - total : 0,
      createdAt: new Date().toISOString()
    };

    db.orders.unshift(order);
    saveDB(db);
    res.status(201).json(order);
  });


  app.post('/api/menus', (req, res) => {
    const { name, category, price, stock } = req.body;
    if (!name || !price) return res.status(400).json({ error: 'Nama dan harga menu wajib diisi' });
    const db = loadDB();
    const nextId = db.menus.reduce((max, m) => Math.max(max, m.id), 0) + 1;
    const newMenu = {
      id: nextId,
      name: name.trim(),
      category: (category || 'Coffee').trim(),
      price: Number(price),
      stock: Number(stock || 15)
    };
    db.menus.push(newMenu);
    saveDB(db);
    res.status(201).json(newMenu);
  });

  app.post('/api/menus/:id/restock', (req, res) => {
    const db = loadDB();
    const menu = db.menus.find(m => m.id === Number(req.params.id));
    if (!menu) return res.status(404).json({ error: 'Menu tidak ditemukan' });
    menu.stock += Number(req.body.qty || 10);
    saveDB(db);
    res.json(menu);
  });


  app.patch('/api/menus/:id', (req, res) => {
    const db = loadDB();
    const menu = db.menus.find(m => m.id === Number(req.params.id));
    if (!menu) return res.status(404).json({ error: 'Menu tidak ditemukan' });
    if (req.body.price !== undefined) menu.price = Number(req.body.price);
    if (req.body.name) menu.name = req.body.name.trim();
    saveDB(db);
    res.json(menu);
  });

  app.delete('/api/menus/:id', (req, res) => {
    const db = loadDB();
    const idx = db.menus.findIndex(m => m.id === Number(req.params.id));
    if (idx === -1) return res.status(404).json({ error: 'Menu tidak ditemukan' });
    db.menus.splice(idx, 1);
    saveDB(db);
    res.json({ ok: true });
  });

  return app;
}

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  createApp().listen(PORT, () => console.log(`Server siap di http://localhost:${PORT}`));
}

module.exports = { createApp };
