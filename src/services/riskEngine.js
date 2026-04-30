async function analyzeVisit(visit, patient, db) {
  const alerts = [];
  const now = new Date();

  if ((visit.systolic_bp >= 140 || visit.diastolic_bp >= 90) && visit.pregnancy_month > 0) {
    alerts.push({ alert_type: 'HYPERTENSION_PREGNANCY', severity: 'CRITICAL', message: 'Hypertension in pregnancy — risk of pre-eclampsia. Refer to PHC immediately.', doctor_notified: true });
  } else if ((visit.systolic_bp >= 130 || visit.diastolic_bp >= 85) && visit.pregnancy_month > 0) {
    alerts.push({ alert_type: 'ELEVATED_BP_PREGNANCY', severity: 'HIGH', message: 'Elevated BP during pregnancy. Monitor closely.', doctor_notified: false });
  }

  if (visit.bleeding === true) {
    alerts.push({ alert_type: 'BLEEDING', severity: 'CRITICAL', message: 'Bleeding reported — immediate medical attention required.', doctor_notified: true });
  }

  if (visit.hemoglobin && visit.hemoglobin < 8) {
    alerts.push({ alert_type: 'LOW_HEMOGLOBIN', severity: 'HIGH', message: 'Hemoglobin below 8 — severe anaemia detected.', doctor_notified: false });
  }

  if (visit.fetal_movement === 'Reduced' || visit.fetal_movement === 'None') {
    alerts.push({ alert_type: 'FETAL_MOVEMENT', severity: 'HIGH', message: 'Reduced or absent fetal movement — refer immediately.', doctor_notified: false });
  }

  if (visit.visit_type === 'TB Follow-up') {
    const lastTB = await db('visits').where({ patient_id: patient.id, visit_type: 'TB Follow-up' }).orderBy('recorded_at', 'desc').offset(1).first();
    if (lastTB) {
      const days = (now - new Date(lastTB.recorded_at)) / 86400000;
      if (days > 2) alerts.push({ alert_type: 'TB_MISSED_DOSE', severity: 'HIGH', message: 'TB DOTS dose missed. Adherence at risk.', doctor_notified: false });
    }
  }

  if (visit.visit_type === 'Vaccination') {
    const lastVacc = await db('visits').where({ patient_id: patient.id, visit_type: 'Vaccination' }).orderBy('recorded_at', 'desc').offset(1).first();
    if (lastVacc) {
      const days = (now - new Date(lastVacc.recorded_at)) / 86400000;
      if (days > 35) alerts.push({ alert_type: 'VACCINATION_OVERDUE', severity: 'MEDIUM', message: 'Vaccination overdue. Schedule home visit.', doctor_notified: false });
    }
  }

  if (visit.pregnancy_month >= 9) {
    const recent = await db('visits').where({ patient_id: patient.id }).where('recorded_at', '>=', new Date(now - 7 * 86400000)).first();
    if (!recent) alerts.push({ alert_type: 'LATE_PREGNANCY_NO_VISIT', severity: 'HIGH', message: 'Late pregnancy — no recent visit recorded.', doctor_notified: false });
  }

  const riskLevel = alerts.some(a => a.severity === 'CRITICAL') ? 'Critical' :
    alerts.some(a => a.severity === 'HIGH') ? 'High' :
      alerts.some(a => a.severity === 'MEDIUM') ? 'Medium' : 'Low';

  for (const alert of alerts) {
    await db('alerts').insert({
      patient_id: patient.id,
      visit_id: visit.id,
      alert_type: alert.alert_type,
      severity: alert.severity,
      message: alert.message,
      doctor_notified: alert.doctor_notified,
      resolved: false,
      created_at: now
    });
  }

  return { alerts, riskLevel };
}

module.exports = { analyzeVisit };