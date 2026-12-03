// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import App from '../App';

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

describe('App 全频道渲染与切换冒烟测试', () => {
  it('正常挂载并在 8 大频道间无报错切换', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(<App />);
    });

    expect(container.textContent).toContain('五科微单元精学室');
    expect(container.textContent).toContain('待复习（未完成）');

    // Click through all 8 sidebar navigation buttons
    const navButtons = Array.from(container.querySelectorAll('.sidebar-nav .nav-btn')) as HTMLButtonElement[];
    expect(navButtons.length).toBe(8);

    const expectedHeadings = [
      '五科微单元精学室',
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

  it('精学室按科目动态展示真实教材册次（数化生隐藏必修三，物英显示必修三），选必三筛选与进入微单元正常', async () => {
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

    // 数学：5册，无必修三
    const mathBtn = getSubjectButtons().find((b) => b.textContent?.includes('数学'));
    expect(mathBtn).toBeDefined();
    await act(async () => {
      mathBtn!.click();
    });
    const mathBookLabels = getBookButtons().map((b) => b.textContent?.trim());
    expect(mathBookLabels).toEqual(['全部册次', '必修一', '必修二', '选必一', '选必二', '选必三']);

    // 物理：6册，含必修三
    const phyBtn = getSubjectButtons().find((b) => b.textContent?.includes('物理'));
    expect(phyBtn).toBeDefined();
    await act(async () => {
      phyBtn!.click();
    });
    const phyBookLabels = getBookButtons().map((b) => b.textContent?.trim());
    expect(phyBookLabels).toEqual(['全部册次', '必修一', '必修二', '必修三', '选必一', '选必二', '选必三']);

    // 在物理下选中「必修三」，再切到「化学」（无必修三）时自动重置为全部册次且卡片不为空
    const b3Btn = getBookButtons().find((b) => b.textContent?.trim() === '必修三');
    await act(async () => {
      b3Btn!.click();
    });
    const chemBtn = getSubjectButtons().find((b) => b.textContent?.includes('化学'));
    await act(async () => {
      chemBtn!.click();
    });
    const chemBookLabels = getBookButtons().map((b) => b.textContent?.trim());
    expect(chemBookLabels).not.toContain('必修三');
    expect(container.querySelectorAll('.unit-card').length).toBeGreaterThan(20);

    // 点击「选必三」筛选并打开第一个微单元
    const xb3Btn = getBookButtons().find((b) => b.textContent?.trim() === '选必三');
    expect(xb3Btn).toBeDefined();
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
});
