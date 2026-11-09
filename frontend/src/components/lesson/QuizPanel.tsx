import { CheckCircle2, Loader2, RotateCcw, Trophy, XCircle } from "lucide-react";
import { useState } from "react";
import { useToast } from "../../contexts/ToastContext";
import { api, getErrorMessage } from "../../lib/api";
import { cn } from "../../lib/utils";
import type { QuizMeta, QuizSubmission } from "../../types";
import { Badge } from "../ui/Badge";
import { ProgressRing } from "../ui/ProgressRing";
import { RichText } from "../ui/RichText";

export function QuizPanel({
  lessonId,
  quiz,
  onGraded,
}: {
  lessonId: number;
  quiz: QuizMeta;
  onGraded?: (percent: number) => void;
}) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submission, setSubmission] = useState<QuizSubmission | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { notify } = useToast();

  const questions = quiz.questions;
  const answered = questions.filter((question) => answers[question.id] !== undefined).length;
  const allAnswered = answered === questions.length && questions.length > 0;

  const resultFor = (questionId: number) =>
    submission?.results.find((result) => result.question_id === questionId);

  const submit = async () => {
    if (!allAnswered || submitting) return;
    setSubmitting(true);
    try {
      const response = await api.post<QuizSubmission>(`/lessons/${lessonId}/quiz/submit/`, {
        answers: questions.map((question) => answers[question.id]),
      });
      setSubmission(response.data);
      onGraded?.(response.data.percent);
      notify(
        `Quiz submitted — ${response.data.score} of ${response.data.total} correct.`,
        response.data.percent >= 60 ? "success" : "warning",
      );
    } catch (error) {
      notify(getErrorMessage(error), "error");
    } finally {
      setSubmitting(false);
    }
  };

  const retake = () => {
    setAnswers({});
    setSubmission(null);
  };

  const verdict = submission
    ? submission.percent >= 80
      ? "Excellent — you have this concept down."
      : submission.percent >= 60
        ? "Solid pass. Review the explanations you missed."
        : "Keep going — the explanations below show the reasoning."
    : "";

  return (
    <section className="card overflow-hidden" aria-labelledby="quiz-heading">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
        <div>
          <p className="eyebrow">Practice</p>
          <h2 id="quiz-heading" className="mt-1 font-display text-xl font-semibold text-white">
            Check your understanding
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {quiz.best_score !== null ? (
            <Badge variant="emerald">Best {quiz.best_score}%</Badge>
          ) : null}
          <Badge variant="neutral">
            {quiz.attempt_count} {quiz.attempt_count === 1 ? "attempt" : "attempts"}
          </Badge>
        </div>
      </header>

      <div className="space-y-5 p-5">
        {submission ? (
          <div className="flex flex-col items-center gap-5 rounded-xl border border-violet-400/20 bg-violet-500/[0.06] p-5 text-center sm:flex-row sm:text-left">
            <ProgressRing value={submission.percent} size={96} label={`${submission.percent}%`} />
            <div className="flex-1">
              <p className="flex items-center justify-center gap-2 font-display text-lg font-semibold text-white sm:justify-start">
                <Trophy className="h-4 w-4 text-amber-300" aria-hidden="true" />
                {submission.score} / {submission.total} correct
              </p>
              <p className="mt-1 text-sm text-mist-400">{verdict}</p>
              <button
                type="button"
                onClick={retake}
                className="btn-secondary mt-4 !px-3 !py-1.5 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Retake quiz
              </button>
            </div>
          </div>
        ) : null}

        {questions.map((question, index) => {
          const result = resultFor(question.id);
          return (
            <fieldset
              key={question.id}
              className={cn(
                "panel p-4",
                result ? (result.is_correct ? "border-emerald-400/25" : "border-rose-400/25") : "",
              )}
            >
              <legend className="sr-only">Question {index + 1}</legend>
              <div className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/[0.04] font-mono text-[11px] text-mist-300">
                  {index + 1}
                </span>
                <p className="text-sm font-medium leading-6 text-mist-100">{question.prompt}</p>
              </div>

              <div className="mt-3 grid gap-2 sm:pl-9">
                {question.options.map((option, optionIndex) => {
                  const selected = answers[question.id] === optionIndex;
                  const isCorrectOption = result?.correct_index === optionIndex;
                  const isWrongChoice =
                    Boolean(result) && result?.chosen_index === optionIndex && !result?.is_correct;

                  return (
                    <label
                      key={`${question.id}-${optionIndex}`}
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 text-sm leading-5 transition",
                        result
                          ? isCorrectOption
                            ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-100"
                            : isWrongChoice
                              ? "border-rose-400/40 bg-rose-500/10 text-rose-100"
                              : "border-white/[0.06] bg-white/[0.02] text-mist-400"
                          : selected
                            ? "border-violet-400/50 bg-violet-500/10 text-white"
                            : "border-white/[0.06] bg-white/[0.02] text-mist-300 hover:border-white/15 hover:bg-white/[0.04]",
                      )}
                    >
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        value={optionIndex}
                        checked={selected}
                        disabled={Boolean(submission)}
                        onChange={() =>
                          setAnswers((current) => ({ ...current, [question.id]: optionIndex }))
                        }
                        className="mt-0.5 h-4 w-4 shrink-0 accent-violet-500"
                      />
                      <span className="flex-1">{option}</span>
                      {result && isCorrectOption ? (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-emerald-400"
                          aria-hidden="true"
                        />
                      ) : null}
                      {isWrongChoice ? (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                      ) : null}
                    </label>
                  );
                })}
              </div>

              {result ? (
                <p className="mt-3 rounded-lg border border-white/[0.06] bg-ink-950/50 px-3 py-2 text-xs leading-5 text-mist-400 sm:ml-9">
                  <span className="font-semibold text-mist-200">Why: </span>
                  <RichText text={result.explanation} />
                </p>
              ) : null}
            </fieldset>
          );
        })}

        {!submission ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
            <p className="text-xs text-mist-500">
              Answered {answered} of {questions.length}
            </p>
            <button
              type="button"
              onClick={submit}
              disabled={!allAnswered || submitting}
              className="btn-primary !px-4 !py-2 text-xs"
            >
              {submitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {submitting ? "Scoring…" : "Submit answers"}
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
