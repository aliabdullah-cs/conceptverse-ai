import { Component, type ComponentType, type ReactNode } from "react";
import { TriangleAlert } from "lucide-react";
import type { VisualizationSpec } from "../../types";
import { ArraySearchLab } from "./ArraySearchLab";
import { BinaryTreeLab } from "./BinaryTreeLab";
import { FunctionGraphLab } from "./FunctionGraphLab";
import { GraphTraversalLab } from "./GraphTraversalLab";
import { LinkedListLab } from "./LinkedListLab";
import { PendulumLab } from "./PendulumLab";
import { ProjectileLab } from "./ProjectileLab";
import { SortingLab } from "./SortingLab";
import { StackQueueLab } from "./StackQueueLab";
import { UnitCircleLab } from "./UnitCircleLab";
import { WaveLab } from "./WaveLab";
import type { LabProps } from "./LabShell";

const REGISTRY: Record<string, ComponentType<LabProps>> = {
  "array-search": ArraySearchLab,
  sorting: SortingLab,
  "binary-tree": BinaryTreeLab,
  "graph-traversal": GraphTraversalLab,
  "linked-list": LinkedListLab,
  "stack-queue": StackQueueLab,
  "function-graph": FunctionGraphLab,
  "unit-circle": UnitCircleLab,
  projectile: ProjectileLab,
  pendulum: PendulumLab,
  wave: WaveLab,
};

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

export function VisualizationRenderer({
  visualization,
}: {
  visualization: VisualizationSpec;
}) {
  const Lab = REGISTRY[visualization.key];
  if (!Lab) {
    return <LabFallback caption={visualization.caption} />;
  }

  return (
    <LabErrorBoundary caption={visualization.caption}>
      <Lab params={visualization.params ?? {}} accent={visualization.accent} />
    </LabErrorBoundary>
  );
}
