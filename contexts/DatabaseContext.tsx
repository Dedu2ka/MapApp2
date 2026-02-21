import React, { createContext, useContext, useEffect, useState } from "react"; 
// Импортируем React и хуки: createContext для контекста, useContext для его использования, useEffect для побочных эффектов, useState для состояния
import * as SQLite from "expo-sqlite"; 
// Импортируем Expo SQLite для работы с локальной базой данных
import { MarkerItem, ImageItem } from "../types"; 
import { initDatabase } from "../database/schema"; 
// Импортируем функцию инициализации базы и схемы
import {
  addMarkerOperation,
  deleteMarkerOperation,
  getMarkersOperation,
  addImageOperation,
  deleteImageOperation,
  getMarkerImagesOperation,
} from "../database/operations"; 
// Импортируем функции операций CRUD для маркеров и изображений

// Определяем тип контекста базы данных
interface DatabaseContextType {
  addMarker: (latitude: number, longitude: number) => Promise<number | null>;// Функция добавления маркера, возвращает id нового маркера или null
  deleteMarker: (id: number) => Promise<boolean>;// Функция удаления маркера по id, возвращает true/false
  getMarkers: () => Promise<MarkerItem[]>;// Функция получения всех маркеров из базы
  addImage: (markerId: number, uri: string) => Promise<number | null>;// Функция добавления изображения для маркера, возвращает id нового изображения
  deleteImage: (id: number) => Promise<boolean>;// Функция удаления изображения по id
  getMarkerImages: (markerId: number) => Promise<ImageItem[]>;// Функция получения изображений конкретного маркера
  isLoading: boolean;// Флаг состояния загрузки базы данных
  error: Error | null;// Состояние ошибки базы данных
}

const DatabaseContext = createContext<DatabaseContextType | undefined>(undefined); 
// Контекст изначально undefined, чтобы TypeScript знал, что контекст может быть пустым

// Кастомный хук для использования базы данных
export const useDatabase = () => {
  const context = useContext(DatabaseContext);// Получаем объект контекста
  if (!context) {
    throw new Error("useDatabase должен использоваться внутри DatabaseProvider");// Если контекст не существует, выбрасываем ошибку
  }
  return context;// Возвращаем объект контекста для использования CRUD функций и состояния базы
};

// Провайдер базы данных, оборачивает дочерние компоненты
export const DatabaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<SQLite.SQLiteDatabase | null>(null);// Состояние объекта базы данных SQLite, пока null
  const [isLoading, setIsLoading] = useState(true);// Флаг загрузки базы данных, изначально true
  const [error, setError] = useState<Error | null>(null);// Состояние ошибки базы, изначально null

  // Эффект инициализации базы данных при монтировании провайдера
  useEffect(() => {
    const initialize = async () => {// Асинхронная функция инициализации базы
      try {
        const database = await initDatabase();// Вызываем функцию инициализации схемы и базы
        setDb(database);// Сохраняем объект базы в состояние
      } catch (err: any) {
        console.error("Ошибка инициализации БД:", err); 
        setError(err);// При ошибке сохраняем её в состояние
      } finally {
        setIsLoading(false);// Флаг загрузки выключаем, база готова или ошибка
      }
    };

    initialize();// Вызываем функцию инициализации при монтировании

    return () => {
      console.log("DatabaseProvider размонтирован");// Логируем размонтирование провайдера
    };
  }, []);// Пустой массив зависимостей → эффект выполнится один раз при монтировании

  // Функция добавления маркера
  const addMarker = async (latitude: number, longitude: number): Promise<number | null> => {
    if (!db) { 
      const err = new Error("База данных не готова"); 
      setError(err); 
      return null;// Если база ещё не готова, возвращаем null
    }
    try {
      return await addMarkerOperation(db, latitude, longitude);// Вызываем SQL операцию добавления маркера и возвращаем id
    } catch (err: any) {
      console.error("Ошибка добавления маркера:", err); 
      setError(err); 
      return null;// Обрабатываем ошибку и возвращаем null
    }
  };

  // Функция удаления маркера
  const deleteMarker = async (id: number): Promise<boolean> => {
    if (!db) {
      const err = new Error("База данных не готова");
      setError(err);
      return false; 
    }
    try {
      await deleteMarkerOperation(db, id);// Вызываем SQL удаление маркера
      return true;// Возвращаем true при успехе
    } catch (err: any) {
      console.error("Ошибка удаления маркера:", err);
      setError(err);
      return false;// Возвращаем false при ошибке
    }
  };

  // Функция получения всех маркеров
  const getMarkers = async (): Promise<MarkerItem[]> => {
    if (!db) {
      const err = new Error("База данных не готова");
      setError(err);
      return [];// Возвращаем пустой массив если база не готова
    }
    try {
      return await getMarkersOperation(db);// Получаем все маркеры из базы
    } catch (err: any) {
      console.error("Ошибка получения маркеров:", err);
      setError(err);
      return [];// При ошибке возвращаем пустой массив
    }
  };

  // Функция добавления изображения к маркеру
  const addImage = async (markerId: number, uri: string): Promise<number | null> => {
    if (!db) {
      const err = new Error("База данных не готова");
      setError(err);
      return null; 
    }
    try {
      return await addImageOperation(db, markerId, uri);// Добавляем изображение в базу и возвращаем id
    } catch (err: any) {
      console.error("Ошибка добавления изображения:", err);
      setError(err);
      return null; 
    }
  };

  // Функция удаления изображения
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

  // Функция получения всех изображений маркера
  const getMarkerImages = async (markerId: number): Promise<ImageItem[]> => {
    if (!db) {
      const err = new Error("База данных не готова");
      setError(err);
      return []; 
    }
    try {
      return await getMarkerImagesOperation(db, markerId);// Получаем изображения конкретного маркера
    } catch (err: any) {
      console.error("Ошибка получения изображений маркера:", err);
      setError(err);
      return []; 
    }
  };

  // Возвращаем контекст с CRUD функциями, состояниями и error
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
      {/* Все дочерние компоненты получают доступ к контексту базы данных */}
    </DatabaseContext.Provider>
  );
};