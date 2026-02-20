import React, { createContext, useContext, useEffect, useState } from "react";
import * as SQLite from "expo-sqlite";
import { MarkerItem, ImageItem } from "../types";
import { initDatabase } from "../database/schema";
import {
  addMarkerOperation,
  deleteMarkerOperation,
  getMarkersOperation,
  addImageOperation,
  deleteImageOperation,
  getMarkerImagesOperation,
} from "../database/operations";

// Тип контекста базы данных
interface DatabaseContextType {
  addMarker: (latitude: number, longitude: number) => Promise<number | null>;
  deleteMarker: (id: number) => Promise<boolean>;
  getMarkers: () => Promise<MarkerItem[]>;
  addImage: (markerId: number, uri: string) => Promise<number | null>;
  deleteImage: (id: number) => Promise<boolean>;
  getMarkerImages: (markerId: number) => Promise<ImageItem[]>;
  isLoading: boolean;
  error: Error | null;
}

// Создаем контекст
const DatabaseContext = createContext<DatabaseContextType | undefined>(undefined);

// Хук для использования контекста
export const useDatabase = () => {
  const context = useContext(DatabaseContext);
  if (!context) {
    throw new Error("useDatabase должен использоваться внутри DatabaseProvider");
  }
  return context;
};

// Провайдер базы данных
export const DatabaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<SQLite.SQLiteDatabase | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Инициализация базы данных
  useEffect(() => {
    const initialize = async () => {
      try {
        const database = await initDatabase();
        setDb(database);
      } catch (err: any) {
        console.error("Ошибка инициализации БД:", err);
        setError(err);
      } finally {
        setIsLoading(false);
      }
    };

    initialize();

    return () => {
      console.log("DatabaseProvider размонтирован");
    };
  }, []);

  // ✅ CRUD операции с обработкой ошибок

  const addMarker = async (latitude: number, longitude: number): Promise<number | null> => {
    if (!db) {
      const err = new Error("База данных не готова");
      setError(err);
      return null;
    }
    try {
      return await addMarkerOperation(db, latitude, longitude);
    } catch (err: any) {
      console.error("Ошибка добавления маркера:", err);
      setError(err);
      return null;
    }
  };

  const deleteMarker = async (id: number): Promise<boolean> => {
    if (!db) {
      const err = new Error("База данных не готова");
      setError(err);
      return false;
    }
    try {
      await deleteMarkerOperation(db, id);
      return true;
    } catch (err: any) {
      console.error("Ошибка удаления маркера:", err);
      setError(err);
      return false;
    }
  };

  const getMarkers = async (): Promise<MarkerItem[]> => {
    if (!db) {
      const err = new Error("База данных не готова");
      setError(err);
      return [];
    }
    try {
      return await getMarkersOperation(db);
    } catch (err: any) {
      console.error("Ошибка получения маркеров:", err);
      setError(err);
      return [];
    }
  };

  const addImage = async (markerId: number, uri: string): Promise<number | null> => {
    if (!db) {
      const err = new Error("База данных не готова");
      setError(err);
      return null;
    }
    try {
      return await addImageOperation(db, markerId, uri);
    } catch (err: any) {
      console.error("Ошибка добавления изображения:", err);
      setError(err);
      return null;
    }
  };

  const deleteImage = async (id: number): Promise<boolean> => {
    if (!db) {
      const err = new Error("База данных не готова");
      setError(err);
      return false;
    }
    try {
      await deleteImageOperation(db, id);
      return true;
    } catch (err: any) {
      console.error("Ошибка удаления изображения:", err);
      setError(err);
      return false;
    }
  };

  const getMarkerImages = async (markerId: number): Promise<ImageItem[]> => {
    if (!db) {
      const err = new Error("База данных не готова");
      setError(err);
      return [];
    }
    try {
      return await getMarkerImagesOperation(db, markerId);
    } catch (err: any) {
      console.error("Ошибка получения изображений маркера:", err);
      setError(err);
      return [];
    }
  };

  return (
    <DatabaseContext.Provider
      value={{
        addMarker,
        deleteMarker,
        getMarkers,
        addImage,
        deleteImage,
        getMarkerImages,
        isLoading,
        error,
      }}
    >
      {children}
    </DatabaseContext.Provider>
  );
};