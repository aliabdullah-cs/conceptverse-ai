import { Suspense, lazy, useEffect, useRef, useState } from "react";
import type { VisualizationSpec } from "../../types";
import { LabSkeleton } from "./LabSkeleton";

const VisualizationRenderer = lazy(() =>
  import("./VisualizationRenderer").then((module) => ({
    default: module.VisualizationRenderer,
  })),
);

/**
 * Loads the visualization bundle once the lab is close to the viewport. This
 * keeps the Three.js runtime out of the lesson text/quiz critical path.
 */
export function LazyVisualization({ visualization }: { visualization: VisualizationSpec }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (shouldLoad) return;
    const node = containerRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "320px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={containerRef}>
      {shouldLoad ? (
        <Suspense fallback={<LabSkeleton />}>
          <VisualizationRenderer visualization={visualization} />
        </Suspense>
      ) : (
        <LabSkeleton />
      )}
    </div>
  );
}
