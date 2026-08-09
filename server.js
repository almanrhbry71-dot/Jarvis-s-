// Jarvis local server
// Serves jarvis.html as a normal webpage (so the microphone permission
// prompt works) and proxies chat requests to Anthropic's API using your
// own API key (so the chat never gets blocked by CORS/auth).

const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

app.post('/api/chat', async (req, res) => {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: { message: 'متغیر محیطی ANTHROPIC_API_KEY تنظیم نشده است. راهنمای README.md را ببینید.' }
    });
  }

  try {
    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify(req.body)
    });
    const data = await upstream.json();
    res.status(upstream.status).json(data);
  } catch (err) {
    res.status(500).json({ error: { message: err.message } });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Jarvis is running: http://localhost:${PORT}/jarvis.html`);
});
