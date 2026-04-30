const express = require('express');
const knexConfig = require('../../knexfile');
const db = require('knex')(knexConfig[process.env.NODE_ENV || 'development']);
const { analyzeVisit } = require('../services/riskEngine');

const router = express.Router();

router.post('/', async (req, res) => {
  const { visits } = req.body;
  if (!Array.isArray(visits)) {
    return res.status(400).json({ message: 'visits must be an array' });
  }

  const summary = { synced: 0, duplicates: 0, errors: 0 };
  const now = new Date();

  for (const visit of visits) {
    try {
      if (visit.offline_uuid) {
        const existing = await db('visits').where({ offline_uuid: visit.offline_uuid }).first();
        if (existing) {
          summary.duplicates++;
          continue;
        }
      }

      const patient = await db('patients').where({ id: visit.patient_id }).first();
      if (!patient) {
        summary.errors++;
        continue;
      }

      visit.asha_worker_id = req.worker.id;
      visit.is_synced = true;
      visit.synced_at = now;

      const { alerts, riskLevel } = await analyzeVisit(visit, patient, db);
      visit.risk_level = riskLevel;
      visit.alert_status = alerts.length > 0 ? 'Pending' : 'None';

      await db('visits').insert(visit);
      summary.synced++;
    } catch (err) {
      console.error('Error syncing visit:', err);
      summary.errors++;
    }
  }

  res.json({ message: 'Sync complete', summary });
});

module.exports = router;
