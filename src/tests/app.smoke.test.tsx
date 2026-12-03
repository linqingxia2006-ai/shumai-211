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
});
