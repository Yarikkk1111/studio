import type { Inspection } from '@/lib/types';
import { add } from 'date-fns';

const now = new Date();

export const inspections: Inspection[] = [
  {
    id: '1',
    date: '2024-07-20',
    make: 'Volkswagen',
    model: 'Golf',
    year: 2018,
    vin: 'WVWZZZAUZJXXXXXX',
    mileage: 85000,
    bodyCondition: 'Хорошее',
    interiorCondition: 'Отличное',
    tireCondition: 'Требуется замена',
    brakeCondition: 'Хорошее',
    mainComponentsCondition: 'Хорошее',
    identifiedIssues: 'Задние шины изношены. Небольшая царапина на заднем бампере.',
    photos: [
      { id: 'p1', url: 'https://placehold.co/600x400.png', comment: 'Царапина на заднем бампере', 'data-ai-hint': 'car scratch' },
      { id: 'p2', url: 'https://placehold.co/600x400.png', comment: 'Изношенная задняя шина', 'data-ai-hint': 'worn tire' },
    ],
    report: {
      summary: 'Автомобиль в хорошем техническом состоянии, за исключением изношенных задних шин. Кузов и салон в отличном состоянии для своего пробега.',
      overallAssessment: 'Хорошее',
    },
    deletionDate: add(now, { weeks: 2 }).toISOString(), // Expires in 2 weeks
  },
  {
    id: '2',
    date: '2024-07-18',
    make: 'BMW',
    model: 'X5',
    year: 2020,
    vin: 'WBAXXXXXXXXXXXXXX',
    mileage: 42000,
    bodyCondition: 'Отличное',
    interiorCondition: 'Отличное',
    tireCondition: 'Хорошее',
    brakeCondition: 'Хорошее',
    mainComponentsCondition: 'Отличное',
    identifiedIssues: 'Проблем не обнаружено.',
    photos: [],
    report: {
      summary: 'Автомобиль в идеальном состоянии. Никаких проблем не обнаружено. Все системы работают исправно.',
      overallAssessment: 'Отличное',
    },
    deletionDate: null, // Manual deletion
  },
  {
    id: '3',
    date: '2024-07-15',
    make: 'Audi',
    model: 'A4',
    year: 2015,
    vin: 'WAUZZZ8KXXXXXXX',
    mileage: 150000,
    bodyCondition: 'Требуется внимание',
    interiorCondition: 'Хорошее',
    tireCondition: 'Хорошее',
    brakeCondition: 'Требуется замена',
    mainComponentsCondition: 'Слышен шум от двигателя',
    identifiedIssues: 'Множественные сколы и царапины на капоте. Тормозные диски и колодки требуют замены. Посторонний шум в двигателе при высоких оборотах.',
    photos: [
      { id: 'p3', url: 'https://placehold.co/600x400.png', comment: 'Сколы на капоте', 'data-ai-hint': 'chipped paint' },
      { id: 'p4', url: 'https://placehold.co/600x400.png', comment: 'Изношенные тормозные диски', 'data-ai-hint': 'brake disc' },
    ],
    report: {
      summary: 'Автомобиль требует значительных вложений. Необходима замена тормозной системы и диагностика двигателя. Кузов имеет косметические дефекты.',
      overallAssessment: 'Не рекомендовано',
    },
    deletionDate: add(now, { months: 1 }).toISOString(), // Expires in 1 month
  },
];
