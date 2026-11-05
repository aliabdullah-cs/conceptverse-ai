import { Fragment } from "react";
import { cn } from "../../lib/utils";

/**
 * Minimal safe renderer for the small Markdown subset the API produces:
 * bold text and newlines. Never uses dangerouslySetInnerHTML.
 */
export function RichText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const parts = text.split("**");
  return (
    <span className={cn("whitespace-pre-line", className)}>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <strong key={index} className="font-semibold text-white">
            {part}
          </strong>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </span>
  );
}
