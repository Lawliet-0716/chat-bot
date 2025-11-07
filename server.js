const express = require('express');
const app = express();
const path = require('path');
const OpenAI = require('openai');
require('dotenv').config();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.get('/', (req, res) => {
  res.redirect('/cook');
});

// Main page
app.get('/cook', (req, res) => {
  res.render('test', { data: '👩‍🍳 Hi there! I’m your Recipe Assistant. Ask me about any dish, ingredients, or cooking tips!' });
});

// Chat API
app.post('/cook', async (req, res) => {
  try {
    const userMessage = req.body.message;

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const response = await client.responses.create({
      model: 'gpt-4o-mini',
      input: `You are a friendly recipe and cooking assistant. The user said: "${userMessage}". 
      Give a helpful, step-by-step, and easy-to-follow cooking response.`,
    });

    const botReply = response.output_text;
    res.json({ reply: botReply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ reply: '⚠️ Oops! Something went wrong in the kitchen. Try again!' });
  }
});

app.listen(8080, () => {
  console.log('🍳 Recipe Assistant running at http://localhost:8080/cook');
});
