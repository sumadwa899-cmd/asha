class Visit {
  constructor(data) {
    this.patient_id = data.patient_id;
    this.asha_worker_id = data.asha_worker_id;
    this.visit_type = data.visit_type;
    this.name = data.name;
    this.age = data.age;
    this.village = data.village;
    this.pregnancy_month = data.pregnancy_month;
    this.systolic_bp = data.systolic_bp;
    this.diastolic_bp = data.diastolic_bp;
    this.weight_kg = data.weight_kg;
    this.bleeding = data.bleeding || false;
    this.fetal_movement = data.fetal_movement;
    this.hemoglobin = data.hemoglobin;
    this.risk_level = data.risk_level;
    this.alert_status = data.alert_status;
    this.notes = data.notes;
    this.recorded_at = data.recorded_at || new Date();
    this.synced_at = data.synced_at;
    this.is_synced = data.is_synced || false;
    this.offline_uuid = data.offline_uuid;
  }
}

module.exports = Visit;
