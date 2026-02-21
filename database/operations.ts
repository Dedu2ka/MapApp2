import * as SQLite from "expo-sqlite"; // Импортируем модуль Expo SQLite для работы с базой данных
import { MarkerItem, ImageItem } from "../types"; 

// Функция добавления маркера в базу
export const addMarkerOperation = async (
  db: SQLite.SQLiteDatabase, // Экземпляр базы данных SQLite
  latitude: number, // Широта нового маркера
  longitude: number // Долгота нового маркера
): Promise<number> => {
  const result = await db.runAsync(
    `INSERT INTO markers (latitude, longitude) VALUES (?, ?)`, 
    latitude, 
    longitude
  );// Выполняем SQL вставку нового маркера с заданными координатами

  return result.lastInsertRowId; // Возвращаем ID добавленного маркера (AUTOINCREMENT)
};

// Функция удаления маркера по ID
export const deleteMarkerOperation = async (
  db: SQLite.SQLiteDatabase, // Экземпляр базы данных
  id: number // ID маркера для удаления
): Promise<void> => {
  await db.execAsync("PRAGMA foreign_keys = ON;");// Включаем поддержку внешних ключей для каскадного удаления изображений
  await db.runAsync(`DELETE FROM markers WHERE id = ?`, id);// Удаляем маркер из таблицы markers по ID
};

// Функция получения всех маркеров
export const getMarkersOperation = async (
  db: SQLite.SQLiteDatabase
): Promise<MarkerItem[]> => {
  const rows = await db.getAllAsync<{
    id: number;
    latitude: number;
    longitude: number;
  }>(`SELECT * FROM markers`); // Получаем все записи из таблицы markers

  return rows.map((row) => ({
    id: row.id.toString(), // Приводим id к строке
    latitude: row.latitude, 
    longitude: row.longitude,
    images: [],// Пока изображения пустые, их загружаем отдельно
  })); 
};

// Функция добавления изображения к маркеру
export const addImageOperation = async (
  db: SQLite.SQLiteDatabase,
  markerId: number, // ID маркера, к которому привязываем изображение
  uri: string // Путь к изображению
): Promise<number> => {
  const result = await db.runAsync(
    `INSERT INTO marker_images (marker_id, uri) VALUES (?, ?)`, 
    markerId, 
    uri
  );// Добавляем запись о изображении в таблицу marker_images

  return result.lastInsertRowId; // Возвращаем ID добавленного изображения
};

// Функция удаления изображения по ID
export const deleteImageOperation = async (
  db: SQLite.SQLiteDatabase,
  id: number // ID изображения для удаления
): Promise<void> => {
  await db.runAsync(`DELETE FROM marker_images WHERE id = ?`, id); // Удаляем изображение из таблицы marker_images
};

// Функция получения изображений конкретного маркера
export const getMarkerImagesOperation = async (
  db: SQLite.SQLiteDatabase,
  markerId: number // ID маркера, для которого получаем изображения
): Promise<ImageItem[]> => {
  const rows = await db.getAllAsync<{
    id: number;
    uri: string;
  }>(`SELECT * FROM marker_images WHERE marker_id = ?`, markerId); // Выбираем все изображения, связанные с конкретным маркером

  return rows.map((row) => ({
    id: row.id.toString(),// Приводим ID изображения к строке
    uri: row.uri,// Путь к изображению
  }));
};