import { useEffect, useRef, type FC, type ReactNode } from "react";
import { CheckCircle2, Lightbulb, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RichText } from "@/components/common/RichText";
import { cn } from "@/lib/utils";

export type FeedbackTone = "neutral" | "wrong" | "correct" | "partial";

interface FeedbackBarProps {
  tone: FeedbackTone;
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionDisabled?: boolean;
  extra?: ReactNode;
  /** Wrong-answer banners without an action close themselves and call this. */
  onDismiss?: () => void;
}

export const WRONG_BANNER_MS = 2500;

const TONE_STYLE: Record<FeedbackTone, string> = {
  neutral: "bg-card",
  wrong: "bg-danger-soft",
  correct: "bg-success-soft",
  partial: "bg-gold-soft",
};

const TONE_TEXT: Record<FeedbackTone, string> = {
  neutral: "text-foreground",
  wrong: "text-danger",
  correct: "text-success",
  partial: "text-gold",
};

const TONE_BUTTON: Record<FeedbackTone, string> = {
  neutral: "bg-primary text-primary-foreground hover:bg-primary/90",
  wrong: "bg-danger text-destructive-foreground hover:bg-danger/90",
  correct: "bg-success text-success-foreground hover:bg-success/90",
  partial: "bg-gold text-[#1c1405] hover:bg-gold/90",
};

export const FeedbackBar: FC<FeedbackBarProps> = ({ tone, title, message, actionLabel, onAction, actionDisabled, extra, onDismiss }) => {
  const Icon = tone === "correct" ? CheckCircle2 : tone === "wrong" ? XCircle : tone === "partial" ? Lightbulb : null;
  // Kept in a ref so that a new `onDismiss` identity does not restart the timer.
  const dismissRef = useRef(onDismiss);
  useEffect(() => {
    dismissRef.current = onDismiss;
  });
  const selfClosing = tone === "wrong" && !actionLabel && Boolean(onDismiss);
  useEffect(() => {
    if (!selfClosing) return;
    const id = window.setTimeout(() => dismissRef.current?.(), WRONG_BANNER_MS);
    return () => window.clearTimeout(id);
  }, [selfClosing, message, title]);
  return (
    <div
      className={cn("border-t px-4 pt-3 transition-colors duration-200 pb-safe", TONE_STYLE[tone])}
      role={tone === "neutral" ? undefined : "status"}
      aria-live="polite"
    >
      <div className="mx-auto flex w-full max-w-[30rem] flex-col gap-3">
        {(title || message) && (
          <div className={cn("flex gap-2.5", tone !== "neutral" && "animate-in fade-in slide-in-from-bottom-1 duration-200")}>
            {Icon && <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", TONE_TEXT[tone])} aria-hidden />}
            <div className="min-w-0 text-[15px] leading-snug">
              {title && <p className={cn("font-display text-base font-bold", TONE_TEXT[tone])}>{title}</p>}
              {message && <RichText text={message} className="text-foreground/90" />}
            </div>
          </div>
        )}
        {extra}
        {actionLabel && onAction && (
          <Button
            size="lg"
            className={cn("h-12 w-full rounded-xl text-base font-bold shadow-none", TONE_BUTTON[tone])}
            onClick={onAction}
            disabled={actionDisabled}
            autoFocus
          >
            {actionLabel}
          </Button>
        )}
      </div>
    </div>
  );
};
