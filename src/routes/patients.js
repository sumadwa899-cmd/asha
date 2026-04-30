const express = require('express');
const knexConfig = require('../../knexfile');
const db = require('knex')(knexConfig[process.env.NODE_ENV || 'development']);

const router = express.Router();

// GET /api/patients
// Returns all patients for the logged-in ASHA worker
router.get('/', async (req, res) => {
  try {
    const patients = await db('patients')
      .where({ asha_worker_id: req.worker.id })
      .orderBy('name', 'asc');
    res.json(patients);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// POST /api/patients
// Create a new patient
router.post('/', async (req, res) => {
  const { name, age, gender, address, pregnancy_week, conditions } = req.body;

  try {
    const [patient] = await db('patients').insert({
      asha_worker_id: req.worker.id,
      name,
      age,
      gender,
      address,
      pregnancy_week,
      conditions: conditions ? JSON.stringify(conditions) : null,
      created_at: new Date(),
      updated_at: new Date()
    }).returning('*');

    res.status(201).json(patient);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// GET /api/patients/:id
// Get patient with full visit history
router.get('/:id', async (req, res) => {
  try {
    const patient = await db('patients')
      .where({ id: req.params.id, asha_worker_id: req.worker.id })
      .first();

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const visits = await db('visits')
      .where({ patient_id: patient.id })
      .orderBy('recorded_at', 'desc');

    patient.visits = visits;

    res.json(patient);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
