// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import App from '../App';
import { MathText } from '../components/MathText';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// Stub browser APIs unavailable in jsdom
class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

Object.defineProperty(window, 'ResizeObserver', {
  writable: true,
  value: MockResizeObserver,
});

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(() => ({
    matches: false,
    media: '',
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as unknown as typeof HTMLCanvasElement.prototype.getContext;

describe('App 全频道渲染、专项急救站、名校题库与缺陷回归测试', () => {
  it('正常挂载并在 10 大频道间无报错切换', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(<App />);
    });

    expect(container.textContent).toContain('五科微单元精学室');
    expect(container.textContent).toContain('待复习（未完成）');

    const navButtons = Array.from(container.querySelectorAll('.sidebar-nav .nav-btn')) as HTMLButtonElement[];
    expect(navButtons.length).toBe(10);

    const expectedHeadings = [
      '五科微单元精学室',
      '全国省级示范重点高中 · 湖北同源名校刷题营',
      '英语 / 化生 / 数理 · 专项提分急救站',
      '物理 6 大 60fps 动态仿真实验室',
      '数学必修一深度 60 考点诊断热力图',
      '五科统一艾宾浩斯智能错题本',
      '考卷拍照上传与拉分项自动分析',
      '双人共享（iPad ↔ 安卓平板互通 PK）',
      '双人独立分科学习相册',
      '系统设置、桌面全屏安装与完整迁移',
    ];

    for (let i = 0; i < navButtons.length; i++) {
      await act(async () => {
        navButtons[i].click();
      });
      expect(container.textContent).toContain(expectedHeadings[i]);
    }

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it('精学室按科目动态展示真实教材册次（数化生隐藏必修三，物英显示必修三），选必三筛选正常', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(<App />);
    });

    const getBookButtons = () =>
      Array.from(
        container.querySelectorAll('[aria-label="教材册次筛选"] .seg-btn'),
      ) as HTMLButtonElement[];
    const getSubjectButtons = () =>
      Array.from(container.querySelectorAll('.pill-row .pill-tab')) as HTMLButtonElement[];

    const mathBtn = getSubjectButtons().find((b) => b.textContent?.includes('数学'));
    await act(async () => {
      mathBtn!.click();
    });
    expect(getBookButtons().map((b) => b.textContent?.trim())).toEqual([
      '全部册次', '必修一', '必修二', '选必一', '选必二', '选必三',
    ]);

    const phyBtn = getSubjectButtons().find((b) => b.textContent?.includes('物理'));
    await act(async () => {
      phyBtn!.click();
    });
    expect(getBookButtons().map((b) => b.textContent?.trim())).toEqual([
      '全部册次', '必修一', '必修二', '必修三', '选必一', '选必二', '选必三',
    ]);

    const b3Btn = getBookButtons().find((b) => b.textContent?.trim() === '必修三');
    await act(async () => {
      b3Btn!.click();
    });
    const chemBtn = getSubjectButtons().find((b) => b.textContent?.includes('化学'));
    await act(async () => {
      chemBtn!.click();
    });
    expect(getBookButtons().map((b) => b.textContent?.trim())).not.toContain('必修三');
    expect(container.querySelectorAll('.unit-card').length).toBeGreaterThan(20);

    const xb3Btn = getBookButtons().find((b) => b.textContent?.trim() === '选必三');
    await act(async () => {
      xb3Btn!.click();
    });
    const xb3Cards = container.querySelectorAll('.unit-card');
    expect(xb3Cards.length).toBe(4);
    await act(async () => {
      (xb3Cards[0] as HTMLElement).click();
    });
    expect(container.textContent).toContain('选择性必修第三册');

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it('审计回归：MathText 粗体包裹 KaTeX 公式正确渲染无裸 $，专项急救站 5 大模块与名校限时微测交互正常', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    // Regression test for Audit Fix #1: **bold** wrapping $math$
    await act(async () => {
      root.render(<MathText text="酚酯水解共耗 **$2\,\text{mol}\,\text{NaOH}$**！" />);
    });
    expect(container.querySelector('strong .katex')).not.toBeNull();
    expect(container.textContent).not.toContain('$');

    // Render full App and exercise Boost & Elite views
    await act(async () => {
      root.render(<App />);
    });

    const navButtons = Array.from(container.querySelectorAll('.sidebar-nav .nav-btn')) as HTMLButtonElement[];
    // Open Boost tab (index 2) and click through all 5 sub-tabs
    await act(async () => {
      navButtons[2].click();
    });
    const boostTabs = Array.from(container.querySelectorAll('.pill-row .pill-tab')) as HTMLButtonElement[];
    expect(boostTabs.length).toBe(5);
    for (const tab of boostTabs) {
      await act(async () => {
        tab.click();
      });
    }
    expect(container.textContent).toContain('生物 100 必背黑体字/长句');

    // Open Elite Drill tab (index 1) and activate 15-min timed sprint
    await act(async () => {
      navButtons[1].click();
    });
    const timedBtn = Array.from(container.querySelectorAll('.seg-btn')).find((b) =>
      b.textContent?.includes('15 分钟名校限时微测'),
    ) as HTMLButtonElement;
    expect(timedBtn).toBeDefined();
    await act(async () => {
      timedBtn.click();
    });
    expect(container.querySelectorAll('.question-card').length).toBe(5);

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });
});
