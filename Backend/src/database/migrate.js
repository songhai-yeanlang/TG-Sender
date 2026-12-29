const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const env = require('../config/env.config');
const logger = require('../utils/logger.util');

const migrationsDir = path.join(__dirname, 'migrations');
const schemaFile = path.join(__dirname, 'schema.sql');

const runMigrations = async () => {
    let conn;
    try {
        conn = await mysql.createConnection({
            host: env.db.host,
            user: env.db.user,
            password: env.db.password,
            multipleStatements: true
        });

        const dbName = env.db.name || 'telegram-auto-sender';
        const escapedDb = mysql.escapeId(dbName);
        await conn.query(`CREATE DATABASE IF NOT EXISTS ${escapedDb}`);
        await conn.query(`USE ${escapedDb}`);

        // Apply base schema (strips hardcoded CREATE DATABASE / USE lines so env DB_NAME is always respected)
        if (fs.existsSync(schemaFile)) {
            const rawSchema = fs.readFileSync(schemaFile, 'utf8');
            const sanitizedSchema = rawSchema
                .replace(/CREATE\s+DATABASE\s+IF\s+NOT\s+EXISTS\s+[^;]+;/gi, '')
                .replace(/USE\s+[^;]+;/gi, '')
                .trim();

            if (sanitizedSchema) {
                await conn.query(sanitizedSchema);
                logger.info('[Migrate] Base schema applied successfully.');
            }
        }

        // Track executed migration files
        await conn.query(`
            CREATE TABLE IF NOT EXISTS schema_migrations (
                id INT AUTO_INCREMENT PRIMARY KEY,
                filename VARCHAR(255) NOT NULL UNIQUE,
                executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        const [executedRows] = await conn.query('SELECT filename FROM schema_migrations');
        const executedSet = new Set(executedRows.map((row) => row.filename));

        if (fs.existsSync(migrationsDir)) {
            const migrationFiles = fs
                .readdirSync(migrationsDir)
                .filter((file) => file.endsWith('.sql'))
                .sort();

            for (const file of migrationFiles) {
                if (executedSet.has(file)) continue;

                const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8').trim();
                if (!sql) continue;

                logger.info(`[Migrate] Running migration: ${file}`);
                await conn.query(sql);
                await conn.query('INSERT INTO schema_migrations (filename) VALUES (?)', [file]);
                logger.info(`[Migrate] Completed migration: ${file}`);
            }
        }

        logger.info('[Migrate] All migrations are up to date.');
    } catch (error) {
        logger.error('[Migrate] Migration failed:', error);
        process.exitCode = 1;
    } finally {
        if (conn) await conn.end();
    }
};

if (require.main === module) {
    runMigrations();
}

module.exports = { runMigrations };
