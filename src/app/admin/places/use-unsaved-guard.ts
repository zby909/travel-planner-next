"use client";

import { useEffect } from "react";

const dirtySources = new Set<symbol>();

// 刷新或关闭标签页时由浏览器显示离开提示。
function beforeUnload(event: BeforeUnloadEvent) {
  event.preventDefault();
}

// 在 Next.js 接管站内链接前确认离开，页内跳转和新窗口不影响当前编辑。
function beforeNavigate(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
  if (!(anchor instanceof HTMLAnchorElement) || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
  if (anchor.origin !== location.origin || (anchor.pathname === location.pathname && anchor.search === location.search)) return;
  if (!window.confirm("手记或相册还有未保存的修改，确定离开吗？")) {
    event.preventDefault();
    event.stopPropagation();
  }
}

// 手记和相册共享一组监听器，最后一处修改保存或卸载后解除保护。
export function useUnsavedGuard(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const source = Symbol();
    dirtySources.add(source);
    if (dirtySources.size === 1) {
      window.addEventListener("beforeunload", beforeUnload);
      document.addEventListener("click", beforeNavigate, true);
    }
    return () => {
      dirtySources.delete(source);
      if (!dirtySources.size) {
        window.removeEventListener("beforeunload", beforeUnload);
        document.removeEventListener("click", beforeNavigate, true);
      }
    };
  }, [dirty]);
}
