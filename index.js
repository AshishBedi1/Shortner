const dns = require('node:dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

require('dotenv').config();
const express = require('express');
const path = require('path');
const { connectTOMongoDB } = require('./connect');
const urlRoute = require('./routes/url');
const URL = require('./models/url')
const app = express();

const PORT = 8001;

if (!process.env.MONGODB_URI) {
    console.error('DB failed: MONGODB_URI is not set in .env');
    process.exit(1);
}

connectTOMongoDB(process.env.MONGODB_URI)
    .then(() => console.log('connect to db'))
    .catch((err) => {
        console.error('DB failed:', err.message);
        process.exit(1);
    });

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/url', urlRoute);
app.get('/:shortId', async (req, res) => {
    const entry = await URL.findOneAndUpdate(
        { shortID: req.params.shortId },
        { $push: { visitHistory: { timeStamp: Date.now() } } }
    );

    if (!entry) return res.status(404).json({ error: 'URL not found' });

    return res.redirect(entry.redirectedURL);
});

app.listen(PORT, () => console.log(`App started at port :${PORT}`));
