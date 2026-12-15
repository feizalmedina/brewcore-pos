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
    const { items, paymentMethod, cashPaid, customerName } = req.body;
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

    const tax = Math.round(subtotal * 0.1);
    const total = subtotal + tax;
    if (paymentMethod === 'Cash' && Number(cashPaid) < total) {
      return res.status(400).json({ error: 'Uang tunai kurang dari total bayar' });
    }

    // Fase 2: Eksekusi pengurangan stok & penyimpanan invoice
    const detailedItems = items.map(item => {
      const menu = db.menus.find(m => m.id === item.id);
      menu.stock -= item.qty;
      return { id: menu.id, name: menu.name, price: menu.price, qty: item.qty };
    });

    const order = {
      id: 'INV-' + Date.now().toString().slice(-6),
      customerName: (customerName || '').trim() || 'Walk-in Guest',
      items: detailedItems,
      subtotal,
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

  app.post('/api/menus/:id/restock', (req, res) => {
    const db = loadDB();
    const menu = db.menus.find(m => m.id === Number(req.params.id));
    if (!menu) return res.status(404).json({ error: 'Menu tidak ditemukan' });
    menu.stock += Number(req.body.qty || 10);
    saveDB(db);
    res.json(menu);
  });

  return app;
}

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  createApp().listen(PORT, () => console.log(`Server siap di http://localhost:${PORT}`));
}

module.exports = { createApp };
