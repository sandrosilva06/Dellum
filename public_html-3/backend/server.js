/* ═══════════════════════════════════════
   DELLUM — Backend Stripe
   backend/server.js
═══════════════════════════════════════ */
const express = require('express');
const cors    = require('cors');
const stripe  = require('stripe')(process.env.STRIPE_SECRET_KEY);

const app = express();
app.use(cors());
app.use(express.json());

const SHIPPING_FEE = 500; // €5.00 em cêntimos

// POST /create-checkout-session
app.post('/create-checkout-session', async (req, res) => {
  const { items } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'Carrinho vazio' });
  }

  // Converter itens do carrinho em line_items do Stripe
  const lineItems = items.map(item => ({
    price_data: {
      currency: 'eur',
      product_data: {
        name: item.name,
        description: item.size ? `Tamanho: ${item.size}` : undefined,
      },
      unit_amount: Math.round(item.price * 100), // converter para cêntimos
    },
    quantity: item.qty,
  }));

  // Adicionar portes de envio
  lineItems.push({
    price_data: {
      currency: 'eur',
      product_data: {
        name: 'Envio CTT/DHL',
        description: 'Entrega para Portugal Continental',
      },
      unit_amount: SHIPPING_FEE,
    },
    quantity: 1,
  });

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card', 'mb_way', 'multibanco', 'klarna', 'apple_pay', 'revolut_pay'],
      line_items: lineItems,
      mode: 'payment',
      locale: 'pt',
      success_url: `${process.env.FRONTEND_URL}/sucesso.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url:  `${process.env.FRONTEND_URL}/?cancelled=true`,
      shipping_address_collection: {
        allowed_countries: ['PT'],
      },
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error('Erro Stripe:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// Health check
app.get('/', (req, res) => res.json({ status: 'Dellum backend online' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor a correr na porta ${PORT}`));
