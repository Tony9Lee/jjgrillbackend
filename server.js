require("dotenv").config(); // ✅ Load .env first

const express = require("express");
const cors = require("cors");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

const app = express();

app.use(
  cors({
    origin: "http://localhost:3000", // ✅ front-end origin
    credentials: true,
  })
);
app.use(express.json());

app.post("/create-payment-intent", async (req, res) => {
  const { cart, customerName } = req.body;

  if (!Array.isArray(cart)) {
    return res.status(400).json({ error: "Invalid cart format" });
  }

  const amount = cart.reduce((sum, item) => sum + item.price * 100, 0); // in cents

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: "usd",
      metadata: {
        customerName: customerName || "Guest",
        orderId: Date.now().toString(),
      },
    });
    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(4242, () => console.log("✅ Server running on port 4242"));
