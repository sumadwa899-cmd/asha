const express = require('express');
const knexConfig = require('../../knexfile');
const db = require('knex')(knexConfig[process.env.NODE_ENV || 'development']);

const router = express.Router();

router.get('/generate', async (req, res) => {
  try {
    const { type, month } = req.query;
    if (!type || !month) {
      return res.status(400).json({ message: 'Type and month are required' });
    }

    // Month format: YYYY-MM
    const startDate = new Date(`${month}-01T00:00:00Z`);
    const endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0, 23, 59, 59, 999);

    const visits = await db('visits')
      .where({ asha_worker_id: req.worker.id })
      .whereBetween('recorded_at', [startDate, endDate]);

    const patients = await db('patients')
      .where({ asha_worker_id: req.worker.id });

    const reportData = {
      total_patients: patients.length,
      total_visits_this_month: visits.length,
      anc_visits: visits.filter(v => v.visit_type === 'ANC').length,
      tb_followups: visits.filter(v => v.visit_type === 'TB Follow-up').length,
      vaccinations: visits.filter(v => v.visit_type === 'Vaccination').length,
      critical_alerts: visits.filter(v => v.risk_level === 'Critical').length
    };

    const [savedReport] = await db('government_reports').insert({
      asha_worker_id: req.worker.id,
      report_type: type,
      period_start: startDate,
      period_end: endDate,
      data: JSON.stringify(reportData),
      generated_at: new Date()
    }).returning('*');

    res.json(savedReport);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
