require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
const dns = require('dns');
const { URL } = require('url');

// Middleware indispensable para leer peticiones POST (formularios y JSON)
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Almacenamiento en memoria (simple y directo para las pruebas)
const urlDatabase = new Map();
let currentId = 1;

// POST /api/shorturl -> Crear enlace corto
app.post('/api/shorturl', (req, res) => {
  const inputUrl = req.body.url;

  if (!inputUrl || typeof inputUrl !== 'string') {
    return res.json({ error: 'invalid url' });
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(inputUrl);
  } catch (err) {
    return res.json({ error: 'invalid url' });
  }

  // freeCodeCamp exige protocolos http o https
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return res.json({ error: 'invalid url' });
  }

  // Verificar que el hostname exista usando dns.lookup
  dns.lookup(parsedUrl.hostname, (err) => {
    if (err) {
      return res.json({ error: 'invalid url' });
    }

    // Si la URL ya fue registrada antes, reutilizamos su short_url
    for (const [id, original] of urlDatabase.entries()) {
      if (original === inputUrl) {
        return res.json({
          original_url: original,
          short_url: id
        });
      }
    }

    const shortUrl = currentId++;
    urlDatabase.set(shortUrl, inputUrl);

    return res.json({
      original_url: inputUrl,
      short_url: shortUrl
    });
  });
});

// GET /api/shorturl/:short_url -> Redirigir a la URL original
app.get('/api/shorturl/:short_url', (req, res) => {
  const id = Number(req.params.short_url);
  const originalUrl = urlDatabase.get(id);

  if (!originalUrl) {
    return res.json({ error: 'invalid url' });
  }

  return res.redirect(originalUrl);
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
