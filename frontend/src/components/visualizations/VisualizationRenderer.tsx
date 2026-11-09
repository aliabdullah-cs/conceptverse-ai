import {
  Component,
  lazy,
  Suspense,
  type ComponentType,
  type LazyExoticComponent,
  type ReactNode,
} from "react";
import { TriangleAlert } from "lucide-react";
import type { VisualizationSpec } from "../../types";
import type { LabProps } from "./LabShell";
import { LabSkeleton } from "./LabSkeleton";

const LAB_LOADERS = {
  "array-search": () =>
    import("./ArraySearchLab").then((module) => ({ default: module.ArraySearchLab })),
  sorting: () => import("./SortingLab").then((module) => ({ default: module.SortingLab })),
  "binary-tree": () =>
    import("./BinaryTreeLab").then((module) => ({ default: module.BinaryTreeLab })),
  "graph-traversal": () =>
    import("./GraphTraversalLab").then((module) => ({ default: module.GraphTraversalLab })),
  "linked-list": () =>
    import("./LinkedListLab").then((module) => ({ default: module.LinkedListLab })),
  "stack-queue": () =>
    import("./StackQueueLab").then((module) => ({ default: module.StackQueueLab })),
  "function-graph": () =>
    import("./FunctionGraphLab").then((module) => ({ default: module.FunctionGraphLab })),
  "unit-circle": () =>
    import("./UnitCircleLab").then((module) => ({ default: module.UnitCircleLab })),
  projectile: () => import("./ProjectileLab").then((module) => ({ default: module.ProjectileLab })),
  pendulum: () => import("./PendulumLab").then((module) => ({ default: module.PendulumLab })),
  wave: () => import("./WaveLab").then((module) => ({ default: module.WaveLab })),
} satisfies Record<string, () => Promise<{ default: ComponentType<LabProps> }>>;

const LABS = Object.fromEntries(
  Object.entries(LAB_LOADERS).map(([key, loader]) => [key, lazy(loader)]),
) as Record<string, LazyExoticComponent<ComponentType<LabProps>>>;

function LabFallback({ caption }: { caption?: string }) {
  return (
    <div className="card flex flex-col items-start gap-3 p-5">
      <div className="flex items-center gap-2 text-sm font-semibold text-amber-300">
        <TriangleAlert className="h-4 w-4" aria-hidden="true" />
        Lab unavailable
      </div>
      <p className="text-sm leading-6 text-mist-400">
        This lesson uses a visualization that is not available in this build. The explanation and
        quiz above still work — continue with those, or generate the lesson again.
      </p>
      {caption ? <p className="text-xs text-mist-500">{caption}</p> : null}
    </div>
  );
}

class LabErrorBoundary extends Component<
  { children: ReactNode; caption?: string },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("Visualization failed to render", error);
  }

  render() {
    if (this.state.hasError) {
      return <LabFallback caption={this.props.caption} />;
    }
    return this.props.children;
  }
}

export function VisualizationRenderer({ visualization }: { visualization: VisualizationSpec }) {
  const Lab = LABS[visualization.key];
  if (!Lab) {
    return <LabFallback caption={visualization.caption} />;
  }

  return (
    <LabErrorBoundary caption={visualization.caption}>
      <Suspense fallback={<LabSkeleton />}>
        <Lab params={visualization.params ?? {}} accent={visualization.accent} />
      </Suspense>
    </LabErrorBoundary>
  );
}
