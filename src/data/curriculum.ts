import type { BookId, GradeId, MicroUnit, SubjectId } from '../types';
import { MATH_UNITS } from './mathUnits';
import { MATH_XB_UNITS } from './mathXbUnits';
import { PHYSICS_UNITS } from './physicsUnits';
import { PHYSICS_XB_UNITS } from './physicsXbUnits';
import { CHEMISTRY_UNITS } from './chemistryUnits';
import { CHEMISTRY_XB_UNITS } from './chemistryXbUnits';
import { BIOLOGY_UNITS } from './biologyUnits';
import { BIOLOGY_XB_UNITS } from './biologyXbUnits';
import { ENGLISH_UNITS } from './englishUnits';
import { ENGLISH_XB_UNITS } from './englishXbUnits';

export const SUBJECT_LIST: SubjectId[] = ['math', 'physics', 'chemistry', 'biology', 'english'];

export const BOOK_LIST: BookId[] = ['b1', 'b2', 'b3', 'xb1', 'xb2', 'xb3'];

export const SUBJECT_META: Record<
  SubjectId,
  {
    id: SubjectId;
    name: string;
    shortName: string;
    edition: string;
    accentColor: string;
    softBg: string;
    teacherNote: string;
    /** Official PEP new-curriculum books up through 选择性必修三 (no non-existent books) */
    books: BookId[];
  }
> = {
  math: {
    id: 'math',
    name: '数学',
    shortName: '数',
    edition: '人教A版',
    accentColor: '#1E6B52',
    softBg: 'rgba(30, 107, 82, 0.10)',
    teacherNote: '一数精讲 · 必修一~二 + 选必一~三（5册）',
    books: ['b1', 'b2', 'xb1', 'xb2', 'xb3'],
  },
  physics: {
    id: 'physics',
    name: '物理',
    shortName: '物',
    edition: '人教版',
    accentColor: '#2B5B84',
    softBg: 'rgba(43, 91, 132, 0.11)',
    teacherNote: '黄夫人精讲 · 必修一~三 + 选必一~三（6册）',
    books: ['b1', 'b2', 'b3', 'xb1', 'xb2', 'xb3'],
  },
  chemistry: {
    id: 'chemistry',
    name: '化学',
    shortName: '化',
    edition: '人教版',
    accentColor: '#B85C28',
    softBg: 'rgba(184, 92, 40, 0.11)',
    teacherNote: '一化儿精讲 · 必修一~二 + 选必一~三（5册）',
    books: ['b1', 'b2', 'xb1', 'xb2', 'xb3'],
  },
  biology: {
    id: 'biology',
    name: '生物',
    shortName: '生',
    edition: '人教版',
    accentColor: '#4B7438',
    softBg: 'rgba(75, 116, 56, 0.11)',
    teacherNote: '汉水丑生 · 必修一~二 + 选必一~三（5册）',
    books: ['b1', 'b2', 'xb1', 'xb2', 'xb3'],
  },
  english: {
    id: 'english',
    name: '英语',
    shortName: '英',
    edition: '人教版',
    accentColor: '#8B4A3B',
    softBg: 'rgba(139, 74, 59, 0.11)',
    teacherNote: '必修一~三 + 选必一~三（6册 · 冲120+）',
    books: ['b1', 'b2', 'b3', 'xb1', 'xb2', 'xb3'],
  },
};

export const BOOK_META: Record<BookId, { id: BookId; label: string; fullLabel: string; sub: string; isXb?: boolean }> = {
  b1: { id: 'b1', label: '必修一', fullLabel: '必修第一册', sub: '高一上核心筑基' },
  b2: { id: 'b2', label: '必修二', fullLabel: '必修第二册', sub: '高一下拉分主战场' },
  b3: { id: 'b3', label: '必修三', fullLabel: '必修第三册', sub: '物理/英语正式必修三' },
  xb1: { id: 'xb1', label: '选必一', fullLabel: '选择性必修第一册', sub: '高二核心主干', isXb: true },
  xb2: { id: 'xb2', label: '选必二', fullLabel: '选择性必修第二册', sub: '高二下压轴攻坚', isXb: true },
  xb3: { id: 'xb3', label: '选必三', fullLabel: '选择性必修第三册', sub: '高考冲刺211收官', isXb: true },
};

export const GRADE_META: Record<GradeId, { id: GradeId; label: string; desc: string }> = {
  g1: { id: 'g1', label: '高一', desc: '夯基筑底 · 必修模块' },
  g2: { id: 'g2', label: '高二', desc: '选必一~三 · 专题攻坚' },
  g3: { id: 'g3', label: '高三', desc: '一二三轮 · 冲刺 211' },
};

const ALL_MATH: MicroUnit[] = [...MATH_UNITS, ...MATH_XB_UNITS];
const ALL_PHYSICS: MicroUnit[] = [...PHYSICS_UNITS, ...PHYSICS_XB_UNITS];
const ALL_CHEMISTRY: MicroUnit[] = [...CHEMISTRY_UNITS, ...CHEMISTRY_XB_UNITS];
const ALL_BIOLOGY: MicroUnit[] = [...BIOLOGY_UNITS, ...BIOLOGY_XB_UNITS];
const ALL_ENGLISH: MicroUnit[] = [...ENGLISH_UNITS, ...ENGLISH_XB_UNITS];

export const ALL_UNITS: MicroUnit[] = [
  ...ALL_MATH,
  ...ALL_PHYSICS,
  ...ALL_CHEMISTRY,
  ...ALL_BIOLOGY,
  ...ALL_ENGLISH,
];

export const UNITS_BY_ID: Record<string, MicroUnit> = Object.fromEntries(
  ALL_UNITS.map((u) => [u.id, u]),
);

export const UNITS_BY_SUBJECT: Record<SubjectId, MicroUnit[]> = {
  math: ALL_MATH,
  physics: ALL_PHYSICS,
  chemistry: ALL_CHEMISTRY,
  biology: ALL_BIOLOGY,
  english: ALL_ENGLISH,
};
