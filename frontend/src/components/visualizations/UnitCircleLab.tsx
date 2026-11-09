import { useState } from "react";
import { LabShell, ParamSlider, ParamToggle, StatLine, type LabProps } from "./LabShell";
import { toBool, toInt } from "./labUtils";

const CX = 155;
const CY = 190;
const RADIUS = 110;
const WAVE_LEFT = 320;
const WAVE_WIDTH = 290;
const WAVE_AMP = 92;
const WAVE_BASELINE = 190;

function trig(value: number): string {
  if (!Number.isFinite(value)) return "undefined";
  return value.toFixed(3);
}

export function UnitCircleLab({ params, accent = "#a78bfa" }: LabProps) {
  const [angle, setAngle] = useState(Math.min(360, Math.max(0, toInt(params.angle_deg, 45))));
  const [showWave, setShowWave] = useState(toBool(params.show_wave, true));

  const reset = () => {
    setAngle(Math.min(360, Math.max(0, toInt(params.angle_deg, 45))));
    setShowWave(toBool(params.show_wave, true));
  };

  const radians = (angle * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const tan = Math.abs(cos) < 1e-6 ? Number.NaN : sin / cos;

  const px = CX + cos * RADIUS;
  const py = CY - sin * RADIUS;
  const largeArc = angle > 180 ? 1 : 0;
  const arcPath = `M ${CX + RADIUS} ${CY} A ${RADIUS} ${RADIUS} 0 ${largeArc} 0 ${px} ${py}`;
  const angleArc = `M ${CX} ${CY} L ${CX + RADIUS} ${CY} A ${RADIUS} ${RADIUS} 0 ${largeArc} 0 ${px} ${py} Z`;

  const wavePoints = Array.from({ length: 181 }, (_, index) => {
    const degrees = index * 2;
    const x = WAVE_LEFT + (degrees / 360) * WAVE_WIDTH;
    const y = WAVE_BASELINE - Math.sin((degrees * Math.PI) / 180) * WAVE_AMP;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  const markerX = WAVE_LEFT + (angle / 360) * WAVE_WIDTH;
  const markerY = WAVE_BASELINE - sin * WAVE_AMP;

  const viewBox = showWave ? "0 0 640 380" : "0 0 310 380";

  return (
    <LabShell
      title="Unit Circle"
      subtitle="Angle, sine, cosine"
      accent={accent}
      onReset={reset}
      controls={
        <>
          <ParamSlider
            label="Angle"
            value={angle}
            min={0}
            max={360}
            step={1}
            suffix="°"
            accent={accent}
            onChange={setAngle}
          />
          <div className="flex flex-wrap gap-1.5">
            {[0, 30, 45, 60, 90, 180, 270].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setAngle(value)}
                className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-[10px] text-mist-300 transition hover:border-violet-400/40 hover:text-white"
              >
                {value}°
              </button>
            ))}
          </div>
          <ParamToggle label="Show sine wave" checked={showWave} onChange={setShowWave} />
          <div className="space-y-1.5 border-t border-white/[0.06] pt-3">
            <StatLine label="sin θ" value={trig(sin)} />
            <StatLine label="cos θ" value={trig(cos)} />
            <StatLine label="tan θ" value={trig(tan)} />
            <StatLine label="radians" value={radians.toFixed(3)} />
          </div>
        </>
      }
      footer={
        <span>
          cos θ is the point&apos;s x-coordinate, sin θ is its y-coordinate. At {angle}° the point
          sits at ({trig(cos)}, {trig(sin)}).
        </span>
      }
    >
      <div className="flex h-full min-h-[360px] items-center justify-center p-3 sm:p-5">
        <svg
          viewBox={viewBox}
          className="h-full w-full max-w-[760px]"
          role="img"
          aria-label={`Unit circle at ${angle} degrees with sine ${sin.toFixed(3)} and cosine ${cos.toFixed(3)}`}
        >
          <defs>
            <radialGradient id="cv-unit-glow">
              <stop offset="0%" stopColor={accent} stopOpacity="0.22" />
              <stop offset="100%" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx={CX} cy={CY} r={RADIUS + 30} fill="url(#cv-unit-glow)" />

          <line
            x1={CX - RADIUS - 34}
            y1={CY}
            x2={CX + RADIUS + 34}
            y2={CY}
            stroke="rgba(255,255,255,0.18)"
          />
          <line
            x1={CX}
            y1={CY - RADIUS - 34}
            x2={CX}
            y2={CY + RADIUS + 34}
            stroke="rgba(255,255,255,0.18)"
          />

          <circle
            cx={CX}
            cy={CY}
            r={RADIUS}
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1.5"
          />

          {[30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330].map((value) => {
            const rad = (value * Math.PI) / 180;
            return (
              <line
                key={`tick-${value}`}
                x1={CX + Math.cos(rad) * (RADIUS - 6)}
                y1={CY - Math.sin(rad) * (RADIUS - 6)}
                x2={CX + Math.cos(rad) * (RADIUS + 6)}
                y2={CY - Math.sin(rad) * (RADIUS + 6)}
                stroke="rgba(255,255,255,0.25)"
              />
            );
          })}

          <path d={angleArc} fill={accent} fillOpacity="0.12" stroke="none" />
          <path d={arcPath} fill="none" stroke={accent} strokeWidth="2" />

          <line x1={CX} y1={CY} x2={px} y2={py} stroke="#fbbf24" strokeWidth="2.5" />
          <line
            x1={px}
            y1={py}
            x2={px}
            y2={CY}
            stroke="#22d3ee"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
          <line
            x1={px}
            y1={py}
            x2={CX}
            y2={py}
            stroke="#a78bfa"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />

          <circle cx={px} cy={py} r="6" fill="#fbbf24" stroke="#fff" strokeWidth="1.5" />

          <text
            x={CX + 12}
            y={CY - 10}
            fill="#7c8199"
            fontSize="10"
            fontFamily="ui-monospace, monospace"
          >
            1
          </text>
          <text
            x={CX + RADIUS + 8}
            y={CY + 16}
            fill="#7c8199"
            fontSize="10"
            fontFamily="ui-monospace, monospace"
          >
            (1, 0)
          </text>
          <text
            x={(CX + px) / 2 - 14}
            y={(CY + py) / 2}
            fill="#22d3ee"
            fontSize="10"
            fontFamily="ui-monospace, monospace"
          >
            sin
          </text>
          <text
            x={(CX + px) / 2}
            y={CY + 15}
            fill="#a78bfa"
            fontSize="10"
            fontFamily="ui-monospace, monospace"
          >
            cos
          </text>

          <text
            x={CX}
            y={CY + RADIUS + 58}
            textAnchor="middle"
            fill="#c3c6d6"
            fontSize="12"
            fontFamily="ui-monospace, monospace"
          >
            θ = {angle}°
          </text>

          {showWave ? (
            <g>
              <line
                x1={WAVE_LEFT}
                y1={WAVE_BASELINE}
                x2={WAVE_LEFT + WAVE_WIDTH}
                y2={WAVE_BASELINE}
                stroke="rgba(255,255,255,0.18)"
              />
              <line
                x1={WAVE_LEFT}
                y1={WAVE_BASELINE - WAVE_AMP}
                x2={WAVE_LEFT}
                y2={WAVE_BASELINE + WAVE_AMP}
                stroke="rgba(255,255,255,0.12)"
              />
              <line
                x1={WAVE_LEFT}
                y1={WAVE_BASELINE - WAVE_AMP}
                x2={WAVE_LEFT + WAVE_WIDTH}
                y2={WAVE_BASELINE - WAVE_AMP}
                stroke="rgba(255,255,255,0.06)"
                strokeDasharray="4 6"
              />
              <line
                x1={WAVE_LEFT}
                y1={WAVE_BASELINE + WAVE_AMP}
                x2={WAVE_LEFT + WAVE_WIDTH}
                y2={WAVE_BASELINE + WAVE_AMP}
                stroke="rgba(255,255,255,0.06)"
                strokeDasharray="4 6"
              />
              <polyline points={wavePoints} fill="none" stroke={accent} strokeWidth="2.2" />
              <line
                x1={markerX}
                y1={WAVE_BASELINE}
                x2={markerX}
                y2={markerY}
                stroke="#22d3ee"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <circle
                cx={markerX}
                cy={markerY}
                r="5"
                fill="#22d3ee"
                stroke="#fff"
                strokeWidth="1.2"
              />
              <text
                x={WAVE_LEFT}
                y={WAVE_BASELINE + WAVE_AMP + 26}
                fill="#7c8199"
                fontSize="9"
                fontFamily="ui-monospace, monospace"
              >
                0°
              </text>
              <text
                x={WAVE_LEFT + WAVE_WIDTH}
                y={WAVE_BASELINE + WAVE_AMP + 26}
                textAnchor="end"
                fill="#7c8199"
                fontSize="9"
                fontFamily="ui-monospace, monospace"
              >
                360°
              </text>
              <text
                x={WAVE_LEFT}
                y={WAVE_BASELINE - WAVE_AMP - 14}
                fill="#7c8199"
                fontSize="10"
                fontFamily="ui-monospace, monospace"
              >
                y = sin θ
              </text>
            </g>
          ) : null}
        </svg>
      </div>
    </LabShell>
  );
}
