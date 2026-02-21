import * as SQLite from "expo-sqlite";

const DB_VERSION = 1; // Текущая версия базы данных. Используется для контроля миграций

// Функция инициализации базы данных
export const initDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  try {
    const db = await SQLite.openDatabaseAsync("markers.db");// Открываем (или создаем) базу данных с именем "markers.db"

    // Включаем поддержку внешних ключей
    await db.execAsync(`PRAGMA foreign_keys = ON;`); 
    // Это нужно, чтобы каскадное удаление изображений при удалении маркеров работало

    // Создаем таблицу meta для хранения версии базы
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `); // Таблица meta хранит пары ключ-значение, например версию базы

    // Получаем текущую версию базы из таблицы meta
    const result = await db.getAllAsync<{ key: string; value: string }>(
      `SELECT value FROM meta WHERE key = 'db_version';`
    );// Проверяем, есть ли запись с ключом db_version

    let currentVersion = result.length > 0 ? parseInt(result[0].value, 10) : 0; // Если запись есть, парсим версию как число, иначе считаем, что версия 0

    // Если версия устарела, применяем миграции
    if (currentVersion < DB_VERSION) {
      await applyMigrations(db, currentVersion); // Вызываем функцию применения миграций от текущей версии

      // Обновляем версию в таблице meta
      if (currentVersion === 0) {
        await db.runAsync(
          `INSERT INTO meta (key, value) VALUES ('db_version', ?)`,
          DB_VERSION.toString()
        );// Если базы не было, создаём запись с текущей версией
      } else {
        await db.runAsync(
          `UPDATE meta SET value = ? WHERE key = 'db_version'`,
          DB_VERSION.toString()
        );// Если база была, обновляем версию
      }
    }

    console.log("База данных успешно инициализирована, версия:", DB_VERSION); // Логируем успешную инициализацию
    return db; // Возвращаем объект базы данных
  } catch (error) {
    console.error("Ошибка инициализации базы данных:", error); // Логируем ошибки при инициализации
    throw error; // Пробрасываем ошибку дальше
  }
};

// Функция применения миграций
const applyMigrations = async (db: SQLite.SQLiteDatabase, currentVersion: number) => {
  // Миграции для версии 1
  if (currentVersion < 1) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS markers (
        id INTEGER PRIMARY KEY AUTOINCREMENT, 
        // Автоинкрементный уникальный ID маркера
        latitude REAL NOT NULL, 
        // Широта маркера
        longitude REAL NOT NULL, 
        // Долгота маркера
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP 
        // Дата и время создания маркера
      );

      CREATE TABLE IF NOT EXISTS marker_images (
        id INTEGER PRIMARY KEY AUTOINCREMENT, 
        // Автоинкрементный уникальный ID изображения
        marker_id INTEGER NOT NULL, 
        // ID маркера, к которому привязано изображение
        uri TEXT NOT NULL, 
        // Путь или URI изображения
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP, 
        // Дата и время добавления изображения
        FOREIGN KEY (marker_id) REFERENCES markers (id) ON DELETE CASCADE 
        // Внешний ключ: если маркер удалён, все его изображения тоже удаляются
      );
    `); // Создаём таблицы для маркеров и изображений при первой версии базы
  }
};