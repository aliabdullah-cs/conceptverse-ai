import { useMemo, useState } from "react";
import { LabShell, ParamSelect, ParamSlider, StatLine, type LabProps } from "./LabShell";
import { toEnum, toFloat } from "./labUtils";

type Kind = "quadratic" | "sine" | "cubic" | "exponential";

const WIDTH = 620;
const HEIGHT = 430;
const PAD = 46;
const MIN = -10;
const MAX = 10;

function evaluate(kind: Kind, a: number, b: number, c: number, x: number): number {
  if (kind === "quadratic") return a * x * x + b * x + c;
  if (kind === "sine") return a * Math.sin(b * x) + c;
  if (kind === "cubic") return (a * x ** 3) / 25 + b * x + c;
  return a * Math.exp(0.22 * b * x) + c;
}

function fmt(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  if (Number.isInteger(rounded)) return String(rounded);
  return rounded.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}

function formula(kind: Kind, a: number, b: number, c: number): string {
  const tail = `${c >= 0 ? "+" : "−"} ${fmt(Math.abs(c))}`;
  if (kind === "quadratic") {
    return `y = ${fmt(a)}x² ${b >= 0 ? "+" : "−"} ${fmt(Math.abs(b))}x ${tail}`;
  }
  if (kind === "sine") {
    return `y = ${fmt(a)} · sin(${fmt(b)}x) ${tail}`;
  }
  if (kind === "cubic") {
    return `y = ${fmt(a)}x³ / 25 ${b >= 0 ? "+" : "−"} ${fmt(Math.abs(b))}x ${tail}`;
  }
  return `y = ${fmt(a)} · e^(${fmt(0.22 * b)}x) ${tail}`;
}

