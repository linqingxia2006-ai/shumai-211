import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileUp,
  HardDrive,
  Moon,
  Smartphone,
  Sun,
  Tablet,
  WifiOff,
} from 'lucide-react';
import {
  DAILY_MINUTE_TO_UNITS,
  type AppRootState,
  type DailyMinutes,
  type ReviewCycleDays,
  type ThemeMode,
} from '../types';
import { getMediaStorageStats, shareOrDownloadJson } from '../utils/mediaDb';
import { buildFullMigrationPackage, restoreFullMigrationPackage } from '../utils/storage';
import { DesktopInstallerCard } from './DesktopInstallerCard';

interface SettingsViewProps {
  rootState: AppRootState;
  canInstallPwa: boolean;
  isStandalone: boolean;
  swStatus: string;
  onPromptInstall: () => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onChangeDailyMinutes: (mins: DailyMinutes) => void;
  onChangeReviewCycle: (days: ReviewCycleDays) => void;
  onRestoreState: (nextState: AppRootState) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  rootState,
  canInstallPwa,
  isStandalone,
  swStatus,
  onPromptInstall,
  onChangeTheme,
  onChangeDailyMinutes,
  onChangeReviewCycle,
  onRestoreState,
}) => {
  const profile = rootState.profiles[rootState.activeProfile];
  const [mediaStats, setMediaStats] = useState({ count: 0, totalKB: 0 });
  const [busyMsg, setBusyMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  useEffect(() => {
    getMediaStorageStats().then(setMediaStats);
  }, [rootState.albums.length, profile.exams.length]);

  const handleExportFullBackup = async () => {
    setErrMsg(null);
    setBusyMsg('正在打包全部学习记录、考卷原图与双人分科相册原图…');
    try {
      const pkg = await buildFullMigrationPackage(rootState);
      const imgCount = Object.keys(pkg.images).length;
      const res = await shareOrDownloadJson(
        `shumai-full-migration-${new Date().toISOString().slice(0, 10)}.json`,
        pkg,
        '数脉 V2.1 完整离线迁移包（含全部考卷与相册原图）',
      );
      setBusyMsg(
        res === 'shared'
          ? `完整迁移包已唤起分享（含 ${imgCount} 张高清离线原图 + 全部五科进度与错题本）！`
          : `完整迁移包已下载到本地（含 ${imgCount} 张高清离线原图）！换设备一键导入即可无损恢复。`,
      );
    } catch (err) {
      setBusyMsg(null);
      setErrMsg(err instanceof Error ? err.message : '打包迁移包失败');
    }
  };

  const handleImportFullBackup = async (fileList: File[]) => {
    const f = fileList[0];
    if (!f) return;
    setErrMsg(null);
    setBusyMsg('正在校验并恢复完整迁移包与 IndexedDB 原图…');
    try {
      const text = await f.text();
      const parsed = JSON.parse(text);
      const { state, restoredImages } = await restoreFullMigrationPackage(parsed);
      onRestoreState(state);
      const updated = await getMediaStorageStats();
      setMediaStats(updated);
      setBusyMsg(`恢复成功！已还原全部五科学习数据、错题本、考卷与 ${restoredImages} 张相册/考卷原图！`);
    } catch (err) {
      setBusyMsg(null);
      setErrMsg(err instanceof Error ? err.message : '导入迁移包失败');
    }
  };

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1 className="page-title">系统设置、桌面全屏安装与完整迁移</h1>
          <p className="page-desc">
            护眼主题、每日复习配置、iPad + 安卓平板双系统 3 步上桌面图解、离线缓存状态与含原图完整迁移包。
          </p>
        </div>
      </header>

      {busyMsg && <div className="toast-inline">{busyMsg}</div>}
      {errMsg && <div className="toast-inline toast-error">{errMsg}</div>}

      {/* THEME + DAILY STUDY CONFIG */}
      <div className="analytics-two-col">
        <div className="card-surface">
          <h2 className="section-h2">护眼双主题</h2>
          <p className="muted-xs" style={{ marginBottom: 12 }}>
            专为晚自习与长时间平板刷题设计，温暖纸白 / 夜间深炭，零刺眼霓虹光晕。
          </p>
          <div className="theme-pick-row">
            <button
              type="button"
              className={`theme-tile ${rootState.theme === 'paper' ? 'active' : ''}`}
              onClick={() => onChangeTheme('paper')}
            >
              <Sun size={18} />
              <div>
                <strong>温暖护眼纸白</strong>
                <div className="muted-xs">仿真米白纸张，白天/教室最清晰</div>
              </div>
            </button>
            <button
              type="button"
              className={`theme-tile dark-preview ${rootState.theme === 'charcoal' ? 'active' : ''}`}
              onClick={() => onChangeTheme('charcoal')}
            >
              <Moon size={18} />
              <div>
                <strong>夜间深炭护眼</strong>
                <div className="muted-xs">低蓝光深炭底色，晚上回家刷题不刺眼</div>
              </div>
            </button>
          </div>
        </div>

        <div className="card-surface">
          <h2 className="section-h2">每日最低配置与复盘周期</h2>
          <div className="config-group">
            <div className="muted-xs">每天回家可用时间（自动量化微单元任务）：</div>
            <div className="segmented-inline" style={{ marginTop: 6 }}>
              {([30, 60, 90] as DailyMinutes[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`seg-btn ${profile.dailyMinutes === m ? 'active' : ''}`}
                  onClick={() => onChangeDailyMinutes(m)}
                >
                  {m} 分钟（{DAILY_MINUTE_TO_UNITS[m]} 微单元）
                </button>
              ))}
            </div>
          </div>

          <div className="config-group" style={{ marginTop: 14 }}>
            <div className="muted-xs">微单元到期再过一遍周期（跨午夜自动刷新）：</div>
            <div className="segmented-inline" style={{ marginTop: 6 }}>
              {([3, 5, 7] as ReviewCycleDays[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`seg-btn ${profile.reviewCycleDays === d ? 'active' : ''}`}
                  onClick={() => onChangeReviewCycle(d)}
                >
                  每 {d} 天复盘
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ONE-TAP FULLSCREEN DESKTOP INSTALLER + PARTNER QR CODE */}
      <DesktopInstallerCard
        canInstallPwa={canInstallPwa}
        isStandalone={isStandalone}
        onPromptInstall={onPromptInstall}
      />

      {/* ANDROID 1-CLICK INSTALL + IPAD & ANDROID 3-STEP ILLUSTRATED GUIDE */}
      <div className="card-surface">
        <div className="install-head-row">
          <div>
            <h2 className="section-h2">
              <Tablet size={18} /> 双系统 3 步上桌面全屏离线运行图解
            </h2>
            <p className="muted-xs">
              安装到桌面后自动隐藏浏览器地址栏，断网/飞行模式 100% 离线可用，本地 WOFF2 数学公式零缺字。
            </p>
          </div>

          {canInstallPwa ? (
            <button type="button" className="btn-primary" onClick={onPromptInstall}>
              <Download size={16} /> 安卓平板一键装到桌面
            </button>
          ) : isStandalone ? (
            <span className="status-pill status-mastered">
              <CheckCircle2 size={14} /> 当前已处于独立全屏桌面模式
            </span>
          ) : null}
        </div>

        <div className="guide-two-col">
          {/* iPad Safari 3-Step Visual Guide */}
          <div className="guide-platform-box">
            <div className="guide-platform-title">
              <Tablet size={16} /> iPad（Safari 浏览器）3 步上桌面
            </div>
            <div className="guide-steps">
              <div className="guide-step-card">
                <svg viewBox="0 0 64 48" className="guide-svg" aria-hidden="true">
                  <rect x="4" y="4" width="56" height="40" rx="6" fill="none" stroke="currentColor" strokeWidth="2" />
                  <rect x="10" y="10" width="32" height="6" rx="2" fill="currentColor" opacity="0.2" />
                  <path d="M50 18 L50 9 M46 13 L50 9 L54 13" fill="none" stroke="#1E6B52" strokeWidth="2.4" strokeLinecap="round" />
                  <rect x="45" y="15" width="10" height="7" rx="1.5" fill="none" stroke="#1E6B52" strokeWidth="2" />
                </svg>
                <strong>第 1 步</strong>
                <p>用 iPad 自带 <b>Safari</b> 打开本网址，点右上角「分享」箭头图标。</p>
              </div>
              <div className="guide-step-card">
                <svg viewBox="0 0 64 48" className="guide-svg" aria-hidden="true">
                  <rect x="10" y="6" width="44" height="36" rx="6" fill="none" stroke="currentColor" strokeWidth="2" />
                  <rect x="18" y="18" width="28" height="14" rx="4" fill="#1E6B52" opacity="0.16" />
                  <path d="M27 25 H37 M32 20 V30" stroke="#1E6B52" strokeWidth="2.4" strokeLinecap="round" />
                </svg>
                <strong>第 2 步</strong>
                <p>向上滑动菜单，找到并点击「<b>添加到主屏幕</b>」。</p>
              </div>
              <div className="guide-step-card">
                <svg viewBox="0 0 64 48" className="guide-svg" aria-hidden="true">
                  <rect x="20" y="8" width="24" height="24" rx="6" fill="#1E6B52" />
                  <path d="M25 22 Q30 14 35 20 T40 16" fill="none" stroke="#FAF7F2" strokeWidth="2.2" strokeLinecap="round" />
                  <rect x="22" y="36" width="20" height="5" rx="2.5" fill="currentColor" opacity="0.3" />
                </svg>
                <strong>第 3 步</strong>
                <p>确认名称「<b>数脉冲211</b>」点右上角「添加」，从桌面图标启动即全屏离线运行！</p>
              </div>
            </div>
          </div>

          {/* Android Tablet 3-Step Visual Guide */}
          <div className="guide-platform-box">
            <div className="guide-platform-title">
              <Smartphone size={16} /> 安卓平板（Chrome / 华为 / 小米浏览器）3 步上桌面
            </div>
            <div className="guide-steps">
              <div className="guide-step-card">
                <svg viewBox="0 0 64 48" className="guide-svg" aria-hidden="true">
                  <rect x="4" y="4" width="56" height="40" rx="6" fill="none" stroke="currentColor" strokeWidth="2" />
                  <rect x="14" y="16" width="36" height="16" rx="8" fill="#B85C28" opacity="0.18" />
                  <path d="M32 19 V27 M28 24 L32 28 L36 24" fill="none" stroke="#B85C28" strokeWidth="2.4" strokeLinecap="round" />
                </svg>
                <strong>第 1 步</strong>
                <p>若顶部出现「<b>装到桌面</b>」按钮直接点它；或点浏览器右上角「<b>⋮</b> / ≡」菜单。</p>
              </div>
              <div className="guide-step-card">
                <svg viewBox="0 0 64 48" className="guide-svg" aria-hidden="true">
                  <rect x="10" y="6" width="44" height="36" rx="6" fill="none" stroke="currentColor" strokeWidth="2" />
                  <line x1="18" y1="16" x2="46" y2="16" stroke="currentColor" strokeWidth="2" opacity="0.3" />
                  <rect x="16" y="21" width="32" height="11" rx="3" fill="#B85C28" opacity="0.2" />
                  <line x1="21" y1="26.5" x2="43" y2="26.5" stroke="#B85C28" strokeWidth="2.4" strokeLinecap="round" />
                </svg>
                <strong>第 2 步</strong>
                <p>选择「<b>安装应用</b>」或「<b>添加到主屏幕</b>」（华为/小米请顺手允许「创建桌面快捷方式」权限）。</p>
              </div>
              <div className="guide-step-card">
                <svg viewBox="0 0 64 48" className="guide-svg" aria-hidden="true">
                  <rect x="20" y="8" width="24" height="24" rx="6" fill="#1E6B52" />
                  <circle cx="32" cy="20" r="6" fill="none" stroke="#FAF7F2" strokeWidth="2" />
                  <path d="M29 20 L31.5 22.5 L36 17.5" fill="none" stroke="#E0954D" strokeWidth="2.2" strokeLinecap="round" />
                  <rect x="22" y="36" width="20" height="5" rx="2.5" fill="currentColor" opacity="0.3" />
                </svg>
                <strong>第 3 步</strong>
                <p>返回平板桌面点「<b>数脉冲211</b>」图标，支持手写笔仅笔防误触且断网 100% 可用！</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* OFFLINE CACHE STATUS + FULL MIGRATION PACKAGE */}
      <div className="analytics-two-col">
        <div className="card-surface">
          <h2 className="section-h2">
            <WifiOff size={17} /> 离线引擎与本地存储状态
          </h2>
          <div className="kv-list">
            <div className="kv-row">
              <span>Service Worker 状态</span>
              <strong>{swStatus}</strong>
            </div>
            <div className="kv-row">
              <span>构建版本</span>
              <code>{typeof __APP_BUILD_VERSION__ !== 'undefined' ? __APP_BUILD_VERSION__ : 'dev'}</code>
            </div>
            <div className="kv-row">
              <span>离线高清原图（IndexedDB）</span>
              <strong>
                {mediaStats.count} 张（约 {(mediaStats.totalKB / 1024).toFixed(2)} MB）
              </strong>
            </div>
            <div className="kv-row">
              <span>双人分科相册条目</span>
              <strong>{rootState.albums.length} 张</strong>
            </div>
          </div>
        </div>

        <div className="card-surface">
          <h2 className="section-h2">
            <HardDrive size={17} /> 含全部考卷与相册原图的完整迁移包
          </h2>
          <p className="muted-xs" style={{ marginBottom: 12 }}>
            一键将五科进度、60 考点热力图、艾宾浩斯错题本、考卷照片原图与双人分科相册原图全部打包成单个 JSON 文件，用于换平板、清浏览器前备份或双设备完整迁移。
          </p>
          <div className="action-row-wrap">
            <button type="button" className="btn-primary" onClick={handleExportFullBackup}>
              <Download size={15} /> 导出完整迁移包（含全部原图）
            </button>
            <label className="btn-outline file-label-btn">
              <FileUp size={15} />
              <span>从完整迁移包恢复</span>
              <input
                type="file"
                accept="*/*,.json,application/json,text/plain"
                hidden
                onChange={(e) => {
                  const picked = Array.from(e.target.files || []);
                  e.target.value = '';
                  void handleImportFullBackup(picked);
                }}
              />
            </label>
          </div>
        </div>
      </div>
    </section>
  );
};
