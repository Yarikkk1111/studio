
import type { Inspection, PaintMeasurement } from '@/lib/types';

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

export const initialInspections: Inspection[] = [
  {
    id: '1',
    date: '2024-07-20T10:00:00.000Z',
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
    avatarUrl: 'https://placehold.co/400x400.png',
    photos: [
      { id: 'p0', url: 'https://placehold.co/400x400.png', comment: 'Общий вид автомобиля', 'data-ai-hint': 'car side' },
      { id: 'p1', url: 'https://placehold.co/600x400.png', comment: 'Царапина на заднем бампере', 'data-ai-hint': 'car scratch' },
      { id: 'p2', url: 'https://placehold.co/600x400.png', comment: 'Изношенная задняя шина', 'data-ai-hint': 'worn tire' },
    ],
    report: {
      summary: 'Автомобиль в хорошем техническом состоянии, за исключением изношенных задних шин. Кузов и салон в отличном состоянии для своего пробега.',
      overallAssessment: 'Хорошее',
      recommendations: 'Рекомендуется заменить задние шины в ближайшее время. Царапину на бампере можно устранить полировкой.',
    },
    language: 'ru',
  },
  {
    id: '2',
    date: '2024-07-18T12:30:00.000Z',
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
    avatarUrl: 'https://placehold.co/400x400.png',
    photos: [
       { id: 'p3', url: 'https://placehold.co/400x400.png', comment: 'BMW X5, общий вид', 'data-ai-hint': 'suv car' },
    ],
    report: {
      summary: 'Автомобиль в идеальном состоянии. Никаких проблем не обнаружено. Все системы работают исправно.',
      overallAssessment: 'Отличное',
      recommendations: 'Автомобиль не требует вложений. Рекомендуется к покупке.',
    },
    language: 'ru',
  },
];
