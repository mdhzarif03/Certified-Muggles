"use client";
import { startTransition, useActionState } from "react";
import type { State } from "@/lib/actions";

export function ActionForm({ action, children, className }: {
  action: (s: State, f: FormData) => Promise<State>;
  children: React.ReactNode;
  className?: string;
}) {
  const [state, run, pending] = useActionState(action, {});
  return (
    <form
      action={run}
      className={className}
      // Submitting by hand stops React clearing the fields after a failed attempt.
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
        startTransition(() => run(form));
      }}
    >
      <fieldset disabled={pending} className="contents">{children}</fieldset>
      <p role="status" className={state.error ? "msg msg-error" : "msg msg-ok"}>{state.error ?? state.ok}</p>
    </form>
  );
}
