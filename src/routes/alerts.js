const express = require('express');
const knexConfig = require('../../knexfile');
const db = require('knex')(knexConfig[process.env.NODE_ENV || 'development']);

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { resolved } = req.query;
    
    let query = db('alerts')
      .join('patients', 'alerts.patient_id', 'patients.id')
      .where('patients.asha_worker_id', req.worker.id)
      .select('alerts.*', 'patients.name as patient_name');

    if (resolved !== undefined) {
      query = query.where('alerts.resolved', resolved === 'true');
    }

    const alerts = await query.orderBy('alerts.created_at', 'desc');
    res.json(alerts);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

router.patch('/:id/resolve', async (req, res) => {
  try {
    const [updatedAlert] = await db('alerts')
      .where({ id: req.params.id })
      .update({ resolved: true })
      .returning('*');
      
    if (!updatedAlert) {
      return res.status(404).json({ message: 'Alert not found' });
    }
    
    // Check if visit needs alert_status update
    const pendingAlerts = await db('alerts')
      .where({ visit_id: updatedAlert.visit_id, resolved: false })
      .count('* as count')
      .first();
      
    // Count might be returned as string or number depending on DB driver
    if (pendingAlerts.count === '0' || pendingAlerts.count === 0) {
       await db('visits')
         .where({ id: updatedAlert.visit_id })
         .update({ alert_status: 'Resolved' });
    }

    res.json(updatedAlert);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
