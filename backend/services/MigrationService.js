// Database migration service
class MigrationService {
  constructor(db) {
    this.db = db;
    this.migrations = [];
  }

  addMigration(version, up, down) {
    this.migrations.push({ version, up, down });
  }

  async runMigrations() {
    for (const migration of this.migrations) {
      await migration.up();
      console.log(`Migration ${migration.version} completed`);
    }
  }

  async rollback(version) {
    const migration = this.migrations.find(m => m.version === version);
    if (migration) {
      await migration.down();
      console.log(`Rollback ${version} completed`);
    }
  }
}

module.exports = MigrationService;
