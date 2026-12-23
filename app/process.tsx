import { useEffect, useState, useRef } from "react";
import { useReducedMotion } from "motion/react";

const steps = [
  [
    "Descubrimiento",
    "Escuchamos tus ideas, revisamos el terreno y acordamos prioridades.",
  ],
  [
    "Diseño",
    "Te mostramos cómo se conectan los espacios, la luz y las vistas.",
  ],
  [
    "Planificación",
    "Revisamos materiales, presupuesto, permisos y etapas de obra.",
  ],
  [
    "Construcción",
    "Acompañamos la ejecución y revisamos los detalles contigo hasta la entrega.",
  ],
];
export default function Process() {
  const ref = useRef<HTMLElement>(null);
  const manual = useRef<{
    at: number;
    value: number;
    to?: number;
    end?: number;
  } | null>(null);
  const [value, set] = useState(15);
  const reduce = useReducedMotion();
  const active = Math.min(3, Math.floor(value / 25));

  function progress(el: HTMLElement) {
    const distance = el.offsetHeight - innerHeight;
    return distance > 0 ? -el.getBoundingClientRect().top / distance : 0;
  }

  useEffect(() => {
    const el = ref.current!;
    let frame = 0;
    let pinned = false;
    const update = () => {
      frame = 0;
      if (!pinned) return;
      const t = progress(el);
      const anchor = manual.current;
      // Interpolate from the dragged position to the end in either direction.
      // Outside the pinned segment let the image leave the screen unchanged.
      if (t < 0 || t > 1) {
        if (anchor && (t < -0.7 || t > 1.7)) manual.current = null;
        if (!anchor) set(t < 0 ? 15 : 100);
        return;
      }
      let reveal = 15 + 85 * t;
      if (anchor) {
        const { at, value } = anchor;
        if (anchor.to !== undefined && anchor.end !== undefined) {
          const amount = (t - at) / (anchor.to - at);
          if (amount >= 0.997) manual.current = null;
          else if (amount >= 0) reveal = value + (anchor.end - value) * amount;
          else manual.current = null;
        } else if (t === at) reveal = value;
        else if (t > at) reveal = value + ((100 - value) * (t - at)) / (1 - at);
        else reveal = value + ((Math.min(15, value) - value) * (at - t)) / at;
      }
      set(Math.round(reveal * 100) / 100);
    };
    const schedule = () => {
      if (pinned && !frame) frame = requestAnimationFrame(update);
    };
    const resize = () => {
      pinned = getComputedStyle(el).getPropertyValue("--pin").trim() === "1";
      schedule();
    };
    resize();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
    };
  }, [reduce]);

  const hintDismissed = useRef(false);
  const [hint, showHint] = useState(false);
  function dismissHint() {
    hintDismissed.current = true;
    showHint(false);
  }

  function seek(n: number, drag = false) {
    dismissHint();
    const el = ref.current!;
    if (getComputedStyle(el).getPropertyValue("--pin").trim() !== "1") {
      set(n);
      return;
    }
    const at = Math.min(1, Math.max(0, progress(el)));
    if (drag) {
      manual.current = { at, value: n };
      set(n);
      return;
    }
    const target = (n - 15) / 85;
    // Preserve the current image while a button takes over from the slider.
    if (manual.current) {
      const start = at,
        from = value;
      if (Math.abs(target - start) < 0.001) {
        manual.current = null;
        set(n);
      } else manual.current = { at: start, value: from, to: target, end: n };
    }
    window.scrollTo({
      top:
        scrollY +
        el.getBoundingClientRect().top +
        (el.offsetHeight - innerHeight) * target,
      behavior: "smooth",
    });
  }
  useEffect(() => {
    if (reduce) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) showHint(false);
        else if (!hintDismissed.current && entry.intersectionRatio >= 0.65)
          showHint(true);
      },
      { threshold: [0, 0.65] },
    );
    observer.observe(ref.current!.querySelector(".board")!);
    return () => observer.disconnect();
  }, [reduce]);
  const reveal = value;
  return (
    <section className="sequence" ref={ref} id="proceso" data-anchor>
      <div className="pin">
        <div className="wrap process" data-stage={active}>
          <figure className="drawing">
            <div className="board" onPointerDown={dismissHint}>
              <img
                src="/boceto.webp"
                loading="lazy"
                alt="Perspectiva de Casa Acantilado en Matanzas"
              />
              <svg
                viewBox="0 0 600 338"
                className="terrain"
                aria-hidden
                style={{ opacity: Math.max(0, 1 - value / 32) }}
              >
                {Array.from({ length: 8 }, (_, i) => (
                  <path
                    key={i}
                    d={
                      "M-15 " +
                      (60 + i * 9) +
                      " Q100 " +
                      (120 + i * 8) +
                      " 180 " +
                      (74 + i * 11) +
                      " T390 " +
                      (78 + i * 8) +
                      " T620 " +
                      (60 + i * 10)
                    }
                  />
                ))}
              </svg>
              <img
                src="/costa.webp"
                loading="lazy"
                alt="Casa Acantilado construida"
                style={{ clipPath: "inset(0 0 0 " + (100 - reveal) + "%)" }}
              />
              <span
                aria-hidden
                className="rule"
                style={{ right: reveal + "%" }}
              />
              <span
                aria-hidden
                className={hint ? "grip hint" : "grip"}
                style={{ right: "clamp(24px, " + reveal + "%, 100% - 24px)" }}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.55"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M8 7l-5 5 5 5m8-10 5 5-5 5" />
                </svg>
              </span>
              <span className="compare-key" aria-hidden>
                Boceto　/　Obra
              </span>
              <input
                type="range"
                dir="rtl"
                min="0"
                max="100"
                aria-label="Comparar boceto y obra terminada"
                aria-valuetext={
                  Math.round(value) + " % de fotografía, " + steps[active][0]
                }
                value={Math.round(value)}
                onChange={(e) => seek(+e.target.value, true)}
              />
            </div>
            <figcaption>
              <small>Casa Acantilado</small>
              <span className="compare-help">Desliza para comparar</span>
              <small>0{active + 1} / 04</small>
            </figcaption>
          </figure>
          <div className="stages">
            <small>04　Proceso</small>
            <h2>De tu primera idea a la obra terminada.</h2>
            {steps.map(([label], i) => (
              <button
                key={label}
                aria-pressed={active === i}
                aria-describedby={active === i ? "step-description" : undefined}
                onClick={() => seek([15, 36, 62, 100][i])}
              >
                <small>0{i + 1}</small>
                <span>{label}</span>
                <span aria-hidden>{i === active ? "●" : "○"}</span>
              </button>
            ))}
            <div className="step-copy">
              {steps.map(([label, text], i) => (
                <p
                  key={label}
                  aria-hidden={i !== active}
                  id={i === active ? "step-description" : undefined}
                >
                  {text}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
