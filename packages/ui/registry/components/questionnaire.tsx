"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export interface QuestionOption {
  value: string;
  label: string;
  description?: string;
}

export interface Question {
  id: string;
  title: string;
  description?: string;
  /** "single" picks one option, "multiple" any number, "text" is a written answer. */
  type?: "single" | "multiple" | "text";
  options?: QuestionOption[];
  placeholder?: string;
  /** Lets people move on without answering. */
  optional?: boolean;
}

export type QuestionnaireAnswers = Record<string, string | string[] | undefined>;

export interface QuestionnaireProps {
  questions: Question[];
  defaultAnswers?: QuestionnaireAnswers;
  /** Called after every change, for example to save a draft. */
  onChange?: (answers: QuestionnaireAnswers) => void;
  onComplete: (answers: QuestionnaireAnswers) => void;
  submitLabel?: string;
  className?: string;
}

function isAnswered(answer: string | string[] | undefined) {
  return Array.isArray(answer) ? answer.length > 0 : Boolean(answer?.trim());
}

const BUTTON =
  "inline-flex h-9 items-center rounded-lg px-4 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50";

export function Questionnaire({
  questions,
  defaultAnswers = {},
  onChange,
  onComplete,
  submitLabel = "Finish",
  className,
}: QuestionnaireProps) {
  const [answers, setAnswers] = React.useState(defaultAnswers);
  const [index, setIndex] = React.useState(0);
  const [error, setError] = React.useState(false);
  const title = React.useRef<HTMLLegendElement>(null);
  const moved = React.useRef(false);
  const id = React.useId();
  const question = questions[index];

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the question changes
  React.useEffect(() => {
    if (moved.current) title.current?.focus();
  }, [index]);

  if (!question) return null;
  const { type = "single", options = [] } = question;
  const answer = answers[question.id];
  const last = index === questions.length - 1;

  const save = (value: string | string[]) => {
    const next = { ...answers, [question.id]: value };
    setAnswers(next);
    setError(false);
    onChange?.(next);
  };

  const go = (to: number) => {
    moved.current = true;
    setError(false);
    setIndex(to);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!question.optional && !isAnswered(answer)) return setError(true);
    if (last) onComplete(answers);
    else go(index + 1);
  };

  return (
    <form
      noValidate
      onSubmit={submit}
      className={cn("flex w-full max-w-lg flex-col gap-6", className)}
    >
      <div className="flex items-center gap-3">
        <div aria-hidden className="flex flex-1 gap-1">
          {questions.map((item, at) => (
            <span
              key={item.id}
              className={cn(
                "h-1 flex-1 rounded-full",
                at <= index ? "ui-fill bg-primary" : "ui-track bg-muted",
              )}
            />
          ))}
        </div>
        <p className="text-xs tabular-nums text-muted-foreground">
          <span className="sr-only">Question </span>
          {index + 1} of {questions.length}
        </p>
      </div>

      <fieldset
        key={question.id}
        aria-describedby={
          cn(question.description && `${id}about`, error && `${id}error`) || undefined
        }
      >
        <legend
          ref={title}
          tabIndex={-1}
          className="text-lg font-semibold leading-snug outline-hidden"
        >
          {question.title}
        </legend>
        {question.description ? (
          <p id={`${id}about`} className="mt-1 text-sm text-muted-foreground">
            {question.description}
          </p>
        ) : null}
        <div className="mt-4 flex flex-col gap-2">
          {type === "text" ? (
            <textarea
              rows={4}
              aria-label={question.title}
              value={typeof answer === "string" ? answer : ""}
              placeholder={question.placeholder}
              onChange={(event) => save(event.target.value)}
              className="ui-field w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50"
            />
          ) : (
            options.map((option) => {
              const list = Array.isArray(answer) ? answer : [];
              const checked =
                type === "multiple" ? list.includes(option.value) : answer === option.value;
              return (
                <label
                  key={option.value}
                  className="ui-control flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3 text-sm transition-colors hover:bg-muted/60 has-checked:border-foreground has-checked:bg-muted/60 has-focus-visible:ring-2 has-focus-visible:ring-ring/50"
                >
                  <input
                    type={type === "multiple" ? "checkbox" : "radio"}
                    name={`${id}${question.id}`}
                    value={option.value}
                    checked={checked}
                    onChange={() => {
                      if (type !== "multiple") save(option.value);
                      else if (checked) save(list.filter((value) => value !== option.value));
                      else save([...list, option.value]);
                    }}
                    className="mt-0.5 size-4 shrink-0 accent-primary outline-hidden"
                  />
                  <span>
                    <span className="block font-medium">{option.label}</span>
                    {option.description ? (
                      <span className="block text-muted-foreground">{option.description}</span>
                    ) : null}
                  </span>
                </label>
              );
            })
          )}
        </div>
        {error && (
          <p id={`${id}error`} role="alert" className="mt-3 text-sm text-destructive">
            {type === "text" ? "Write an answer to continue." : "Choose an answer to continue."}
          </p>
        )}
      </fieldset>

      <div className="flex items-center gap-2">
        {index > 0 && (
          <button
            type="button"
            onClick={() => go(index - 1)}
            className={cn(BUTTON, "ui-control border border-input hover:bg-muted")}
          >
            Back
          </button>
        )}
        <button
          type="submit"
          className={cn(
            BUTTON,
            "ui-solid ml-auto bg-primary text-primary-foreground hover:bg-primary/90",
          )}
        >
          {last ? submitLabel : question.optional && !isAnswered(answer) ? "Skip" : "Next"}
        </button>
      </div>
    </form>
  );
}
