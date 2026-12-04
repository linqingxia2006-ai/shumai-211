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

export const DesktopInstallerCard: React.FC<DesktopInstallerCardProps> = ({
  canInstallPwa,
  isStandalone,
  onPromptInstall,
  compact = false,
}) => {
  const [notice, setNotice] = useState<string | null>(null);

  const deviceInfo = useMemo(() => {
    if (typeof navigator === 'undefined') {
      return { isIOS: false, isAndroid: false, isWeChat: false };
    }
    const ua = navigator.userAgent || '';
    const isIPad =
      /iPad/i.test(ua) ||
      (/Macintosh/i.test(ua) && typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1);
    return {
      isIOS: isIPad || /iPhone|iPod/i.test(ua),
      isAndroid: /Android/i.test(ua),
      isWeChat: /MicroMessenger|QQ\/|DingTalk|Weibo/i.test(ua),
    };
  }, []);

  const inviteText = `【数脉冲211 · 五科全屏离线复习App】\n覆盖必修一~选必三（135微单元+630+全国名校题+3500+词库+零基础英语语法+化学工艺流程+生物必背+物理6大仿真），支持双人微信PK口令与独立分科相册！\n👉 点一下全屏装到桌面（iPad / 安卓平板通用）：${INSTALL_PAGE_URL}\n（微信点开请先点右上角「···」选「用Safari/默认浏览器打开」再一键安装！）`;

  const handleCopyPartnerLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(inviteText);
        setNotice('已复制搭子全屏安装链接与指引，直接粘贴发到微信即可！');
        return;
      }
    } catch {
      // fall through to prompt
    }
    window.prompt('长按复制发给搭子：', inviteText);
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

  return (
    <div className="card-surface installer-card">
      <div className="install-head-row">
        <div>
          <h2 className="section-h2">
            <QrCode size={18} /> 一键全屏装到桌面（非网页标签 · 我与搭子双端真全屏）
          </h2>
          <p className="muted-xs">
            安装后直接以全屏独立 App 运行（自动隐藏浏览器地址栏与底部栏、断网 100% 离线可用），扫码或发链接即可让搭子同步装到安卓平板 / iPad 桌面。
          </p>
        </div>
        {isStandalone && (
          <span className="status-pill status-mastered">
            <CheckCircle2 size={14} /> 当前已是全屏桌面 App
          </span>
        )}
      </div>

      {deviceInfo.isWeChat && (
        <div className="toast-inline toast-error">
          检测到当前在微信/QQ内置浏览器中：请点右上角「···」选择「在 Safari / 默认浏览器中打开」，再点击下方一键安装按钮！
        </div>
      )}

      {notice && <div className="toast-inline">{notice}</div>}

      <div className={`installer-grid ${compact ? 'compact' : ''}`}>
        <div className="installer-actions-col">
          {/* iPad 1-tap .mobileconfig WebClip */}
          <div className="installer-platform-row">
            <div className="installer-platform-label">
              <Tablet size={15} /> <strong>iPad / iPhone 专属一键全屏安装器</strong>
            </div>
            <div className="action-row-wrap">
              <a
                href={IPAD_PROFILE_HREF}
                className="btn-primary"
                onClick={() =>
                  setNotice(
                    '已触发 iPad 全屏桌面安装器下载！弹窗点「允许」→ 打开系统「设置 → 已下载描述文件 → 安装」，桌面立即生成无地址栏全屏 App 图标！',
                  )
                }
              >
                <Download size={15} /> 点一下下载 iPad 全屏安装器 (.mobileconfig)
              </a>
            </div>
            <div className="muted-xs">
              安装原理：苹果官方 WebClip（<code>FullScreen: true</code> + 180px 高清图标），不经 App Store 也能真全屏且可随时长按卸载；若不想进「设置」，也可以在 Safari 点「分享 → 添加到主屏幕」。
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
