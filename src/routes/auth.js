const express = require('express');
const jwt = require('jsonwebtoken');
const knexConfig = require('../../knexfile');
const db = require('knex')(knexConfig[process.env.NODE_ENV || 'development']);

const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { phone, pin } = req.body;

  try {
    if (!phone || !pin) {
      return res.status(400).json({ message: 'Please provide phone and pin' });
    }

    const worker = await db('asha_workers').where({ phone }).first();

    if (!worker || worker.pin !== pin) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const payload = {
      id: worker.id,
      name: worker.name,
      sector: worker.sector,
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '7d' }
    );

    res.json({ token, worker: payload });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
