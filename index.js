// Import dependencies
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import Stripe from "stripe";

// Initialize Stripe (replace with your real test secret key)
const stripe = new Stripe("sk_test_1234YOURKEYHERE");

// Setup __dirname in ES module style
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(".")); // serve index.html, CSS, etc.

// === Public API routes (for homepage) ===
app.get("/api/campaigns", (req, res) => {
  res.json([
    { id: 1, title: "Education Fund", goal: 5000, raised: 1200 },
    { id: 2, title: "Healthcare Support", goal: 8000, raised: 3000 },
    { id: 3, title: "Veteran Housing", goal: 10000, raised: 4500 }
  ]);
});

// === Stripe donation route ===
app.post("/api/donate", async (req, res) => {
  try {
    const { amount } = req.body;

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100, // Stripe works in cents
      currency: "usd",
      automatic_payment_methods: { enabled: true },
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error("Stripe error:", error);
    res.status(500).json({ error: "Payment failed" });
  }
});

// === Admin route (later protect with login) ===
app.get("/api/admin/dashboard", (req, res) => {
  res.json({
    totalCampaigns: 3,
    totalDonations: 8700,
    activeDonors: 42
  });
});

// Route root (/) to index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});