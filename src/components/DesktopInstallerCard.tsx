import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  QrCode,
  Share2,
  Smartphone,
  Tablet,
} from 'lucide-react';

const INSTALL_PAGE_URL = 'https://linqingxia2006-ai.github.io/shumai-211/install.html';
const IPAD_PROFILE_HREF = './install/shumai-211-ipad.mobileconfig';

interface DesktopInstallerCardProps {
  canInstallPwa: boolean;
  isStandalone: boolean;
  onPromptInstall: () => void;
  compact?: boolean;
}

async function waitForServiceWorkerController(timeoutMs = 2500): Promise<boolean> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return false;
  if (navigator.serviceWorker.controller) return true;

  return new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      navigator.serviceWorker.removeEventListener('controllerchange', onChange);
      resolve(ok);
    };
    const onChange = () => {
      if (navigator.serviceWorker.controller) finish(true);
    };
    navigator.serviceWorker.addEventListener('controllerchange', onChange);
    const timer = window.setTimeout(() => finish(Boolean(navigator.serviceWorker.controller)), timeoutMs);

    navigator.serviceWorker.ready
      .then((reg) => {
        if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        if (navigator.serviceWorker.controller) finish(true);
      })
      .catch(() => finish(false));
  });
}

export const DesktopInstallerCard: React.FC<DesktopInstallerCardProps> = ({
  canInstallPwa,
  isStandalone,
  onPromptInstall,
  compact = false,
}) => {
  const [notice, setNotice] = useState<string | null>(null);
  const [downloadingProfile, setDownloadingProfile] = useState(false);

  const deviceInfo = useMemo(() => {
    if (typeof navigator === 'undefined') {
      return { isIOS: false, isNonSafariIOS: false, isAndroid: false, isWeChat: false };
    }
    const ua = navigator.userAgent || '';
    const isIPad =
      /iPad/i.test(ua) ||
      (/Macintosh/i.test(ua) && typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1);
    const isIOS = isIPad || /iPhone|iPod/i.test(ua);
    const isWeChat = /MicroMessenger|QQ\/|DingTalk|Weibo/i.test(ua);
    const isNonSafariIOS =
      isIOS &&
      (/CriOS|EdgiOS|Edg\/|FxiOS|OPiOS|Quark|UCBrowser|baiduboxapp|MQQBrowser|MicroMessenger|QQ\/|DingTalk|Weibo|BiliApp|XiaoHongShu/i.test(
        ua,
      ) ||
        !/Safari/i.test(ua) ||
        !/Version\//i.test(ua));
    return {
      isIOS,
      isNonSafariIOS,
      isAndroid: /Android/i.test(ua),
      isWeChat,
    };
  }, []);

  const inviteText = `【数脉冲211 · 五科全屏离线复习App】\n覆盖必修一~选必三（135微单元+634全国名校题+6300+词库+零基础英语语法+化学工艺流程+生物必背+物理6大仿真），支持双人微信PK口令与独立分科相册！\n👉 全屏装到桌面入口（iPad / 安卓平板通用）：${INSTALL_PAGE_URL}\n（微信点开请先点右上角「···」选「用Safari/默认浏览器打开」；安卓用Chrome/Edge点一下即装，iPad在Safari点右上角分享⎋→添加到主屏幕即可真全屏！）`;

  const copyTextSafe = async (text: string, okMessage: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setNotice(okMessage);
        return;
      }
    } catch {
      // fall through to prompt
    }
    window.prompt('长按全选复制：', text);
  };

  const handleCopyPartnerLink = async () => {
    await copyTextSafe(inviteText, '已复制搭子全屏安装链接与指引，直接粘贴发到微信即可！');
  };

  const handleSharePartner = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: '数脉冲211 · 全屏独立复习App安装器',
          text: inviteText,
          url: INSTALL_PAGE_URL,
        });
        setNotice('已唤起系统分享给学习搭子！');
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }
    await handleCopyPartnerLink();
  };

  const handleDownloadIpadProfile = async () => {
    if (deviceInfo.isNonSafariIOS) {
      setNotice(
        '检测到你当前不是在 iPad 自带「Safari 浏览器」里打开，系统无法弹出「允许」窗口。请先复制链接到蓝色指南针 Safari 打开，再点右上角「⎋ 分享 → 添加到主屏幕」即可 5 秒真全屏！',
      );
      return;
    }
    setDownloadingProfile(true);
    try {
      const hasController = await waitForServiceWorkerController(2500);
      const targetUrl = `${IPAD_PROFILE_HREF}?install=${Date.now()}`;
      setNotice(
        hasController
          ? '已通过专用 MIME 通道触发 .mobileconfig！若弹出提示点「允许」→ 去系统「设置 → 已下载描述文件 → 安装」；若只存到了 Safari 右上角「↓ 下载项」，点开下载的文件（或在「文件 App → 下载项」点开）同样能安装！更推荐直接点 Safari 右上角「⎋ 分享 → 添加到主屏幕」5 秒免进设置！'
          : '正在下载 .mobileconfig！如果未弹「允许」而保存到「下载项」，可在 Safari 右上角「↓」或「文件 App → 下载项」点开安装；或直接点 Safari 右上角「⎋ 分享 → 添加到主屏幕」（确认开启「作为 Web App 打开」）5 秒真全屏！',
      );
      window.location.assign(targetUrl);
    } finally {
      window.setTimeout(() => setDownloadingProfile(false), 1000);
    }
  };

  return (
    <div className="card-surface installer-card">
      <div className="install-head-row">
        <div>
          <h2 className="section-h2">
            <QrCode size={18} /> 全屏装到桌面（非网页标签 · 我与搭子双端真全屏）
          </h2>
          <p className="muted-xs">
            装到桌面后即以无地址栏的独立全屏 App 运行（断网 100% 离线可用），扫码或发链接即可让搭子同步装到安卓平板 / iPad 桌面。
          </p>
        </div>
        {isStandalone && (
          <span className="status-pill status-mastered">
            <CheckCircle2 size={14} /> 当前已是全屏桌面 App
          </span>
        )}
      </div>

      {(deviceInfo.isNonSafariIOS || deviceInfo.isWeChat) && !isStandalone && (
        <div className="toast-inline toast-error">
          <div>
            {deviceInfo.isNonSafariIOS
              ? '检测到当前不是 iPad 自带「Safari 浏览器」（可能在内置网页/微信/QQ/第三方浏览器），苹果系统会拦截桌面安装与描述文件弹窗！请复制链接贴到蓝色指南针「Safari」打开。'
              : '检测到当前在微信/QQ内置浏览器中：请点右上角「···」选择「在 Safari / 默认浏览器中打开」，再装到桌面！'}
          </div>
          <button
            type="button"
            className="btn-outline"
            style={{ marginTop: 8 }}
            onClick={() =>
              copyTextSafe(
                INSTALL_PAGE_URL,
                '已复制安装页网址！请切到桌面点蓝色指南针「Safari 浏览器」粘贴访问！',
              )
            }
          >
            <Copy size={13} /> 一键复制网址去 Safari 打开
          </button>
        </div>
      )}

      {notice && <div className="toast-inline">{notice}</div>}

      <div className={`installer-grid ${compact ? 'compact' : ''}`}>
        <div className="installer-actions-col">
          {/* iPad Fullscreen installation: Safari 2-tap primary + SW MIME-fixed .mobileconfig secondary */}
          <div className="installer-platform-row">
            <div className="installer-platform-label">
              <Tablet size={15} /> <strong>iPad / iPhone 真全屏上桌面（首选 Safari 5 秒免进设置）</strong>
            </div>
            <div className="muted-xs">
              <b>★ 方式 A（最稳 100% 必成）：</b>在蓝色指南针 <b>Safari 浏览器</b> 点右上角 <b>「⎋ 分享」→「添加到主屏幕」→ 确认开启「作为 Web App 打开」→「添加」</b>，桌面立刻出现无地址栏真全屏 App 图标！
            </div>
            <div className="action-row-wrap">
              <button
                type="button"
                className="btn-primary"
                disabled={downloadingProfile}
                onClick={handleDownloadIpadProfile}
              >
                <Download size={15} />{' '}
                {downloadingProfile ? '正在唤起描述文件通道…' : '备用方式 B：下载 iPad 描述文件 (.mobileconfig)'}
              </button>
              <a
                href="./install.html"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
              >
                <ExternalLink size={14} /> 查看图文安装引导页
              </a>
            </div>
            <div className="muted-xs">
              方式 B 已启用 Service Worker 专用 MIME（<code>application/x-apple-aspen-config</code>）；若仍保存到 Safari「↓ 下载项」，在「文件 App → 下载项」点开同样可进「设置 → 已下载描述文件」安装。
            </div>
          </div>

          {/* Android 1-tap WebAPK + Partner browser guidance */}
          <div className="installer-platform-row">
            <div className="installer-platform-label">
              <Smartphone size={15} /> <strong>安卓平板一键全屏安装（搭子通用）</strong>
            </div>
            <div className="action-row-wrap">
              {canInstallPwa ? (
                <button type="button" className="btn-primary" onClick={onPromptInstall}>
                  <Download size={15} /> 点一下立即装到安卓桌面（原生全屏 WebAPK）
                </button>
              ) : (
                <a
                  href="./install.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline"
                >
                  <ExternalLink size={15} /> 打开独立「全屏安装引导页」
                </a>
              )}
              <button type="button" className="btn-outline" onClick={handleCopyPartnerLink}>
                <Copy size={14} /> 复制发给搭子
              </button>
              <button type="button" className="btn-outline" onClick={handleSharePartner}>
                <Share2 size={14} /> 系统分享给搭子
              </button>
            </div>
            <div className="muted-xs">
              搭子用安卓平板 Chrome / Edge 打开上方安装页点一下即可 1 秒安装全屏独立 App；华为/小米自带浏览器点菜单「⋮ → 添加到主屏幕」并允许桌面快捷方式权限同样全屏启动。
            </div>
          </div>
        </div>

        {/* Offline scannable QR code for study partner */}
        <div className="installer-qr-col">
          <div className="installer-qr-frame">
            <img
              src="./install/install-qr.svg"
              alt="学习搭子扫码安装数脉冲211全屏版"
              width={142}
              height={142}
            />
          </div>
          <div className="installer-qr-caption">
            <strong>搭子扫码直接全屏安装</strong>
            <span className="muted-xs">支持离屏扫码 · 自动区分 iPad / 安卓</span>
          </div>
        </div>
      </div>
    </div>
  );
};
