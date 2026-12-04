import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Atom,
  Award,
  BookOpenCheck,
  Brain,
  Download,
  FileSpreadsheet,
  Grid3x3,
  Images,
  Moon,
  PenTool,
  Settings,
  Sparkles,
  Sun,
  Users,
  Wifi,
  WifiOff,
  type LucideIcon,
} from 'lucide-react';
import {
  EBBINGHAUS_INTERVALS,
  type AlbumPhotoMeta,
  type AppRootState,
  type DailyMinutes,
  type DiagStatus,
  type ExamRecord,
  type MistakeItem,
  type PartnerPkSnapshot,
  type ProfileSlot,
  type ReviewCycleDays,
  type StudyProfile,
  type TabId,
  type ThemeMode,
  type VocabMastery,
} from './types';
import { ALL_UNITS, UNITS_BY_ID } from './data/curriculum';
import { addDays, getTodayStr } from './utils/date';
import {
  advanceMistakeReview,
  computeFourBuckets,
  isMistakeDue,
  recordUnitCompletion,
} from './utils/schedule';
import {
  loadAppState,
  rolloverProfileForDate,
  saveAppState,
} from './utils/storage';
import { deleteImageFromDb } from './utils/mediaDb';
import { StudyRoomView } from './components/StudyRoomView';
import { EliteDrillView } from './components/EliteDrillView';
import { SubjectBoostView } from './components/SubjectBoostView';
import { PhysicsLabView } from './components/PhysicsLabView';
import { Math60DiagView } from './components/Math60DiagView';
import { MistakesView } from './components/MistakesView';
import { ExamAnalyzerView } from './components/ExamAnalyzerView';
import { PartnerView } from './components/PartnerView';
import { AlbumsView } from './components/AlbumsView';
import { SettingsView } from './components/SettingsView';
import { Scratchpad } from './components/Scratchpad';

interface NavItem {
  id: TabId;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'study', label: '五科微单元精学', shortLabel: '精学室', icon: BookOpenCheck },
  { id: 'elite', label: '全国名校刷题营', shortLabel: '名校题', icon: Award },
  { id: 'boost', label: '英化生数理急救', shortLabel: '急救站', icon: Sparkles },
  { id: 'physics', label: '物理6大仿真实验', shortLabel: '物理仿真', icon: Atom },
  { id: 'math60', label: '数学60考点热力图', shortLabel: '60考点', icon: Grid3x3 },
  { id: 'mistakes', label: '艾宾浩斯错题本', shortLabel: '错题本', icon: Brain },
  { id: 'exams', label: '考卷拍照与拉分榜', shortLabel: '考卷分析', icon: FileSpreadsheet },
  { id: 'partner', label: '双人共享与PK互通', shortLabel: '双人PK', icon: Users },
  { id: 'albums', label: '双人分科学习相册', shortLabel: '分科相册', icon: Images },
  { id: 'settings', label: '设置与桌面安装', shortLabel: '设置', icon: Settings },
];

