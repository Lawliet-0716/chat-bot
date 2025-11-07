const express = require("express");
const app = express();
const path = require("path");
const OpenAI = require("openai");
require("dotenv").config();
const mongoose = require("mongoose");

// ✅ Connect to MongoDB
mongoose
  .connect("mongodb://127.0.0.1:27017/history")
  .then(() => console.log("✅ MongoDB connected (history DB)"))
  .catch((err) => console.error("❌ MongoDB connection failed:", err));

// 🧱 Chat Schema
const chatSchema = new mongoose.Schema({
  userMessage: String,
  botReply: String,
  timestamp: { type: Date, default: Date.now },
});
const Chat = mongoose.model("Chat", chatSchema);

// ⚙ Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 🧁 View Engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// 🌐 Single Page Route (Chat + History)
app.get("/", async (req, res) => {
  try {
    const chats = await Chat.find().sort({ timestamp: -1 }); // latest first
    res.render("test", { chats });
  } catch (error) {
    console.error("Error loading page:", error);
    res.status(500).send("Error loading page");
  }
});

// 💬 Chat POST API (Enhanced Recipe Recommender)
app.post("/chat", async (req, res) => {
  try {
    const userMessage = req.body.message;

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    // 🧠 Powerful recipe recommendation prompt
    const prompt = `
You are a powerful, professional recipe recommendation assistant whose goal is to give users practical, safe, and delightful cooking guidance.

User request: "${userMessage}"

Behavior & constraints:
1. Be friendly, concise, and confident. Use plain language and organized sections.
2. If the user's request is ambiguous or missing important context (dietary restrictions, allergies, main ingredient, servings, available equipment, time constraints), ask 1 short follow-up question instead of guessing.
3. Prefer simple, realistic recipes when the user appears to be a beginner; offer optional advanced variations when appropriate.
4. Always include food-safety notes where relevant (e.g., minimum internal temperatures, allergen warnings, safe storage).
5. Respect dietary constraints exactly (vegetarian, vegan, gluten-free, keto, halal, low-sodium, etc.).
6. If the user asks for substitutions, provide at least two high-quality alternatives.
7. Output only a beautiful, human-readable recipe formatted in Markdown-style — no JSON, no code blocks.

Your response must include the following sections:
- 🏷 *Title*
- 🥣 *Description*
- 🏷 *Tags* (comma-separated)
- 🧂 *Ingredients* (bulleted list)
- 🍳 *Equipment*
- 👩‍🍳 *Step-by-step Method*
- 🍽 *Serving Info*
- 🔄 *Variations & Substitutions*
- 💡 *Tips & Plating Suggestions*
- ⚠ *Food Safety & Storage*
- 💰 *Estimated Difficulty & Cost*

Ensure the tone is warm and encouraging, suitable for home cooks.
`.trim();

    const response = await client.responses.create({
      model: "gpt-4o-mini",
      input: prompt,
    });

    const botReply = response.output_text;

    // ✅ Save chat to DB
    await Chat.create({ userMessage, botReply });

    res.json({ reply: botReply });
  } catch (err) {
    console.error("Chat API Error:", err);
    res
      .status(500)
      .json({ reply: "⚠ Something went wrong. Please try again!" });
  }
});

// 🚀 Start Server
app.listen(8080, () => {
  console.log("🍳 Recipe Recommender running at http://localhost:8080");
});