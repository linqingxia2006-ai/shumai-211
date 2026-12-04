import type {
  AlbumPhotoMeta,
  AppRootState,
  StudyProfile,
  SubjectId,
} from '../types';
import { getTodayStr } from './date';
import { getAllImagesFromDb, saveImageToDb } from './mediaDb';

export const STORAGE_KEY = 'shumai_v21_state';
export const STATE_VERSION = '2.1.0';

export function createDefaultProfile(nickname: string): StudyProfile {
  const today = getTodayStr();
  return {
    nickname,
    targetSchool: '武汉大学 / 华中科技大学（冲刺 211）',
    targetScore: 580,
    dailyMinutes: 60,
    reviewCycleDays: 5,
    streakDays: 1,
    lastActiveDate: today,
    todayMinutesDone: 0,
    todayUnitsDone: [],
    unitProgress: {},
    math60Status: {},
    mistakes: [],
    exams: [],
  };
}

export function createInitialRootState(): AppRootState {
  return {
    version: STATE_VERSION,
    theme: 'paper',
    activeProfile: 'primary',
    profiles: {
      primary: createDefaultProfile('我（高一冲211）'),
      partnerLocal: createDefaultProfile('搭子（同平板档案）'),
    },
    albums: [],
  };
}

function sanitizeProfile(
  base: StudyProfile,
  raw?: Partial<StudyProfile>,
): StudyProfile {
  if (!raw || typeof raw !== 'object') return base;
  const dailyMinutes = raw.dailyMinutes === 30 || raw.dailyMinutes === 60 || raw.dailyMinutes === 90
    ? raw.dailyMinutes
    : base.dailyMinutes;
  const reviewCycleDays =
    raw.reviewCycleDays === 3 || raw.reviewCycleDays === 5 || raw.reviewCycleDays === 7
      ? raw.reviewCycleDays
      : base.reviewCycleDays;

  return {
    ...base,
    ...raw,
    dailyMinutes,
    reviewCycleDays,
    streakDays: typeof raw.streakDays === 'number' && raw.streakDays >= 1 ? raw.streakDays : 1,
    todayMinutesDone:
      typeof raw.todayMinutesDone === 'number' && raw.todayMinutesDone >= 0
        ? raw.todayMinutesDone
        : 0,
    todayUnitsDone: Array.isArray(raw.todayUnitsDone) ? raw.todayUnitsDone : [],
    unitProgress:
      raw.unitProgress && typeof raw.unitProgress === 'object' ? raw.unitProgress : {},
    math60Status:
      raw.math60Status && typeof raw.math60Status === 'object' ? raw.math60Status : {},
    mistakes: Array.isArray(raw.mistakes) ? raw.mistakes : [],
    exams: Array.isArray(raw.exams) ? raw.exams : [],
    vocabMastery:
      raw.vocabMastery && typeof raw.vocabMastery === 'object' ? raw.vocabMastery : {},
    bioMemoDone:
      raw.bioMemoDone && typeof raw.bioMemoDone === 'object' ? raw.bioMemoDone : {},
    chemAtlasDone:
      raw.chemAtlasDone && typeof raw.chemAtlasDone === 'object' ? raw.chemAtlasDone : {},
    grammarStageDone:
      raw.grammarStageDone && typeof raw.grammarStageDone === 'object'
        ? raw.grammarStageDone
        : {},
    eliteQuestionDone:
      raw.eliteQuestionDone && typeof raw.eliteQuestionDone === 'object'
        ? raw.eliteQuestionDone
        : {},
  };
}

export function loadAppState(): AppRootState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialRootState();
    const parsed = JSON.parse(raw) as Partial<AppRootState>;
    const base = createInitialRootState();
    const theme = parsed.theme === 'charcoal' ? 'charcoal' : 'paper';
    const activeProfile = parsed.activeProfile === 'partnerLocal' ? 'partnerLocal' : 'primary';
    return {
      ...base,
      theme,
      activeProfile,
      version: STATE_VERSION,
      profiles: {
        primary: sanitizeProfile(base.profiles.primary, parsed.profiles?.primary),
        partnerLocal: sanitizeProfile(base.profiles.partnerLocal, parsed.profiles?.partnerLocal),
      },
      albums: Array.isArray(parsed.albums) ? parsed.albums : [],
    };
  } catch {
    return createInitialRootState();
  }
}

export function saveAppState(state: AppRootState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Quota fallback: silently avoid crashing UI
  }
}

/**
 * Refresh daily counters & streak whenever the local calendar date advances past lastActiveDate.
 * Guards against backward system clock jumps and properly resets streak if >= 1 full day was missed.
 */
