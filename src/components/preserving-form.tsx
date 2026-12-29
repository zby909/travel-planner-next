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

// 在 React 19 中通过 transition 提交表单，避免服务端校验失败后自动重置用户已填写的输入。
export function PreservingForm({ action, method, onSubmit, ...props }: PreservingFormProps) {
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
    />
  );
}