export function FunctionGraphLab({ params, accent = "#22d3ee" }: LabProps) {
  const [kind, setKind] = useState<Kind>(
    toEnum(params.kind, ["quadratic", "sine", "cubic", "exponential"] as const, "quadratic"),
  );
  const [a, setA] = useState(toFloat(params.a, 1));
  const [b, setB] = useState(toFloat(params.b, 0));
  const [c, setC] = useState(toFloat(params.c, -4));

  const toX = (x: number) => PAD + ((x - MIN) / (MAX - MIN)) * (WIDTH - 2 * PAD);
  const toY = (y: number) => HEIGHT - PAD - ((y - MIN) / (MAX - MIN)) * (HEIGHT - 2 * PAD);

  const segments = useMemo(() => {
    const paths: string[] = [];
    let current = "";
    const samples = 480;
    for (let index = 0; index <= samples; index += 1) {
      const x = MIN + ((MAX - MIN) * index) / samples;
      const y = evaluate(kind, a, b, c, x);
      if (!Number.isFinite(y) || y < MIN - 3 || y > MAX + 3) {
        if (current) {
          paths.push(current);
          current = "";
        }
        continue;
      }
      const px = toX(x);
      const py = toY(y);
      current += current
        ? ` L ${px.toFixed(1)} ${py.toFixed(1)}`
        : `M ${px.toFixed(1)} ${py.toFixed(1)}`;
    }
    if (current) paths.push(current);
    return paths;
  }, [kind, a, b, c]);

  const gridLines = useMemo(() => {
    const items: number[] = [];
    for (let value = MIN; value <= MAX; value += 2) {
      if (value !== 0) items.push(value);
    }
    return items;
  }, []);

  const reset = () => {
    setKind(
      toEnum(params.kind, ["quadratic", "sine", "cubic", "exponential"] as const, "quadratic"),
    );
    setA(toFloat(params.a, 1));
    setB(toFloat(params.b, 0));
    setC(toFloat(params.c, -4));
  };

  const atZero = evaluate(kind, a, b, c, 0);
  const atTwo = evaluate(kind, a, b, c, 2);

  const insight =
    kind === "quadratic"
      ? a === 0
        ? "With a = 0 this collapses into a straight line."
        : a > 0
          ? "a > 0 opens the parabola upward; the vertex marks its minimum."
          : "a < 0 opens the parabola downward; the vertex marks its maximum."
      : kind === "sine"
        ? "a scales the amplitude, b sets how many cycles fit in 2π, and c shifts the wave up or down."
        : kind === "cubic"
          ? "The cubic term bends one end up and the other down. Try a negative value of a."
          : "Exponential growth accelerates as x rises; a negative b turns growth into decay.";

  return (
    <LabShell
      title="Function Grapher"
      subtitle="Tune the coefficients"
      accent={accent}
      onReset={reset}
      controls={
        <>
          <ParamSelect
            label="Function family"
            value={kind}
            onChange={setKind}
            options={[
              { value: "quadratic", label: "Quadratic" },
              { value: "sine", label: "Sine wave" },
              { value: "cubic", label: "Cubic" },
              { value: "exponential", label: "Exponential" },
            ]}
          />
          <ParamSlider
            label="a"
            value={a}
            min={-5}
            max={5}
            step={0.1}
            accent={accent}
            onChange={setA}
          />
          <ParamSlider
            label="b"
            value={b}
            min={-5}
            max={5}
            step={0.1}
            accent={accent}
            onChange={setB}
          />
          <ParamSlider
            label="c"
            value={c}
            min={-5}
            max={5}
            step={0.1}
            accent={accent}
            onChange={setC}
          />
          <div className="space-y-1.5 border-t border-white/[0.06] pt-3">
            <StatLine label="f(0)" value={fmt(atZero)} />
            <StatLine label="f(2)" value={Number.isFinite(atTwo) ? fmt(atTwo) : "undefined"} />
            <StatLine label="Family" value={kind} />
          </div>
        </>
      }
      footer={
        <span>
          <span className="font-mono text-cyan-200">{formula(kind, a, b, c)}</span> — {insight}
        </span>
      }
    >
      <div className="flex h-full min-h-[360px] items-center justify-center p-3 sm:p-5">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-full w-full max-w-[720px]"
          role="img"
          aria-label={`Graph of ${formula(kind, a, b, c)}`}
        >
          <defs>
            <clipPath id="cv-plot-clip">
              <rect x={PAD} y={PAD} width={WIDTH - 2 * PAD} height={HEIGHT - 2 * PAD} />
            </clipPath>
            <linearGradient id="cv-plot-fade" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={accent} stopOpacity="0.9" />
              <stop offset="100%" stopColor="#8b7cf6" stopOpacity="0.75" />
            </linearGradient>
          </defs>

          <rect
            x={PAD}
            y={PAD}
            width={WIDTH - 2 * PAD}
            height={HEIGHT - 2 * PAD}
            rx="10"
            fill="#080a14"
            stroke="rgba(255,255,255,0.06)"
          />

          <g>
            {gridLines.map((value) => (
              <g key={`grid-${value}`}>
                <line
                  x1={toX(value)}
                  y1={PAD}
                  x2={toX(value)}
                  y2={HEIGHT - PAD}
                  stroke="rgba(255,255,255,0.05)"
                />
                <line
                  x1={PAD}
                  y1={toY(value)}
                  x2={WIDTH - PAD}
                  y2={toY(value)}
                  stroke="rgba(255,255,255,0.05)"
                />
              </g>
            ))}
          </g>

          <line x1={PAD} y1={toY(0)} x2={WIDTH - PAD} y2={toY(0)} stroke="rgba(255,255,255,0.2)" />
          <line x1={toX(0)} y1={PAD} x2={toX(0)} y2={HEIGHT - PAD} stroke="rgba(255,255,255,0.2)" />
          <text x={WIDTH - PAD} y={toY(0) - 8} textAnchor="end" fill="#9da2b8" fontSize="11">
            x
          </text>
          <text x={toX(0) + 8} y={PAD + 12} fill="#9da2b8" fontSize="11">
            y
          </text>

          {[-10, -5, 5, 10].map((value) => (
            <text
              key={`x-label-${value}`}
              x={toX(value)}
              y={toY(0) + 16}
              textAnchor="middle"
              fill="#7c8199"
              fontSize="9"
              fontFamily="ui-monospace, monospace"
            >
              {value}
            </text>
          ))}
          {[-10, -5, 5, 10].map((value) => (
            <text
              key={`y-label-${value}`}
              x={toX(0) - 9}
              y={toY(value) + 3}
              textAnchor="end"
              fill="#7c8199"
              fontSize="9"
              fontFamily="ui-monospace, monospace"
            >
              {value}
            </text>
          ))}

          <g clipPath="url(#cv-plot-clip)">
            {segments.map((path, index) => (
              <g key={index}>
                <path
                  d={path}
                  fill="none"
                  stroke={accent}
                  strokeOpacity="0.22"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
                <path
                  d={path}
                  fill="none"
                  stroke="url(#cv-plot-fade)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </g>
            ))}
          </g>

          <text
            x={PAD + 8}
            y={HEIGHT - PAD - 10}
            fill="#7c8199"
            fontSize="10"
            fontFamily="ui-monospace, monospace"
          >
            −10 ≤ x ≤ 10
          </text>
        </svg>
      </div>
    </LabShell>
  );
}
