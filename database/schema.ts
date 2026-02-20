import * as SQLite from "expo-sqlite";

const DB_VERSION = 1; // Текущая версия базы данных

export const initDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  try {
    const db = await SQLite.openDatabaseAsync("markers.db");

    // Включаем foreign keys
    await db.execAsync(`PRAGMA foreign_keys = ON;`);

    // Создаем таблицу meta для хранения версии базы
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    // Получаем текущую версию базы
    const result = await db.getAllAsync<{ key: string; value: string }>(
      `SELECT value FROM meta WHERE key = 'db_version';`
    );

    let currentVersion = result.length > 0 ? parseInt(result[0].value, 10) : 0;

    // Если версия устарела, применяем миграции
    if (currentVersion < DB_VERSION) {
      await applyMigrations(db, currentVersion);
      // Обновляем версию в meta
      if (currentVersion === 0) {
        await db.runAsync(
          `INSERT INTO meta (key, value) VALUES ('db_version', ?)`,
          DB_VERSION.toString()
        );
      } else {
        await db.runAsync(
          `UPDATE meta SET value = ? WHERE key = 'db_version'`,
          DB_VERSION.toString()
        );
      }
    }

    console.log("База данных успешно инициализирована, версия:", DB_VERSION);
    return db;
  } catch (error) {
    console.error("Ошибка инициализации базы данных:", error);
    throw error;
  }
};

// Функция применения миграций
const applyMigrations = async (db: SQLite.SQLiteDatabase, currentVersion: number) => {
  // Миграции для версии 1
  if (currentVersion < 1) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS markers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS marker_images (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        marker_id INTEGER NOT NULL,
        uri TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (marker_id) REFERENCES markers (id) ON DELETE CASCADE
      );
    `);
  }
};