export function rolloverProfileForDate(profile: StudyProfile, todayStr: string): StudyProfile {
  if (!todayStr || todayStr <= profile.lastActiveDate) return profile;
  const [y, m, d] = todayStr.split('-').map(Number);
  if (!y || !m || !d) return profile;
  const yesterday = new Date(y, m - 1, d - 1);
  const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

  const keptStreak =
    profile.lastActiveDate === yStr && profile.todayUnitsDone.length > 0
      ? profile.streakDays + 1
      : 1;

  return {
    ...profile,
    lastActiveDate: todayStr,
    streakDays: keptStreak,
    todayMinutesDone: 0,
    todayUnitsDone: [],
  };
}

export interface FullMigrationPackage {
  kind: 'shumai-full-backup';
  version: string;
  exportedAt: string;
  state: AppRootState;
  images: Record<string, string>;
}

export async function buildFullMigrationPackage(state: AppRootState): Promise<FullMigrationPackage> {
  const images = await getAllImagesFromDb();
  return {
    kind: 'shumai-full-backup',
    version: STATE_VERSION,
    exportedAt: new Date().toISOString(),
    state,
    images,
  };
}

export async function restoreFullMigrationPackage(
  rawObj: unknown,
): Promise<{ state: AppRootState; restoredImages: number }> {
  const pkg = rawObj as Partial<FullMigrationPackage>;
  if (!pkg || pkg.kind !== 'shumai-full-backup' || !pkg.state) {
    throw new Error('不是有效的「数脉完整迁移包」JSON 文件，请确认文件来源。');
  }
  const base = createInitialRootState();
  const theme = pkg.state.theme === 'charcoal' ? 'charcoal' : 'paper';
  const activeProfile = pkg.state.activeProfile === 'partnerLocal' ? 'partnerLocal' : 'primary';
  const merged: AppRootState = {
    ...base,
    theme,
    activeProfile,
    version: STATE_VERSION,
    profiles: {
      primary: sanitizeProfile(base.profiles.primary, pkg.state.profiles?.primary),
      partnerLocal: sanitizeProfile(base.profiles.partnerLocal, pkg.state.profiles?.partnerLocal),
    },
    albums: Array.isArray(pkg.state.albums) ? pkg.state.albums : [],
  };

  let restoredImages = 0;
  if (pkg.images && typeof pkg.images === 'object') {
    for (const [id, dataUrl] of Object.entries(pkg.images)) {
      if (typeof dataUrl === 'string' && dataUrl.startsWith('data:image/')) {
        await saveImageToDb(id, dataUrl);
        restoredImages += 1;
      }
    }
  }
  saveAppState(merged);
  return { state: merged, restoredImages };
}

export interface AlbumShareBundle {
  kind: 'shumai-album-bundle';
  version: string;
  exportedAt: string;
  senderNickname: string;
  scope: 'all' | SubjectId;
  photos: Array<AlbumPhotoMeta & { dataUrl: string }>;
}

export function importAlbumBundleAsPartner(
  currentAlbums: AlbumPhotoMeta[],
  bundle: AlbumShareBundle,
): { nextAlbums: AlbumPhotoMeta[]; toSaveImages: Array<{ id: string; dataUrl: string }>; added: number } {
  if (!bundle || bundle.kind !== 'shumai-album-bundle' || !Array.isArray(bundle.photos)) {
    throw new Error('不是有效的「数脉相册互传包」JSON 文件。');
  }
  const existingIds = new Set(currentAlbums.map((a) => a.id));
  const additions: AlbumPhotoMeta[] = [];
  const toSaveImages: Array<{ id: string; dataUrl: string }> = [];

  for (const photo of bundle.photos) {
    if (!photo.dataUrl || !photo.dataUrl.startsWith('data:image/')) continue;
    // Always namespace & place strictly inside 'partner' album so it NEVER mixes into 'mine'!
    const partnerPhotoId = photo.id.startsWith('partner_') ? photo.id : `partner_${photo.id}`;
    if (existingIds.has(partnerPhotoId)) continue;
    existingIds.add(partnerPhotoId);
    additions.push({
      id: partnerPhotoId,
      owner: 'partner',
      subject: photo.subject,
      grade: photo.grade,
      note: photo.note || `来自 ${bundle.senderNickname || '搭子'}`,
      createdAt: photo.createdAt || new Date().toISOString(),
      width: photo.width,
      height: photo.height,
    });
    toSaveImages.push({ id: partnerPhotoId, dataUrl: photo.dataUrl });
  }

  return {
    nextAlbums: [...additions, ...currentAlbums],
    toSaveImages,
    added: additions.length,
  };
}
