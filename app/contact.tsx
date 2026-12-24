import { useRef, useState } from "react";
import { useScroll, useTransform, useReducedMotion } from "motion/react";
import * as motion from "motion/react-m";
import Social from "./social";

export default function Contact({
  children,
  formRef,
}: {
  formRef: React.RefObject<HTMLFormElement | null>;
  children: React.ReactNode;
}) {
  const confirmation = useRef<HTMLDialogElement>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok || !(await response.json()).received) {
        setError(
          response.status === 400
            ? "Revisa el nombre, el correo y el mensaje."
            : "No pudimos recibir tu mensaje. Inténtalo de nuevo.",
        );
        return;
      }
      form.reset();
      form
        .querySelectorAll(".touched")
        .forEach((el) => el.classList.remove("touched"));
      confirmation.current?.showModal();
    } catch {
      setError(
        "No pudimos recibir tu mensaje. Revisa tu conexión e inténtalo de nuevo.",
      );
    } finally {
      setSending(false);
    }
  }
  const section = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start end", "end end"],
  });
  const light = useTransform(scrollYProgress, [0.2, 0.76], [0, 1]);
  const depth = useTransform(scrollYProgress, [0, 1], ["-3%", "2%"]);
  const frame = useTransform(
    scrollYProgress,
    [0, 0.48],
    ["inset(0 3% 0 round 30px)", "inset(0 0% 0 round 24px)"],
  );
  const appear = {
    initial: reduced ? (false as const) : { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { margin: "0px 0px 32px 0px" },
  };
  return (
    <footer
      id="contacto"
      data-anchor
      ref={section}
      aria-labelledby="contact-title"
    >
      <motion.div
        className="evening"
        aria-hidden
        style={{ clipPath: reduced ? "none" : frame }}
      >
        <motion.div style={{ y: reduced ? 0 : depth }}>
          <img src="/tarde-wide.webp" loading="lazy" alt="" />
          <motion.img
            src="/noche.webp"
            loading="lazy"
            alt=""
            style={{ opacity: reduced ? 0 : light }}
          />
        </motion.div>
      </motion.div>
      <div className="wrap closing">
        <motion.div
          className="invitation"
          {...appear}
          transition={{ duration: 0.62, ease: [0.2, 0.78, 0.22, 1] }}
        >
          <small>Contacto</small>
          <h2 id="contact-title">
            Tu próximo espacio <em>comienza aquí.</em>
          </h2>
        </motion.div>
        <motion.form
          ref={formRef}
          onBlur={(e) => {
            if (e.target.matches("input,textarea"))
              e.target.classList.add("touched");
          }}
          onInvalid={(e) => (e.target as HTMLElement).classList.add("touched")}
          onViewportEnter={(entry) => entry?.target.classList.add("arrived")}
          onViewportLeave={(entry) => entry?.target.classList.remove("arrived")}
          {...appear}
          transition={{ duration: 0.7, ease: [0.2, 0.78, 0.22, 1] }}
          onSubmit={submit}
          aria-busy={sending}
          onChange={() => setError("")}
        >
          <div className="form-heading">
            <span>Comencemos tu proyecto</span>
            <svg
              aria-hidden
              width="50"
              height="39"
              viewBox="0 0 60 46"
              stroke="currentColor"
              fill="none"
            >
              <path d="M1 36h58M9 41V14l23-9v31M32 5l18 8v28M9 14l18 7 23-8M27 21v15M2 16L39 2M46 6v32M14 36V17M19 36V19" />
            </svg>
          </div>
          <p className="form-intro">
            ¿Dónde imaginas tu proyecto? Con la comuna y una idea de lo que
            necesitas ya podemos empezar a conversar.
          </p>
          <div className="fields">
            <label>
              ¿Cómo te llamas?
              <input
                name="nombre"
                pattern={".*\\S.*"}
                aria-describedby="nombre-error"
                maxLength={120}
                readOnly={sending}
                autoComplete="name"
                autoCapitalize="words"
                required
                placeholder="Tu nombre"
              />
              <span className="invalid-note" id="nombre-error">
                Escribe tu nombre.
              </span>
            </label>
            <label>
              Tu correo electrónico
              <input
                name="correo"
                pattern={"[^@\\s]+@[^@\\s]+\\.[^@\\s]+"}
                aria-describedby="correo-error"
                maxLength={254}
                readOnly={sending}
                autoComplete="email"
                inputMode="email"
                autoCapitalize="none"
                spellCheck={false}
                type="email"
                placeholder="nombre@ejemplo.cl"
                required
              />
              <span className="invalid-note" id="correo-error">
                Usa un correo como nombre@ejemplo.cl.
              </span>
            </label>
          </div>
          <label className="project-type">
            ¿Qué quieres desarrollar?
            <select name="tipo" disabled={sending} defaultValue="">
              <option value="">Por definir</option>
              {[
                "Residencial",
                "Oficinas",
                "Restaurante",
                "Comercial",
                "Interiorismo",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Cuéntanos un poco más
            <textarea
              name="idea"
              aria-describedby="idea-error"
              onInput={(e) =>
                e.currentTarget.setCustomValidity(
                  e.currentTarget.value.trim() ? "" : "Describe tu idea.",
                )
              }
              maxLength={3000}
              readOnly={sending}
              rows={2}
              required
              placeholder="Comuna, superficie aproximada o lo que ya tienes en mente…"
            />
            <span className="invalid-note" id="idea-error">
              Cuéntanos brevemente tu idea.
            </span>
          </label>
          <button className="cta" disabled={sending} type="submit">
            {sending ? "Enviando…" : "Solicitar una conversación"}{" "}
            <span aria-hidden>↗</span>
          </button>
          <p role="status">
            {error ||
              "Demo de portafolio · Tu mensaje no se guarda ni se reenvía."}
          </p>
        </motion.form>
        <dialog
          ref={confirmation}
          className="receipt"
          aria-labelledby="receipt-title"
          aria-describedby="receipt-info"
          onClick={(e) => {
            if (e.target === e.currentTarget) e.currentTarget.close();
          }}
        >
          <div className="receipt-body">
            <div className="receipt-scene">
              <img src="/noche.webp" alt="" loading="lazy" />
              <button
                type="button"
                aria-label="Cerrar confirmación"
                onClick={() => confirmation.current?.close()}
              >
                ×
              </button>
            </div>
            <svg className="tick" aria-hidden viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="30" />
              <path
                d="M18 33l9 9 19-21"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                pathLength="1"
              />
            </svg>
            <small>Vértice Arquitectura</small>
            <h2 id="receipt-title">
              ¡Mensaje recibido <em>con éxito!</em>
            </h2>
            <p id="receipt-info">
              Gracias por probar el formulario. Esta demo no guarda ni reenvía
              tu mensaje. No se ha agendado una reunión.
            </p>
            <button
              className="cta"
              type="button"
              onClick={() => confirmation.current?.close()}
            >
              Volver al sitio
            </button>
          </div>
        </dialog>
        <address>
          <small>Contacto directo</small>
          <a href="mailto:hola@verticehabitat.cl">hola@verticehabitat.cl ↗</a>
          <p>Santiago, Chile</p>
        </address>
        <div className="signature">
          <motion.div {...appear} transition={{ duration: 0.55 }}>
            {children}
          </motion.div>
          <Social />
          <a href="#inicio" aria-label="Volver arriba">
            Volver arriba <span aria-hidden>↑</span>
          </a>
        </div>
        <div className="credit">
          <a
            href="https://smartpro.cl/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Creado por</span>
            <img loading="lazy" src="/smartpro.webp" alt="" />
            <span>smartpro.cl ↗</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
