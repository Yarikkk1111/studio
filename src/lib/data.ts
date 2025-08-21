import type { Inspection, PaintMeasurement } from '@/lib/types';
import { add } from 'date-fns';

const now = new Date();

const defaultPaintMeasurements: PaintMeasurement[] = [
    { part: "Капот", value: "110" },
    { part: "Крыша", value: "105" },
    { part: "Крышка багажника", value: "115" },
    { part: "Переднее левое крыло", value: "120" },
    { part: "Передняя левая дверь", value: "125" },
    { part: "Задняя левая дверь", value: "122" },
    { part: "Заднее левое крыло", value: "118" },
    { part: "Переднее правое крыло", value: "121" },
    { part: "Передняя правая дверь", value: "123" },
    { part: "Задняя правая дверь", value: "124" },
    { part: "Заднее правое крыло", value: "119" },
    { part: "Передний бампер", value: "" },
    { part: "Задний бампер", value: "" }
];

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
    paintMeasurements: defaultPaintMeasurements,
    glassAndLighting: 'Все стекла оригинальные, фары без трещин',
    interiorCondition: 'Отличное',
    tireCondition: 'Требуется замена',
    brakeCondition: 'Хорошее',
    mainComponentsCondition: 'Хорошее',
    documents: 'СТС и ПТС в порядке',
    identifiedIssues: 'Задние шины изношены. Небольшая царапина на заднем бампере.',
    photos: [
      { id: 'p1', url: 'https://placehold.co/600x400.png', comment: 'Царапина на заднем бампере', 'data-ai-hint': 'car scratch' },
      { id: 'p2', url: 'https://placehold.co/600x400.png', comment: 'Изношенная задняя шина', 'data-ai-hint': 'worn tire' },
    ],
    report: {
      summary: 'Автомобиль в хорошем техническом состоянии, за исключением изношенных задних шин. Кузов и салон в отличном состоянии для своего пробега.',
      overallAssessment: 'Хорошее',
      recommendations: 'Рекомендуется заменить задние шины в ближайшее время. Царапину на бампере можно устранить полировкой.',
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
    paintMeasurements: defaultPaintMeasurements.map(p => ({...p, value: p.part.includes('бампер') ? '' : '100'})),
    glassAndLighting: 'Все стекла оригинальные, фары в идеальном состоянии',
    interiorCondition: 'Отличное',
    tireCondition: 'Хорошее',
    brakeCondition: 'Хорошее',
    mainComponentsCondition: 'Отличное',
    documents: 'Полный комплект документов',
    identifiedIssues: 'Проблем не обнаружено.',
    photos: [],
    report: {
      summary: 'Автомобиль в идеальном состоянии. Никаких проблем не обнаружено. Все системы работают исправно.',
      overallAssessment: 'Отличное',
      recommendations: 'Автомобиль не требует вложений. Рекомендуется к покупке.',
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
    paintMeasurements: [
        ...defaultPaintMeasurements.slice(2).map(p => ({...p, value: '140'})),
        { part: "Капот", value: "300" },
        { part: "Переднее левое крыло", value: "280" },
    ],
    glassAndLighting: 'Лобовое стекло имеет трещину',
    interiorCondition: 'Хорошее',
    tireCondition: 'Хорошее',
    brakeCondition: 'Требуется замена',
    mainComponentsCondition: 'Слышен шум от двигателя',
    documents: 'Дубликат ПТС',
    identifiedIssues: 'Множественные сколы и царапины на капоте. Тормозные диски и колодки требуют замены. Посторонний шум в двигателе при высоких оборотах. Трещина на лобовом стекле.',
    photos: [
      { id: 'p3', url: 'https://placehold.co/600x400.png', comment: 'Сколы на капоте', 'data-ai-hint': 'chipped paint' },
      { id: 'p4', url: 'https://placehold.co/600x400.png', comment: 'Изношенные тормозные диски', 'data-ai-hint': 'brake disc' },
    ],
    report: {
      summary: 'Автомобиль требует значительных вложений. Необходима замена тормозной системы и диагностика двигателя. Кузов имеет косметические дефекты.',
      overallAssessment: 'Не рекомендовано',
      recommendations: 'Требуется замена лобового стекла, полная замена тормозов, диагностика двигателя для выявления причин шума. Покупка связана с высокими рисками.',
    },
    deletionDate: add(now, { months: 1 }).toISOString(), // Expires in 1 month
  },
];
