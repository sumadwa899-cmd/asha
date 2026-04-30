/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema
    .createTable('asha_workers', (table) => {
      table.increments('id').primary();
      table.string('name').notNullable();
      table.string('sector');
      table.string('village');
      table.string('phone');
      table.string('pin');
      table.string('language_preference');
      table.timestamp('created_at').defaultTo(knex.fn.now());
    })
    .createTable('patients', (table) => {
      table.increments('id').primary();
      table.integer('asha_worker_id').unsigned().references('id').inTable('asha_workers').onDelete('CASCADE');
      table.string('name').notNullable();
      table.integer('age');
      table.string('gender');
      table.string('address');
      table.integer('pregnancy_week');
      table.jsonb('conditions');
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
    })
    .createTable('visits', (table) => {
      table.increments('id').primary();
      table.integer('patient_id').unsigned().references('id').inTable('patients').onDelete('CASCADE');
      table.integer('asha_worker_id').unsigned().references('id').inTable('asha_workers').onDelete('CASCADE');
      table.enum('visit_type', ['ANC', 'TB', 'Vaccination', 'Postnatal', 'General']);
      table.string('name');
      table.integer('age');
      table.string('village');
      table.integer('pregnancy_month');
      table.integer('systolic_bp');
      table.integer('diastolic_bp');
      table.decimal('weight_kg');
      table.boolean('bleeding').defaultTo(false);
      table.enum('fetal_movement', ['Normal', 'Reduced', 'None']);
      table.decimal('hemoglobin');
      table.enum('risk_level', ['Low', 'Medium', 'High', 'Critical']);
      table.enum('alert_status', ['None', 'Pending', 'Sent', 'Resolved']);
      table.text('notes');
      table.timestamp('recorded_at').defaultTo(knex.fn.now());
      table.timestamp('synced_at');
      table.boolean('is_synced').defaultTo(false);
      table.uuid('offline_uuid').unique();
    })
    .createTable('alerts', (table) => {
      table.increments('id').primary();
      table.integer('patient_id').unsigned().references('id').inTable('patients').onDelete('CASCADE');
      table.integer('visit_id').unsigned().references('id').inTable('visits').onDelete('CASCADE');
      table.string('alert_type');
      table.enum('severity', ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);
      table.text('message');
      table.boolean('doctor_notified').defaultTo(false);
      table.boolean('resolved').defaultTo(false);
      table.timestamp('created_at').defaultTo(knex.fn.now());
    })
    .createTable('government_reports', (table) => {
      table.increments('id').primary();
      table.integer('asha_worker_id').unsigned().references('id').inTable('asha_workers').onDelete('CASCADE');
      table.string('report_type');
      table.date('period_start');
      table.date('period_end');
      table.jsonb('data');
      table.timestamp('generated_at').defaultTo(knex.fn.now());
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema
    .dropTableIfExists('government_reports')
    .dropTableIfExists('alerts')
    .dropTableIfExists('visits')
    .dropTableIfExists('patients')
    .dropTableIfExists('asha_workers');
};
