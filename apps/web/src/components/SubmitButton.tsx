"use client";

import { useFormStatus } from "react-dom";

interface Props {
  children: React.ReactNode;
  className?: string;
  loadingText?: string;
  /** Pass through to the underlying <button> so it works as a form action trigger. */
  formAction?: (formData: FormData) => void | Promise<void>;
}

/**
 * A submit button that automatically disables itself and shows a spinner
 * stripe while its parent form's server action is in-flight.
 * Uses React's built-in useFormStatus — no extra state needed.
 */
export default function SubmitButton({ children, className = "", loadingText, formAction }: Props) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      formAction={formAction as never}
      disabled={pending}
      aria-disabled={pending}
      className={`relative overflow-hidden transition disabled:cursor-wait disabled:opacity-70 ${className}`}
    >
      {/* Shimmer bar that runs across the button while pending */}
      {pending && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[0.4cqh] animate-[shimmer_1.2s_ease-in-out_infinite] rounded-full bg-gradient-to-r from-transparent via-white/60 to-transparent"
        />
      )}
      {pending && loadingText ? loadingText : children}
    </button>
  );
}
