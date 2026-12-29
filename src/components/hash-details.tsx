"use client";

import { useEffect, useRef, type ReactNode } from "react";

// 直达或切换锚点时展开目标区域，其他折叠状态由用户控制。
export function HashDetails({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    // 仅展开当前地址明确指向的折叠区。
    function openTarget() {
      if (ref.current && window.location.hash === `#${id}`) ref.current.open = true;
    }
    openTarget();
    window.addEventListener("hashchange", openTarget);
    return () => window.removeEventListener("hashchange", openTarget);
  }, [id]);
  return <details ref={ref} id={id} className={className}>{children}</details>;
}
