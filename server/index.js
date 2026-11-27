const express = require('express');
const cors = require('cors');
const path = require('path');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', (req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    next();
});

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

const publicPath = path.join(__dirname, '..', 'public');
const scriptsPath = path.join(__dirname, '..', 'js');
app.use('/js', express.static(scriptsPath));
app.use(express.static(publicPath, { index: 'index.html' }));

async function connectDB() {
    try {
        await pool.query('SELECT NOW()');
        console.log('Успешное подключение к PostgreSQL.');
    } catch (err) {
        console.error('Ошибка подключения к PostgreSQL:', err.message);
    }
}
connectDB();

app.get('/api/products', async (req, res) => {
    try {
        const result = await pool.query(`
    SELECT
        p.*,
        (
            SELECT pi.image_path
            FROM product_images pi
            WHERE pi.product_id = p.id
            AND pi.is_main = true
            LIMIT 1
        ) AS image_path
    FROM products p
    ORDER BY p.id
`);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.use((req, res) => {
    res.status(404).send('Страница не найдена.');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Сервер запущен на порту ${PORT}.`);
});