export default function App() {
  const [todayStr, setTodayStr] = useState<string>(() => getTodayStr());
  const [rootState, setRootState] = useState<AppRootState>(() => {
    const loaded = loadAppState();
    const today = getTodayStr();
    return {
      ...loaded,
      profiles: {
        primary: rolloverProfileForDate(loaded.profiles.primary, today),
        partnerLocal: rolloverProfileForDate(loaded.profiles.partnerLocal, today),
      },
    };
  });

  const [activeTab, setActiveTab] = useState<TabId>('study');
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [scratchpadOpen, setScratchpadOpen] = useState(false);
  const [scratchpadTitle, setScratchpadTitle] = useState<string | undefined>(undefined);
  const [isLandscapeDockable, setIsLandscapeDockable] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1080 : true,
  );
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  // PWA install prompt & SW status
  const [deferredInstall, setDeferredInstall] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const nav = navigator as Navigator & { standalone?: boolean };
    return (
      window.matchMedia('(display-mode: standalone)').matches || nav.standalone === true
    );
  });
  const [swStatus, setSwStatus] = useState<string>('正在初始化离线缓存…');

  // Persist state & apply theme class to <html>
  useEffect(() => {
    saveAppState(rootState);
    document.documentElement.setAttribute('data-theme', rootState.theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', rootState.theme === 'charcoal' ? '#151716' : '#1E6B52');
    }
  }, [rootState]);

  // Listen to visibilitychange + focus + interval for automatic midnight date refresh
  useEffect(() => {
    const checkDateRollover = () => {
      const nowStr = getTodayStr();
      if (nowStr !== todayStr) {
        setTodayStr(nowStr);
        setRootState((prev) => ({
          ...prev,
          profiles: {
            primary: rolloverProfileForDate(prev.profiles.primary, nowStr),
            partnerLocal: rolloverProfileForDate(prev.profiles.partnerLocal, nowStr),
          },
        }));
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkDateRollover();
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', checkDateRollover);
    const timer = window.setInterval(checkDateRollover, 60_000);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', checkDateRollover);
      window.clearInterval(timer);
    };
  }, [todayStr]);

  // Viewport resize listener for docked vs drawer scratchpad
  useEffect(() => {
    const onResize = () => setIsLandscapeDockable(window.innerWidth >= 1080);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Online/Offline indicator + beforeinstallprompt for Android tablets
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onBeforeInstall = (e: BeforeInstallPromptEvent) => {
      e.preventDefault();
      setDeferredInstall(e);
    };
    const onAppInstalled = () => {
      setDeferredInstall(null);
      setIsStandalone(true);
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  // Register offline Service Worker
  useEffect(() => {
    if (!('serviceWorker' in navigator)) {
      setSwStatus('当前浏览器不支持 Service Worker');
      return;
    }
    if (import.meta.env.DEV) {
      setSwStatus('开发模式（构建部署后自动启用离线预缓存）');
      return;
    }

    navigator.serviceWorker
      .register('./sw.js', { scope: './' })
      .then((reg) => {
        setSwStatus('离线引擎已就绪（全部 JS/CSS/WOFF2/图标已缓存）');
        const worker = reg.active || reg.waiting || reg.installing;
        if (worker && typeof MessageChannel !== 'undefined') {
          const ch = new MessageChannel();
          ch.port1.onmessage = (ev) => {
            if (ev.data?.version) {
              setSwStatus(
                `已激活 ${ev.data.version} · 已预缓存 ${ev.data.precacheCount} 项离线资源`,
              );
            }
          };
          try {
            worker.postMessage({ type: 'GET_SW_INFO' }, [ch.port2]);
          } catch {
            // ignore
          }
        }
      })
      .catch(() => {
        setSwStatus('离线缓存注册等待 HTTPS 环境');
      });
  }, []);

  const profile = rootState.profiles[rootState.activeProfile];

  const updateActiveProfile = useCallback(
    (updater: (p: StudyProfile) => StudyProfile) => {
      setRootState((prev) => ({
        ...prev,
        profiles: {
          ...prev.profiles,
          [prev.activeProfile]: updater(prev.profiles[prev.activeProfile]),
        },
      }));
    },
    [],
  );

  const handlePromptInstall = async () => {
    if (!deferredInstall) return;
    try {
      await deferredInstall.prompt();
      const choice = await deferredInstall.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredInstall(null);
      }
    } catch {
      setDeferredInstall(null);
    }
  };

  const handleCompleteUnit = (unitId: string, accuracy: number) => {
    const unit = UNITS_BY_ID[unitId];
    if (!unit) return;
    updateActiveProfile((p) => {
      const nextProg = recordUnitCompletion(
        p.unitProgress[unitId],
        unitId,
        accuracy,
        todayStr,
        p.reviewCycleDays,
      );
      const alreadyToday = p.todayUnitsDone.includes(unitId);
      return {
        ...p,
        todayUnitsDone: alreadyToday ? p.todayUnitsDone : [...p.todayUnitsDone, unitId],
        todayMinutesDone: alreadyToday ? p.todayMinutesDone : p.todayMinutesDone + unit.minutes,
        unitProgress: {
          ...p.unitProgress,
          [unitId]: nextProg,
        },
      };
    });
  };

  const handleToggleMastered = (unitId: string) => {
    updateActiveProfile((p) => {
      const cur = p.unitProgress[unitId];
      const wasMastered =
        Boolean(cur?.manualMastered) ||
        Boolean(cur && cur.reviewCount >= 3 && cur.bestAccuracy >= 80);
      const nextMastered = !wasMastered;
      return {
        ...p,
        unitProgress: {
          ...p.unitProgress,
          [unitId]: {
            unitId,
            reviewCount: nextMastered
              ? Math.max(cur?.reviewCount || 0, 3)
              : Math.min(cur?.reviewCount || 1, 2),
            lastReviewedDate: cur?.lastReviewedDate || todayStr,
            nextReviewDate: nextMastered
              ? cur?.nextReviewDate || addDays(todayStr, 14)
              : addDays(todayStr, p.reviewCycleDays),
            bestAccuracy: nextMastered
              ? Math.max(cur?.bestAccuracy || 0, 90)
              : cur?.bestAccuracy || 0,
            lastAccuracy: cur?.lastAccuracy || 85,
            attempts: Math.max(cur?.attempts || 0, 1),
            manualMastered: nextMastered,
          },
        },
      };
    });
  };

  const handleAddMistake = (
    item: Omit<MistakeItem, 'id' | 'stage' | 'createdAt' | 'lastReviewedDate' | 'nextReviewDate'>,
  ) => {
    const nextDate = addDays(todayStr, EBBINGHAUS_INTERVALS[0]);
    updateActiveProfile((p) => {
      if (item.unitId && item.questionId) {
        const existingIdx = p.mistakes.findIndex(
          (m) => m.unitId === item.unitId && m.questionId === item.questionId,
        );
        if (existingIdx !== -1) {
          const updated = [...p.mistakes];
          updated[existingIdx] = {
            ...updated[existingIdx],
            stage: 0,
            lastReviewedDate: todayStr,
            nextReviewDate: nextDate,
          };
          return { ...p, mistakes: updated };
        }
      }
      const newItem: MistakeItem = {
        ...item,
        id: `ms_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        stage: 0,
        createdAt: todayStr,
        lastReviewedDate: todayStr,
        nextReviewDate: nextDate,
      };
      return {
        ...p,
        mistakes: [newItem, ...p.mistakes],
      };
    });
  };

  const handleReviewMistake = (id: string, mastered: boolean) => {
    updateActiveProfile((p) => ({
      ...p,
      mistakes: p.mistakes.map((m) =>
        m.id === id ? advanceMistakeReview(m, mastered, todayStr) : m,
      ),
    }));
  };

  const handleDeleteMistake = (id: string) => {
    setRootState((prev) => {
      const active = prev.profiles[prev.activeProfile];
      const target = active.mistakes.find((m) => m.id === id);
      const nextMistakes = active.mistakes.filter((m) => m.id !== id);
      const nextProfiles = {
        ...prev.profiles,
        [prev.activeProfile]: { ...active, mistakes: nextMistakes },
      };
      if (target?.photoId) {
        const stillUsed =
          Object.values(nextProfiles).some(
            (pr) =>
              pr.mistakes.some((m) => m.photoId === target.photoId) ||
              pr.exams.some((ex) => ex.photoIds.includes(target.photoId!)),
          ) || prev.albums.some((a) => a.id === target.photoId);
        if (!stillUsed) {
          void deleteImageFromDb(target.photoId);
        }
      }
      return { ...prev, profiles: nextProfiles };
    });
  };

  const handleSaveExam = (exam: ExamRecord) => {
    updateActiveProfile((p) => {
      const exists = p.exams.some((e) => e.id === exam.id);
      return {
        ...p,
        exams: exists
          ? p.exams.map((e) => (e.id === exam.id ? exam : e))
          : [exam, ...p.exams],
      };
    });
  };

  const handleDeleteExam = (examId: string) => {
    setRootState((prev) => {
      const active = prev.profiles[prev.activeProfile];
      const target = active.exams.find((e) => e.id === examId);
      const nextExams = active.exams.filter((e) => e.id !== examId);
      const nextProfiles = {
        ...prev.profiles,
        [prev.activeProfile]: { ...active, exams: nextExams },
      };
      if (target?.photoIds?.length) {
        for (const pid of target.photoIds) {
          const stillUsed =
            Object.values(nextProfiles).some(
              (pr) =>
                pr.mistakes.some((m) => m.photoId === pid) ||
                pr.exams.some((ex) => ex.photoIds.includes(pid)),
            ) || prev.albums.some((a) => a.id === pid);
          if (!stillUsed) {
            void deleteImageFromDb(pid);
          }
        }
      }
      return { ...prev, profiles: nextProfiles };
    });
  };

  const handleJumpToUnit = (unitId: string) => {
    setSelectedUnitId(unitId);
    setActiveTab('study');
  };

  const handleToggleScratchpad = (contextTitle?: string) => {
    if (contextTitle) setScratchpadTitle(contextTitle);
    setScratchpadOpen((v) => !v);
  };

  // Badge counts for sidebar
  const dueUnitCount = useMemo(
    () => computeFourBuckets(ALL_UNITS, profile.unitProgress, todayStr).due.count,
    [profile.unitProgress, todayStr],
  );
  const dueMistakeCount = useMemo(
    () => profile.mistakes.filter((m) => isMistakeDue(m, todayStr)).length,
    [profile.mistakes, todayStr],
  );

  // Scratchpad docks on the right on landscape screens in Study, Elite Drill & Mistakes views
  const shouldDockScratchpad =
    scratchpadOpen &&
    isLandscapeDockable &&
    (activeTab === 'study' || activeTab === 'elite' || activeTab === 'mistakes');

  const handleQuickDesktopInstall = () => {
    if (deferredInstall) {
      handlePromptInstall();
    } else {
      setActiveTab('settings');
    }
  };

  return (
    <div className="app-shell">
      {/* LEFT SIDEBAR RAIL (Landscape iPad / Android Tablet / Desktop) */}
      <aside className="sidebar-rail" aria-label="主导航">
        <div className="brand-block">
          <img src="./icons/favicon.svg" alt="数脉211" className="brand-logo" />
          <div>
            <div className="brand-name">数脉 V2.1</div>
            <div className="brand-sub">五科冲211 · 必修~选必三</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const badge =
              item.id === 'study' && dueUnitCount > 0
                ? dueUnitCount
                : item.id === 'mistakes' && dueMistakeCount > 0
                  ? dueMistakeCount
                  : 0;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-btn ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {badge > 0 && <span className="nav-badge">{badge}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          {!isStandalone && (
            <button type="button" className="install-pill-btn" onClick={handleQuickDesktopInstall}>
              <Download size={15} />
              <span>{deferredInstall ? '一键装到桌面' : '全屏装到桌面'}</span>
            </button>
          )}

          <button
            type="button"
            className={`nav-utility-btn ${scratchpadOpen ? 'active' : ''}`}
            onClick={() => handleToggleScratchpad('随手演算草稿')}
          >
            <PenTool size={15} />
            <span>{scratchpadOpen ? '收起草稿板' : '呼出草稿板'}</span>
          </button>

          <div className="sidebar-meta-row">
            <button
              type="button"
              className="icon-btn"
              title="切换护眼纸白 / 夜间深炭"
              onClick={() =>
                setRootState((prev) => ({
                  ...prev,
                  theme: prev.theme === 'paper' ? 'charcoal' : 'paper',
                }))
              }
            >
              {rootState.theme === 'paper' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
            <span className="profile-tag" title={profile.nickname}>
              {profile.nickname}
            </span>
            <span
              className={`online-dot ${isOnline ? 'online' : 'offline'}`}
              title={isOnline ? '在线' : '离线模式（全部资源本地运行）'}
            >
              {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
            </span>
          </div>
        </div>
      </aside>

      {/* MOBILE / PORTRAIT TOP HEADER */}
      <header className="mobile-topbar">
        <div className="mobile-brand">
          <img src="./icons/favicon.svg" alt="数脉" className="brand-logo-sm" />
          <strong>数脉 V2.1 · 冲211</strong>
        </div>
        <div className="mobile-top-actions">
          {!isStandalone && (
            <button
              type="button"
              className="btn-primary compact-btn"
              onClick={handleQuickDesktopInstall}
            >
              <Download size={13} /> 装到桌面
            </button>
          )}
          <button
            type="button"
            className={`icon-btn ${scratchpadOpen ? 'active-ring' : ''}`}
            onClick={() => handleToggleScratchpad('随手演算草稿')}
            title="手写草稿板"
          >
            <PenTool size={17} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() =>
              setRootState((prev) => ({
                ...prev,
                theme: prev.theme === 'paper' ? 'charcoal' : 'paper',
              }))
            }
            title="切换护眼主题"
          >
            {rootState.theme === 'paper' ? <Moon size={17} /> : <Sun size={17} />}
          </button>
        </div>
      </header>

      {/* MAIN CONTENT + OPTIONAL DOCKED RIGHT SPLIT SCRATCHPAD */}
      <div className={`workspace-split ${shouldDockScratchpad ? 'has-docked-pad' : ''}`}>
        <main className="main-scroll">
          {activeTab === 'study' && (
            <StudyRoomView
              profile={profile}
              theme={rootState.theme}
              todayStr={todayStr}
              selectedUnitId={selectedUnitId}
              onSelectUnit={setSelectedUnitId}
              onCompleteUnit={handleCompleteUnit}
              onToggleMastered={handleToggleMastered}
              onAddMistake={handleAddMistake}
              onToggleScratchpad={handleToggleScratchpad}
              scratchpadOpen={scratchpadOpen}
            />
          )}

          {activeTab === 'elite' && (
            <EliteDrillView
              profile={profile}
              todayStr={todayStr}
              onRecordEliteResult={(questionId, correct) =>
                updateActiveProfile((p) => ({
                  ...p,
                  eliteQuestionDone: {
                    ...(p.eliteQuestionDone || {}),
                    [questionId]: { correct, date: todayStr },
                  },
                }))
              }
              onAddMistake={handleAddMistake}
              onJumpToUnit={handleJumpToUnit}
              onToggleScratchpad={handleToggleScratchpad}
              scratchpadOpen={scratchpadOpen}
            />
          )}

          {activeTab === 'boost' && (
            <SubjectBoostView
              profile={profile}
              onSetVocabMastery={(word: string, status: VocabMastery) =>
                updateActiveProfile((p) => ({
                  ...p,
                  vocabMastery: { ...(p.vocabMastery || {}), [word]: status },
                }))
              }
              onToggleGrammarStage={(lessonId: string) =>
                updateActiveProfile((p) => ({
                  ...p,
                  grammarStageDone: {
                    ...(p.grammarStageDone || {}),
                    [lessonId]: !(p.grammarStageDone || {})[lessonId],
                  },
                }))
              }
              onToggleBioMemo={(id: string) =>
                updateActiveProfile((p) => ({
                  ...p,
                  bioMemoDone: {
                    ...(p.bioMemoDone || {}),
                    [id]: !(p.bioMemoDone || {})[id],
                  },
                }))
              }
              onToggleChemAtlas={(id: string) =>
                updateActiveProfile((p) => ({
                  ...p,
                  chemAtlasDone: {
                    ...(p.chemAtlasDone || {}),
                    [id]: !(p.chemAtlasDone || {})[id],
                  },
                }))
              }
            />
          )}

          {activeTab === 'physics' && (
            <PhysicsLabView theme={rootState.theme} onJumpToUnit={handleJumpToUnit} />
          )}

          {activeTab === 'math60' && (
            <Math60DiagView
              statusMap={profile.math60Status}
              onUpdateStatus={(pointId: string, status: DiagStatus) =>
                updateActiveProfile((p) => ({
                  ...p,
                  math60Status: { ...p.math60Status, [pointId]: status },
                }))
              }
              onJumpToUnit={handleJumpToUnit}
            />
          )}

          {activeTab === 'mistakes' && (
            <MistakesView
              mistakes={profile.mistakes}
              todayStr={todayStr}
              onReviewMistake={handleReviewMistake}
              onAddMistake={handleAddMistake}
              onDeleteMistake={handleDeleteMistake}
              onJumpToUnit={handleJumpToUnit}
              onToggleScratchpad={handleToggleScratchpad}
              scratchpadOpen={scratchpadOpen}
            />
          )}

          {activeTab === 'exams' && (
            <ExamAnalyzerView
              exams={profile.exams}
              onSaveExam={handleSaveExam}
              onDeleteExam={handleDeleteExam}
              onJumpToUnit={handleJumpToUnit}
              onAddMistake={handleAddMistake}
            />
          )}

          {activeTab === 'partner' && (
            <PartnerView
              activeProfile={rootState.activeProfile}
              profiles={rootState.profiles}
              todayStr={todayStr}
              canInstallPwa={!!deferredInstall}
              isStandalone={isStandalone}
              onPromptInstall={handlePromptInstall}
              onSwitchProfile={(slot: ProfileSlot) =>
                setRootState((prev) => ({ ...prev, activeProfile: slot }))
              }
              onUpdateNickname={(nickname: string) =>
                updateActiveProfile((p) => ({ ...p, nickname }))
              }
              onSavePartnerSnapshot={(snap: PartnerPkSnapshot) =>
                updateActiveProfile((p) => ({ ...p, partnerSnapshot: snap }))
              }
              onRecordPkQuiz={(score: number, total: number) =>
                updateActiveProfile((p) => ({
                  ...p,
                  lastPkQuizScore: { score, total, date: todayStr },
                }))
              }
            />
          )}

          {activeTab === 'albums' && (
            <AlbumsView
              albums={rootState.albums}
              nickname={profile.nickname}
              onChangeAlbums={(next: AlbumPhotoMeta[]) =>
                setRootState((prev) => ({ ...prev, albums: next }))
              }
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              rootState={rootState}
              canInstallPwa={!!deferredInstall}
              isStandalone={isStandalone}
              swStatus={swStatus}
              onPromptInstall={handlePromptInstall}
              onChangeTheme={(theme: ThemeMode) =>
                setRootState((prev) => ({ ...prev, theme }))
              }
              onChangeDailyMinutes={(mins: DailyMinutes) =>
                updateActiveProfile((p) => ({ ...p, dailyMinutes: mins }))
              }
              onChangeReviewCycle={(days: ReviewCycleDays) =>
                updateActiveProfile((p) => ({ ...p, reviewCycleDays: days }))
              }
              onRestoreState={(nextState: AppRootState) => setRootState(nextState)}
            />
          )}
        </main>

        {/* DOCKED RIGHT-SPLIT SCRATCHPAD (Landscape Study & Mistakes) */}
        {shouldDockScratchpad && (
          <Scratchpad
            theme={rootState.theme}
            mode="docked"
            contextTitle={scratchpadTitle}
            onClose={() => setScratchpadOpen(false)}
          />
        )}
      </div>

      {/* DRAWER SCRATCHPAD (Portrait / Narrow screens or other tabs) */}
      {scratchpadOpen && !shouldDockScratchpad && (
        <div className="drawer-backdrop" onClick={() => setScratchpadOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="drawer-panel-host">
            <Scratchpad
              theme={rootState.theme}
              mode="drawer"
              contextTitle={scratchpadTitle}
              onClose={() => setScratchpadOpen(false)}
            />
          </div>
        </div>
      )}

      {/* PORTRAIT / MOBILE BOTTOM TAB BAR */}
      <nav className="mobile-bottom-nav" aria-label="底部频道栏">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              className={`bottom-tab-btn ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <Icon size={18} />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
