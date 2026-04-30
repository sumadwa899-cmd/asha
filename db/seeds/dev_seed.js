exports.seed = async function(knex) {
  // Deletes ALL existing entries
  await knex('government_reports').del();
  await knex('alerts').del();
  await knex('visits').del();
  await knex('patients').del();
  await knex('asha_workers').del();

  // Insert ASHA Workers
  const [workerId, worker2Id, worker3Id] = await knex('asha_workers').insert([
    {
      name: 'Priya Sharma',
      sector: 'North',
      village: 'Rampur',
      phone: '9876543210',
      pin: '1234',
      language_preference: 'Hindi'
    },
    {
      name: 'Anita Verma',
      sector: 'South',
      village: 'Kanpur',
      phone: '1111111111',
      pin: '1234',
      language_preference: 'Hindi'
    },
    {
      name: 'Sunita Rao',
      sector: 'East',
      village: 'Sitapur',
      phone: '2222222222',
      pin: '1234',
      language_preference: 'Telugu'
    }
  ]).returning('id');

  // Insert Patients
  const [patient1Id, patient2Id] = await knex('patients').insert([
    {
      asha_worker_id: workerId.id || workerId,
      name: 'Sunita Devi',
      age: 26,
      gender: 'Female',
      address: 'House 12, Rampur',
      pregnancy_week: 14,
      conditions: JSON.stringify(['Anaemia'])
    },
    {
      asha_worker_id: workerId.id || workerId,
      name: 'Ramesh Kumar',
      age: 45,
      gender: 'Male',
      address: 'House 45, Rampur',
      pregnancy_week: null,
      conditions: JSON.stringify(['TB Patient'])
    }
  ]).returning('id');

  // Insert Visits
  await knex('visits').insert([
    {
      patient_id: patient1Id.id || patient1Id,
      asha_worker_id: workerId.id || workerId,
      visit_type: 'ANC',
      name: 'Sunita Devi',
      age: 26,
      village: 'Rampur',
      pregnancy_month: 3,
      systolic_bp: 145, // High BP to trigger alert
      diastolic_bp: 95,
      weight_kg: 52.5,
      bleeding: false,
      fetal_movement: 'Normal',
      hemoglobin: 11.2,
      risk_level: 'Critical',
      alert_status: 'Pending',
      notes: 'First ANC visit. BP is high.',
      recorded_at: knex.fn.now()
    },
    {
      patient_id: patient2Id.id || patient2Id,
      asha_worker_id: workerId.id || workerId,
      visit_type: 'TB',
      name: 'Ramesh Kumar',
      age: 45,
      village: 'Rampur',
      pregnancy_month: null,
      systolic_bp: 120,
      diastolic_bp: 80,
      weight_kg: 65.0,
      bleeding: false,
      fetal_movement: null,
      hemoglobin: null,
      risk_level: 'Low',
      alert_status: 'None',
      notes: 'Regular checkup. Medicine provided.',
      recorded_at: knex.fn.now()
    }
  ]);

  // Insert Alerts
  await knex('alerts').insert([
    {
      patient_id: patient1Id.id || patient1Id,
      visit_id: 1, // Depending on auto-increment, this might vary. Better to just let risk engine handle new visits.
      alert_type: 'HYPERTENSION_PREGNANCY',
      severity: 'CRITICAL',
      message: 'Hypertension in pregnancy — risk of pre-eclampsia. Refer to PHC immediately.',
      doctor_notified: true,
      resolved: false
    }
  ]).catch(err => console.log('Alert insert skipped due to visit_id constraint')); 
};