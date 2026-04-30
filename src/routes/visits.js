const express = require('express');
const { body, validationResult } = require('express-validator');
const knexConfig = require('../../knexfile');
const db = require('knex')(knexConfig[process.env.NODE_ENV || 'development']);
const { analyzeVisit } = require('../services/riskEngine');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { patient_id } = req.query;
    let query = db('visits').where({ asha_worker_id: req.worker.id });
    
    if (patient_id) {
      query = query.where({ patient_id });
    }
    
    const visits = await query.orderBy('recorded_at', 'desc');
    res.json(visits);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

router.post('/', [
  body('patient_id').isInt().notEmpty(),
  body('visit_type').isIn(['ANC', 'TB', 'Vaccination', 'Postnatal', 'General']).notEmpty(),
  body('name').optional().isString(),
  body('age').optional().isInt(),
  body('village').optional().isString(),
  body('pregnancy_month').optional({ nullable: true }).isInt(),
  body('systolic_bp').optional({ nullable: true }).isInt(),
  body('diastolic_bp').optional({ nullable: true }).isInt(),
  body('weight_kg').optional({ nullable: true }).isNumeric(),
  body('bleeding').optional().isBoolean(),
  body('fetal_movement').optional({ nullable: true }).isIn(['Normal', 'Reduced', 'None']),
  body('hemoglobin').optional({ nullable: true }).isNumeric(),
  body('notes').optional().isString()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const visitData = {
      ...req.body,
      asha_worker_id: req.worker.id,
      recorded_at: new Date()
    };

    const patient = await db('patients').where({ id: visitData.patient_id }).first();
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const { alerts, riskLevel } = await analyzeVisit(visitData, patient, db);
    visitData.risk_level = riskLevel;
    visitData.alert_status = alerts.length > 0 ? 'Pending' : 'None';

    const [newVisit] = await db('visits').insert(visitData).returning('*');

    res.status(201).json({ visit: newVisit, alerts });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
