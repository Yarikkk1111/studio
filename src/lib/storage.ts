
'use client';

import type { Inspection } from './types';
import LZString from 'lz-string';

const STORAGE_KEY = 'carplusaudit_inspections';

// Function to get all inspections from localStorage
export const getInspections = (): Inspection[] => {
  if (typeof window === 'undefined') {
    return [];
  }
  const compressedData = window.localStorage.getItem(STORAGE_KEY);

  if (compressedData) {
    try {
      const decompressedData = LZString.decompressFromUTF16(compressedData);
      if (decompressedData) {
        // This is where the error was happening. We'll wrap it in another try-catch
        // to handle potential JSON parsing errors specifically.
        try {
          return JSON.parse(decompressedData) as Inspection[];
        } catch (jsonError) {
          console.error("Failed to parse JSON from localStorage:", jsonError);
          // If parsing fails, the data is corrupt. Clear it and return an empty array.
          window.localStorage.removeItem(STORAGE_KEY);
          return [];
        }
      }
    } catch (error) {
      console.error('Error decompressing or reading from localStorage', error);
       // If any other error occurs (e.g., decompression), clear storage.
       window.localStorage.removeItem(STORAGE_KEY);
      return [];
    }
  }

  // If no data exists, initialize with an empty array.
  try {
     window.localStorage.setItem(STORAGE_KEY, LZString.compressToUTF16(JSON.stringify([])));
  } catch (error) {
     console.error('Error initializing localStorage', error);
  }
  return [];
};

// Function to get a single inspection by its ID
export const getInspectionById = (id: string): Inspection | undefined => {
  const inspections = getInspections();
  return inspections.find(inspection => inspection.id === id);
};

// Function to save a new inspection
export const saveInspection = (inspection: Inspection): void => {
  if (typeof window === 'undefined') {
    return;
  }
  const inspections = getInspections();
  const newInspections = [...inspections, inspection];
  try {
    const compressedData = LZString.compressToUTF16(JSON.stringify(newInspections));
    window.localStorage.setItem(STORAGE_KEY, compressedData);
  } catch (error) {
    console.error('Error saving to localStorage', error);
    if (error instanceof Error && error.name === 'QuotaExceededError') {
        alert('Не удалось сохранить отчет: недостаточно места в хранилище браузера. Попробуйте удалить старые отчеты.');
    }
  }
};

// Function to delete an inspection by its ID
export const deleteInspection = (id: string): void => {
  if (typeof window === 'undefined') {
    return;
  }
  const inspections = getInspections();
  const newInspections = inspections.filter(inspection => inspection.id !== id);
  try {
    const compressedData = LZString.compressToUTF16(JSON.stringify(newInspections));
    window.localStorage.setItem(STORAGE_KEY, compressedData);
  } catch (error) {
    console.error('Error deleting from localStorage', error);
  }
};
