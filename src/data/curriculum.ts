import type { BookId, GradeId, MicroUnit, SubjectId } from '../types';
import { MATH_UNITS } from './mathUnits';
import { PHYSICS_UNITS } from './physicsUnits';
import { CHEMISTRY_UNITS } from './chemistryUnits';
import { BIOLOGY_UNITS } from './biologyUnits';
import { ENGLISH_UNITS } from './englishUnits';

export const SUBJECT_LIST: SubjectId[] = ['math', 'physics', 'chemistry', 'biology', 'english'];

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
  }
> = {
  math: {
    id: 'math',
    name: '数学',
    shortName: '数',
    edition: '人教A版',
    accentColor: '#1E6B52',
    softBg: 'rgba(30, 107, 82, 0.10)',
    teacherNote: '一数精讲 · 400→211 提分主引擎',
  },
  physics: {
    id: 'physics',
    name: '物理',
    shortName: '物',
    edition: '人教版',
    accentColor: '#2B5B84',
    softBg: 'rgba(43, 91, 132, 0.11)',
    teacherNote: '黄夫人精讲 · 6大实时仿真模型',
  },
  chemistry: {
    id: 'chemistry',
    name: '化学',
    shortName: '化',
    edition: '人教版',
    accentColor: '#B85C28',
    softBg: 'rgba(184, 92, 40, 0.11)',
    teacherNote: '一化儿精讲 · 流程与平衡通法',
  },
  biology: {
    id: 'biology',
    name: '生物',
    shortName: '生',
    edition: '人教版',
    accentColor: '#4B7438',
    softBg: 'rgba(75, 116, 56, 0.11)',
    teacherNote: '汉水丑生 · 遗传与稳态得分王',
  },
  english: {
    id: 'english',
    name: '英语',
    shortName: '英',
    edition: '人教版',
    accentColor: '#8B4A3B',
    softBg: 'rgba(139, 74, 59, 0.11)',
    teacherNote: '长难句/完形/七选五/读后续写',
  },
};

export const BOOK_META: Record<BookId, { id: BookId; label: string; sub: string }> = {
  b1: { id: 'b1', label: '必修一', sub: '高一上核心筑基' },
  b2: { id: 'b2', label: '必修二', sub: '高一下拉分主战场' },
  b3: { id: 'b3', label: '必修三', sub: '必修三 / 选必衔接' },
};

export const GRADE_META: Record<GradeId, { id: GradeId; label: string; desc: string }> = {
  g1: { id: 'g1', label: '高一', desc: '夯基筑底 · 必修一~三' },
  g2: { id: 'g2', label: '高二', desc: '选必拔高 · 专题攻坚' },
  g3: { id: 'g3', label: '高三', desc: '一二三轮 · 冲刺 211' },
};

export const ALL_UNITS: MicroUnit[] = [
  ...MATH_UNITS,
  ...PHYSICS_UNITS,
  ...CHEMISTRY_UNITS,
  ...BIOLOGY_UNITS,
  ...ENGLISH_UNITS,
];

export const UNITS_BY_ID: Record<string, MicroUnit> = Object.fromEntries(
  ALL_UNITS.map((u) => [u.id, u]),
);

export const UNITS_BY_SUBJECT: Record<SubjectId, MicroUnit[]> = {
  math: MATH_UNITS,
  physics: PHYSICS_UNITS,
  chemistry: CHEMISTRY_UNITS,
  biology: BIOLOGY_UNITS,
  english: ENGLISH_UNITS,
};
