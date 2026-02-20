import * as SQLite from "expo-sqlite";
import { MarkerItem, ImageItem } from "../types";

export const addMarkerOperation = async (
  db: SQLite.SQLiteDatabase,
  latitude: number,
  longitude: number
): Promise<number> => {
  const result = await db.runAsync(
    `INSERT INTO markers (latitude, longitude) VALUES (?, ?)`,
    latitude,
    longitude
  );

  return result.lastInsertRowId;
};

export const deleteMarkerOperation = async (
  db: SQLite.SQLiteDatabase,
  id: number
): Promise<void> => {
  await db.execAsync("PRAGMA foreign_keys = ON;");
  await db.runAsync(`DELETE FROM markers WHERE id = ?`, id);
};

export const getMarkersOperation = async (
  db: SQLite.SQLiteDatabase
): Promise<MarkerItem[]> => {
  const rows = await db.getAllAsync<{
    id: number;
    latitude: number;
    longitude: number;
  }>(`SELECT * FROM markers`);

  return rows.map((row) => ({
    id: row.id.toString(),
    latitude: row.latitude,
    longitude: row.longitude,
    images: [],
  }));
};

export const addImageOperation = async (
  db: SQLite.SQLiteDatabase,
  markerId: number,
  uri: string
): Promise<number> => {
  const result = await db.runAsync(
    `INSERT INTO marker_images (marker_id, uri) VALUES (?, ?)`,
    markerId,
    uri
  );

  return result.lastInsertRowId;
};

export const deleteImageOperation = async (
  db: SQLite.SQLiteDatabase,
  id: number
): Promise<void> => {
  await db.runAsync(`DELETE FROM marker_images WHERE id = ?`, id);
};

export const getMarkerImagesOperation = async (
  db: SQLite.SQLiteDatabase,
  markerId: number
): Promise<ImageItem[]> => {
  const rows = await db.getAllAsync<{
    id: number;
    uri: string;
  }>(`SELECT * FROM marker_images WHERE marker_id = ?`, markerId);

  return rows.map((row) => ({
    id: row.id.toString(),
    uri: row.uri,
  }));
};