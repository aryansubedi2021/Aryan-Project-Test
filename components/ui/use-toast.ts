"use client";

import * as React from "react";

type ToastProps = {
  title?: string;
  description?: string;
  variant?: "default" | "destructive";
};

type ToastState = ToastProps & { id: string; open: boolean };

const listeners = new Set<(toasts: ToastState[]) => void>();
let memoryState: ToastState[] = [];

function dispatch(toasts: ToastState[]) {
  memoryState = toasts;
  listeners.forEach((l) => l(toasts));
}

let count = 0;

export function toast(props: ToastProps) {
  const id = String(++count);
  const item: ToastState = { ...props, id, open: true };
  dispatch([...memoryState, item]);
  setTimeout(() => {
    dispatch(memoryState.filter((t) => t.id !== id));
  }, 4000);
}

export function useToast() {
  const [toasts, setToasts] = React.useState<ToastState[]>(memoryState);

  React.useEffect(() => {
    listeners.add(setToasts);
    return () => {
      listeners.delete(setToasts);
    };
  }, []);

  return { toasts, toast };
}
