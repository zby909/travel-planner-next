"use client";

import { startTransition, useSyncExternalStore, type FormHTMLAttributes } from "react";

// 水合状态只在客户端接管时变化，无需监听外部事件。
const subscribeHydration = () => () => {};

// 敏感表单在客户端接管提交事件后才允许提交。
export function useHydrated() {
  return useSyncExternalStore(subscribeHydration, () => true, () => false);
}

type PreservingFormProps = Omit<FormHTMLAttributes<HTMLFormElement>, "action"> & {
  action: (payload: FormData) => void;
};

// 在 React 19 中通过 transition 提交表单，水合完成前禁用控件，避免初始化覆盖输入或跳过提交拦截。
export function PreservingForm({ action, children, method, onSubmit, ...props }: PreservingFormProps) {
  const hydrated = useHydrated();
  return (
    <form
      {...props}
      method={method ?? "post"}
      onSubmit={event => {
        onSubmit?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        const submitter = (event.nativeEvent as SubmitEvent).submitter;
        const formData = submitter instanceof HTMLButtonElement || submitter instanceof HTMLInputElement
          ? new FormData(event.currentTarget, submitter)
          : new FormData(event.currentTarget);
        startTransition(() => action(formData));
      }}
    >
      <fieldset className="preserving-fields" disabled={!hydrated}>
        {children}
      </fieldset>
    </form>
  );
}
