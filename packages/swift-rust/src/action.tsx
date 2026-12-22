import type * as React from "react";

export type ServerAction<TArgs extends unknown[] = unknown[], TReturn = unknown> = {
  (...args: TArgs): Promise<TReturn>;
  $$actionId: string;
};

interface BrowserEnv {
  window?: { location: { href: string } };
  FormData?: {
    new (form?: unknown): unknown;
  };
}

const env = globalThis as unknown as BrowserEnv;

interface FormFields {
  append(name: string, value: string): void;
  forEach(visit: (value: unknown, name: string) => void): void;
}

const ACTION_URL = "/_swift-rust/action";

/**
 * Gives a server function its id, so React renders `<form action={fn}>` as a
 * form that posts to it. Arguments added with `bind` travel in the form.
 */
export function tagServerAction<T>(fn: T, actionId: string, bound: unknown[] = []): T {
  if (typeof fn !== "function") return fn;
  const define = (name: string, value: unknown) =>
    Object.defineProperty(fn, name, { value, configurable: true, writable: true });
  define("$$actionId", actionId);
  define("$$FORM_ACTION", () => {
    const data = env.FormData ? (new env.FormData() as FormFields) : null;
    data?.append("__sr_action_id", actionId);
    if (bound.length) data?.append("__sr_action_args", JSON.stringify(bound));
    return { action: ACTION_URL, method: "POST", encType: "multipart/form-data", data };
  });
  define("bind", (self: unknown, ...args: unknown[]) =>
    tagServerAction(Function.prototype.bind.call(fn, self, ...args), actionId, [...bound, ...args]),
  );
  return fn;
}

export function createServerAction<T extends (...args: unknown[]) => unknown>(
  actionId: string,
  serverFn?: T,
): T & { $$actionId: string } {
  const action = (async (...args: unknown[]) => {
    const isBrowser = typeof env.window !== "undefined";
    if (!isBrowser && typeof serverFn === "function") {
      return (serverFn as (...a: unknown[]) => unknown)(...args);
    }
    const FormDataCtor = env.FormData;
    const last = args[args.length - 1];
    const isFormData =
      typeof FormDataCtor === "function" &&
      last instanceof (FormDataCtor as unknown as { new (): object });
    const headers: Record<string, string> = { "x-action-id": actionId };
    let body: string | unknown;
    if (isFormData) {
      // useActionState and bind() put arguments in front of the form.
      if (args.length > 1 && FormDataCtor) {
        const form = new FormDataCtor() as FormFields;
        (last as FormFields).forEach((value, name) => {
          form.append(name, value as string);
        });
        form.append("__sr_action_args", JSON.stringify(args.slice(0, -1)));
        body = form;
      } else body = last;
    } else {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(args);
    }
    const res = await fetch(ACTION_URL, {
      method: "POST",
      headers,
      body: body as string | FormData,
    });
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const data = (await res.json()) as { error?: string; redirect?: string; data?: unknown };
      if (!res.ok || data?.error) {
        throw new Error(
          data?.error || `Server action ${actionId} failed with status ${res.status}`,
        );
      }
      if (data?.redirect && env.window) {
        env.window.location.href = data.redirect;
      }
      return data?.data !== undefined ? data.data : data;
    }
    if (!res.ok) {
      throw new Error(`Server action ${actionId} failed with status ${res.status}`);
    }
    return await res.text();
  }) as unknown as T & { $$actionId: string };

  return tagServerAction(action, actionId);
}

export interface FormProps extends Omit<React.FormHTMLAttributes<HTMLFormElement>, "action"> {
  action?: string | ServerAction | ((formData: unknown) => void | Promise<void>);
}

export function Form({ action, children, onSubmit, ...props }: FormProps): React.JSX.Element {
  const isServerAction = typeof action === "function" && "$$actionId" in action;
  const actionId = isServerAction ? (action as ServerAction).$$actionId : undefined;

  const handleSubmit: NonNullable<React.FormHTMLAttributes<HTMLFormElement>["onSubmit"]> = (e) => {
    if (typeof onSubmit === "function") {
      onSubmit(e);
      if (e.defaultPrevented) return;
    }
    if (typeof action === "function") {
      e.preventDefault();
      const FormDataCtor = env.FormData;
      const fd = FormDataCtor ? new FormDataCtor(e.currentTarget) : undefined;
      void Promise.resolve(action(fd)).catch((err) => {
        console.error("Form action error:", err);
      });
    }
  };

  return (
    <form
      {...props}
      action={isServerAction ? ACTION_URL : typeof action === "string" ? action : undefined}
      method={isServerAction ? "POST" : props.method || "POST"}
      onSubmit={handleSubmit}
    >
      {actionId ? <input type="hidden" name="__sr_action_id" value={actionId} /> : null}
      {children}
    </form>
  );
}
