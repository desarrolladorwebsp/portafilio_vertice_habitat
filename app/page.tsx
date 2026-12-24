"use client";
import { useState, useRef, useEffect, lazy, Suspense } from "react";
import {
  MotionConfig,
  LazyMotion,
  AnimatePresence,
  useScroll,
  useTransform,
  useReducedMotion,
} from "motion/react";
import * as motion from "motion/react-m";
import Contact from "./contact";

const Model = lazy(() => import("./model"));

import { projects, wide, slugs } from "./projects";
import { Story } from "./story";
import Process from "./process";
import { flushSync, preload } from "react-dom";
const features = () => import("./features").then((module) => module.default);
const questions = [
  [
    "¿Cuánto cuesta diseñar y construir?",
    "Los honorarios de diseño y el costo de obra se estiman por separado. Para preparar una propuesta, revisamos la comuna, los metros cuadrados aproximados, las terminaciones y el alcance del encargo. Si tienes un presupuesto definido, úsalo como punto de partida.",
  ],
  [
    "¿Cuánto tiempo toma el proyecto?",
    "Primero acordamos el diseño. Después coordinamos los planos técnicos, los permisos y la construcción. El calendario depende del terreno, la complejidad y los tiempos de revisión municipal. Cuéntanos si tienes una fecha en mente para evaluar qué es viable.",
  ],
  [
    "¿Pueden ayudarme a elegir un terreno?",
    "Sí. Con la ubicación y las medidas podemos empezar a comparar accesos, pendiente, orientación y vistas. También revisamos qué antecedentes faltan para evaluar las posibilidades de construcción.",
  ],
  [
    "¿Quién se encarga de los permisos?",
    "Identificamos los trámites que requiere tu proyecto y acordamos contigo cuáles gestionará el estudio. La propuesta detalla los documentos, las responsabilidades y los costos que se cotizan por separado.",
  ],
  [
    "¿Trabajan con oficinas y locales comerciales?",
    "Sí. Estudiamos cómo circulan tus clientes, cómo trabaja tu equipo y qué necesita cada zona. Si el negocio está funcionando, podemos planificar la intervención por etapas.",
  ],
  [
    "¿Quién me acompaña durante el proyecto?",
    "El equipo de arquitectura define contigo la distribución y su relación con el entorno. Interiorismo desarrolla la iluminación y los acabados. La coordinación de obra conecta esas decisiones con los especialistas y la ejecución.",
  ],
  [
    "¿Qué pasa después de consultar?",
    "El primer paso es conversar sobre tu idea, el lugar y el presupuesto. Con esos datos podemos definir el alcance y preparar una propuesta por etapas. En esta demo puedes probar el formulario sin agendar una reunión real.",
  ],
];
const services = [
  [
    "Arquitectura",
    "Estudiamos tu terreno y tus rutinas para decidir dónde abrir las vistas, recibir el sol y proteger tu privacidad.",
    "Quiero diseñar mi casa",
    "Residencial",
    "Quiero diseñar mi casa y conocer las posibilidades de mi terreno.",
  ],
  [
    "Interiorismo",
    "Combinamos distribución, luz y muebles a medida para que cada espacio sea cómodo y fácil de usar.",
    "Quiero transformar mis espacios",
    "Interiorismo",
    "Quisiera renovar un espacio y conversar sobre su distribución y materiales.",
  ],
  [
    "Desarrollo de proyectos",
    "Coordinamos los planos, los permisos y la obra para que sepas qué decisiones tomar, en qué momento y con qué presupuesto.",
    "Necesito asesoría para mi proyecto",
    "",
    "Necesito asesoría para planificar las etapas de mi proyecto.",
  ],
];
function useNearby<T extends HTMLElement>(margin = 650) {
  const target = useRef<T>(null);
  const [near, load] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          load(true);
          observer.disconnect();
        }
      },
      { rootMargin: margin + "px 0px" },
    );
    observer.observe(target.current!);
    return () => observer.disconnect();
  }, [margin]);
  return [target, near] as const;
}
function useReplayInView<T extends HTMLElement>(
  target: React.RefObject<T | null>,
  threshold: number,
  initiallyVisible = false,
) {
  const [visible, setVisible] = useState(initiallyVisible);
  useEffect(() => {
    const element = target.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) setVisible(false);
        else if (entry.intersectionRatio >= threshold) setVisible(true);
      },
      { threshold: [0, threshold] },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [target, threshold]);
  return visible;
}

function ProjectPhoto({ src, title }: { src: string; title: string }) {
  const [photo, near] = useNearby<HTMLImageElement>();
  const visible = useReplayInView(photo, 0.2);
  return (
    <img
      ref={photo}
      data-reveal={(near && visible) || undefined}
      src={near ? src : undefined}
      decoding="async"
      alt={title}
      style={{ opacity: near ? 1 : 0 }}
    />
  );
}
function Brand() {
  return (
    <a href="#inicio" className="brand flex items-center">
      <img
        src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0OCA0OCI+CiAgPHBhdGggZmlsbD0iI0E4NTEyMiIgZD0iTTMgNmgxNC4yTDMwIDQ0aC04WiIvPgogIDxwYXRoIGZpbGw9IiMzMDJEMjkiIGQ9Im0yNy40IDE4IDE3LjctMTQtMTQuMyAzNi4yLTMuNC0xMC40WiIvPgo8L3N2Zz4K"
        alt=""
        width={48}
        height={48}
      />
      <span className="brand-type">
        Vértice <span>Arquitectura</span>
      </span>
    </a>
  );
}
const scope = [
  ["Lectura del terreno", "Anteproyecto", "Planos de arquitectura"],
  ["Distribución", "Paleta de materiales", "Iluminación y mobiliario"],
  ["Permisos", "Coordinación técnica", "Seguimiento de obra"],
];
function Accordion({
  ask,
  ready,
}: {
  ask: (message: string, type: string) => void;
  ready: boolean;
}) {
  const placeholder = <svg viewBox="0 0 100 74" aria-hidden />;
  const reduce = useReducedMotion();
  const [open, set] = useState(0),
    [hover, H] = useState(-1);
  return services.map(([title, body, action, kind, idea], i) => (
    <div className="row" key={title}>
      <button
        aria-expanded={open === i}
        onMouseEnter={() => H(i)}
        onMouseLeave={() => H(-1)}
        onFocus={() => H(i)}
        onBlur={() => H(-1)}
        onClick={() => {
          set(open === i ? -1 : i);
        }}
      >
        {ready ? (
          <Suspense fallback={placeholder}>
            <Model index={i} active={open === i || hover === i} />
          </Suspense>
        ) : (
          placeholder
        )}
        {title}
        <span className="ml-auto">{open === i ? "−" : "+"}</span>
      </button>
      <AnimatePresence initial={false}>
        {open === i && (
          <motion.div
            transition={{
              duration: reduce ? 0 : 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="overflow-hidden"
          >
            <div className="service-info">
              <p>{body}</p>
              <ul>
                {scope[i].map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <a href="#contacto" onClick={() => ask(idea, kind)}>
                {action} ↗
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  ));
}
export default function Home() {
  preload("/acantilado-grafito-movil.avif", {
    as: "image",
    type: "image/avif",
    media: "(max-width:767px)",
    fetchPriority: "high",
  });
  preload("/acantilado-grafito.avif", {
    as: "image",
    type: "image/avif",
    media: "(min-width:768px)",
    fetchPriority: "high",
  });
  const [slide, S] = useState(0),
    [menu, M] = useState(false),
    [current, highlight] = useState(""),
    [detail, D] = useState(0);
  const contact = useRef<HTMLFormElement>(null);
  const dragX = useRef<number | null>(null);
  function ask(title: string, type = "") {
    suggest("Me interesa un proyecto similar a " + title + ".", type);
  }
  function suggest(message: string, type = "") {
    const form = contact.current;
    if (!form) return;
    const field = form.elements.namedItem("idea") as HTMLTextAreaElement;
    if (field.value.trim() && field.value !== field.dataset.suggestion) return;
    field.value = message;
    field.dataset.suggestion = field.value;
    (form.elements.namedItem("tipo") as HTMLSelectElement).value = type;
    field.dispatchEvent(new Event("input", { bubbles: true }));
  }
  useEffect(() => {
    const index = slugs.indexOf(
      new URLSearchParams(location.search).get("obra") || "",
    );
    if (index >= 0) ask(projects[index][1], projects[index][3]);
  }, []);
  const start = useRef<[number, number] | null>(null);
  const [landed, setLanded] = useState("");
  const [hide, setHide] = useState(false);
  const [origin, setOrigin] = useState("");
  const [floating, setFloating] = useState(false);
  const reduced = useReducedMotion();
  const [serviceArea, modelsReady] = useNearby<HTMLDivElement>(500);
  const [materialArea, materialReady] = useNearby<HTMLElement>();
  const [studioReady, setStudioReady] = useState(false);
  useEffect(() => {
    // Let the first photograph paint before filling the next viewport.
    const image = hero.current?.querySelector<HTMLImageElement>("#cover img");
    const hash = location.hash;
    const stop = new AbortController();
    let started = false;
    for (const event of ["wheel", "touchstart", "pointerdown", "keydown"]) {
      window.addEventListener(event, () => stop.abort(), {
        once: true,
        passive: true,
        signal: stop.signal,
      });
    }
    let disposed = false;
    const load = () => {
      if (!disposed && !started) {
        started = true;
        setStudioReady(true);
        void import("./full-fonts").then(async () => {
          if (!hash || hash === "#inicio") return;
          // Direct links may be positioned by the browser before the final font metrics arrive.
          await Promise.all(
            ["Manrope Variable", "Instrument Serif", "IBM Plex Mono"].map(
              (family) => document.fonts.load('16px "' + family + '"'),
            ),
          );
          await new Promise(requestAnimationFrame);
          await document.fonts.ready;
          if (stop.signal.aborted || location.hash !== hash) return;
          const target = document.getElementById(hash.slice(1));
          const navigation = performance.getEntriesByType("navigation")[0] as
            PerformanceNavigationTiming | undefined;
          // The browser can already be scrolling to an offset measured with fallback fonts.
          if (
            target?.matches("[data-anchor]") &&
            (navigation?.type === "navigate" ||
              Math.abs(target.getBoundingClientRect().top) < 220)
          )
            target.scrollIntoView({ behavior: "instant" });
        });
      }
    };
    if (!image || scrollY > 0 || location.hash) load();
    else
      image
        .decode()
        .catch(() => {})
        .then(() => requestAnimationFrame(() => requestAnimationFrame(load)));
    window.addEventListener("scroll", load, { once: true, passive: true });
    return () => {
      stop.abort();
      disposed = true;
      window.removeEventListener("scroll", load);
    };
  }, []);
  const hero = useRef<HTMLElement>(null);
  const replayHero = useReplayInView(hero, 0.45, true);
  const { scrollYProgress } = useScroll({
    target: hero,
    offset: ["start start", "end start"],
  });
  const drift = useTransform(scrollYProgress, [0, 1], ["0%", "8%"]);
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-anchor]"),
    );
    let last = window.scrollY;
    const footer = document.getElementById("contacto");
    let frame = 0;
    let anchor: HTMLElement | null = null;
    let offset = 0;
    let hidden = false;
    // Read CSS offsets on navigation and resize, never on every wheel tick.
    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const arrived =
        anchor && Math.abs(anchor.getBoundingClientRect().top - offset) < 3;
      setLanded(arrived ? anchor!.id : "");
      const guide = Math.min(innerHeight * 0.32, 245);
      let visible = "";
      for (const section of sections)
        if (section.getBoundingClientRect().top <= guide) visible = section.id;
      highlight(arrived ? anchor!.id : visible);
      setFloating(y > 96);
      if (arrived || y <= 160) {
        hidden = false;
        last = y;
      } else if (Math.abs(y - last) > (hidden ? 22 : 16)) {
        hidden =
          y > 210 &&
          (y > last || (footer?.getBoundingClientRect().top ?? Infinity) < 115);
        last = y;
      }
      setHide(hidden);
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const syncAnchor = () => {
      const target = document.getElementById(location.hash.slice(1));
      anchor = target?.matches("[data-anchor]") ? target : null;
      if (anchor)
        offset =
          parseFloat(
            getComputedStyle(document.documentElement).scrollPaddingTop,
          ) + parseFloat(getComputedStyle(anchor).scrollMarginTop);
      scroll();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && document.querySelector("header.expanded")) {
        M(false);
        document.querySelector<HTMLButtonElement>("header button")?.focus();
      }
    };
    const resize = () => {
      if (innerWidth >= 768) M(false);
      syncAnchor();
    };
    syncAnchor();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("keydown", escape);
    window.addEventListener("hashchange", syncAnchor);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", escape);
      window.removeEventListener("hashchange", syncAnchor);
      window.removeEventListener("resize", resize);
    };
  }, []);
  useEffect(() => {
    const breakpoint = matchMedia("(min-width:768px)");
    const reset = () => M(false);
    breakpoint.addEventListener("change", reset);
    return () => breakpoint.removeEventListener("change", reset);
  }, []);
  const dialog = useRef<HTMLDialogElement>(null);
  const p = projects[slide];
  function transition(change: () => void) {
    if (!document.startViewTransition || reduced) {
      change();
      return;
    }
    document.startViewTransition(() => flushSync(change));
  }
  function show(i: number, from: string) {
    const source = document.getElementById(from);
    if (source) source.style.viewTransitionName = "obra";
    history.pushState({ obra: i, from }, "", "/obras/" + slugs[i]);
    transition(() => {
      if (source) source.style.viewTransitionName = "";
      setOrigin(from);
      D(i);
      dialog.current?.showModal();
      dialog.current?.scrollTo({ top: 0, behavior: "instant" });
    });
  }
  function next(direction = 1) {
    const i = (detail + direction + projects.length) % projects.length;
    history.replaceState({ obra: i, from: origin }, "", "/obras/" + slugs[i]);
    transition(() => {
      D(i);
      dialog.current?.focus({ preventScroll: true });
      dialog.current?.scrollTo({ top: 0, behavior: "instant" });
    });
  }
  useEffect(() => {
    function restore() {
      const state = history.state;
      const modal = dialog.current;
      if (!modal) return;
      if (Number.isInteger(state?.obra)) {
        D(state.obra);
        setOrigin(state.from);
        modal.showModal();
      } else if (modal.open) {
        const source = document.getElementById(origin);
        const hide = () => {
          modal.close();
          if (source) source.style.viewTransitionName = "obra";
        };
        if (document.startViewTransition && !reduced) {
          document.startViewTransition(hide).finished.finally(() => {
            if (source) source.style.viewTransitionName = "";
          });
        } else {
          modal.close();
        }
      }
    }
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [origin, reduced]);
  const links = ["Estudio", "Servicios", "Proyectos", "Proceso"];
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={features} strict>
        <main>
          <section
            onTouchStart={(e) => {
              const t = e.touches[0];
              start.current =
                !menu &&
                e.touches.length === 1 &&
                (e.target as Element).closest("#cover")
                  ? [t.clientX, t.clientY]
                  : null;
            }}
            onTouchCancel={() => {
              start.current = null;
            }}
            onTouchEnd={(e) => {
              if (!start.current || menu) return;
              const t = e.changedTouches[0],
                dx = t.clientX - start.current[0],
                dy = t.clientY - start.current[1];
              if (Math.abs(dx) > 48 && Math.abs(dx) > 1.6 * Math.abs(dy))
                S((slide + (dx < 0 ? 1 : 2)) % 3);
              start.current = null;
            }}
            ref={hero}
            data-interactive={studioReady || undefined}
            data-landed={landed || undefined}
            id="inicio"
            aria-label="Obras destacadas"
            onKeyDown={(e) => {
              if (
                (e.target as Element).closest(".controls") &&
                ["ArrowLeft", "ArrowRight"].includes(e.key)
              ) {
                e.preventDefault();
                S((slide + (e.key === "ArrowLeft" ? 2 : 1)) % 3);
              }
            }}
            className="hero relative text-white"
            data-acantilado={slide === 0 || undefined}
            data-replay={replayHero || undefined}
          >
            <div
              id="cover"
              onDragStart={(e) => e.preventDefault()}
              onPointerDown={(e) => {
                if (e.pointerType === "mouse" && e.button === 0) {
                  dragX.current = e.clientX;
                  e.currentTarget.setPointerCapture(e.pointerId);
                }
              }}
              onPointerCancel={() => (dragX.current = null)}
              onPointerUp={(e) => {
                if (dragX.current === null) return;
                const dx = e.clientX - dragX.current;
                dragX.current = null;
                if (Math.abs(dx) > 48) S((slide + (dx < 0 ? 1 : 2)) % 3);
              }}
              className="absolute inset-0 overflow-hidden bg-stone-800"
            >
              <motion.div
                className="absolute inset-0"
                style={{ y: reduced || slide === 0 ? 0 : drift }}
              >
                <AnimatePresence initial={false}>
                  <motion.picture
                    className={
                      slide === 0
                        ? "absolute acantilado-art"
                        : "absolute inset-0"
                    }
                    key={slide}
                    initial={{ opacity: 0, x: "2%" }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: reduced ? 0 : 0.86,
                      ease: [0.19, 0.83, 0.28, 1],
                    }}
                  >
                    {slide === 0 ? (
                      <>
                        <source
                          type="image/avif"
                          media="(max-width:767px)"
                          srcSet="/acantilado-grafito-movil.avif"
                        />
                        <source
                          media="(max-width:767px)"
                          srcSet="/acantilado-grafito-movil.webp"
                        />
                        <source
                          type="image/avif"
                          srcSet="/acantilado-grafito.avif"
                        />
                      </>
                    ) : (
                      <source
                        media="(max-width:767px)"
                        srcSet={"/" + p[0] + "-sm.webp"}
                      />
                    )}
                    <img
                      className="size-full object-cover"
                      src={
                        slide === 0 ? "/acantilado-grafito.webp" : wide(p[0])
                      }
                      alt={
                        slide === 0
                          ? "Casa Acantilado, del dibujo arquitectónico a la obra terminada"
                          : p[1]
                      }
                      fetchPriority="high"
                    />
                  </motion.picture>
                </AnimatePresence>
              </motion.div>
            </div>
            <header
              onKeyDown={(event) => {
                if (!menu || event.key !== "Tab") return;
                const items =
                  event.currentTarget.querySelectorAll<HTMLElement>("a,button");
                const last = items[items.length - 1];
                if (event.shiftKey && event.target === items[0]) {
                  event.preventDefault();
                  last.focus();
                }
                if (!event.shiftKey && event.target === last) {
                  event.preventDefault();
                  items[0].focus();
                }
              }}
              onClick={(event) => {
                if ((event.target as Element).closest("a")) M(false);
              }}
              className={
                "wrap flex items-center justify-between " +
                (floating ? "floating" : "") +
                (menu ? " expanded" : hide && !landed ? " retreat" : "")
              }
            >
              <Brand />
              <nav
                aria-label="Principal"
                onClick={(e) => {
                  if (!(e.target as Element).closest("a")) M(false);
                }}
                id="navigation"
                className={menu ? "shown" : ""}
              >
                {links.map((l) => (
                  <a
                    key={l}
                    aria-current={
                      current === l.toLowerCase() ? "location" : undefined
                    }
                    href={"#" + l.toLowerCase()}
                    onClick={() => M(false)}
                  >
                    {l}
                    <span aria-hidden>↗</span>
                  </a>
                ))}
                {menu && <img src="/lago-wide.webp" alt="" />}
              </nav>
              <a
                className="outlineBtn"
                href="#contacto"
                onClick={() => M(false)}
              >
                Conversemos ↗
              </a>
              <button
                className="md:hidden text-2xl"
                type="button"
                aria-label={menu ? "Cerrar menú" : "Abrir menú"}
                aria-controls="navigation"
                aria-expanded={menu}
                onClick={() => M(!menu)}
              >
                {menu ? "×" : "☰"}
              </button>
            </header>
            <div className="wrap relative intro">
              <small>Arquitectura en Chile</small>
              <h1>
                <span>
                  <i>Habitar</i>
                </span>{" "}
                <span>
                  <i>el paisaje.</i>
                </span>
              </h1>
              <p>
                Diseñamos viviendas y espacios comerciales que reflejan tu
                visión y se integran al paisaje.
              </p>
              <div className="actions">
                <a href="#proyectos" className="cta">
                  Explorar proyectos ↘
                </a>
                <a href="#contacto">
                  <span>
                    Hablemos<span> de tu proyecto</span> ↗
                  </span>
                </a>
              </div>
            </div>
            <div className="wrap controls flex items-center">
              <div className="indices">
                {projects.slice(0, 3).map((item, i) => (
                  <button
                    key={item[0]}
                    aria-label={"0" + (i + 1) + " · Mostrar " + item[1]}
                    aria-pressed={i === slide}
                    onClick={() => S(i)}
                  >
                    0{i + 1}
                  </button>
                ))}
              </div>
              <button aria-label="Anterior" onClick={() => S((slide + 2) % 3)}>
                ←
              </button>
              <button aria-label="Siguiente" onClick={() => S((slide + 1) % 3)}>
                →
              </button>
              <button
                className="plate"
                onClick={() => show(slide, "cover")}
                aria-live="polite"
              >
                <span key={slide} className="projectName">
                  {p[1]}
                </span>
                <span className="float-right">↗</span>
                <small>
                  {p[2]} / {p[4]} m² / {p[5]}
                </small>
              </button>
            </div>
          </section>
          <section className="wrap split">
            <div id="estudio" data-anchor className="studio relative">
              <img
                loading="lazy"
                fetchPriority="low"
                src={studioReady ? "/sala.webp" : undefined}
                style={{ opacity: studioReady ? 1 : 0 }}
                alt="Sala de estar frente al Pacífico"
              />
              <motion.img
                loading="lazy"
                initial={reduced ? false : { y: 12 }}
                whileInView={{ y: 0 }}
                viewport={{ amount: "some" }}
                transition={{ duration: 0.62, ease: [0.2, 0.8, 0.2, 1] }}
                fetchPriority="low"
                src={studioReady ? "/roble.webp" : undefined}
                style={{ opacity: studioReady ? 1 : 0 }}
                alt="Detalle de la escalera de roble"
              />
              <small>01 / Roble</small>
            </div>
            <div className="about">
              <small>01　Estudio</small>
              <h2>
                Tu manera de vivir, <em>hecha arquitectura.</em>
              </h2>
              <p>
                En Vértice Arquitectura empezamos por escucharte. Desde el
                primer croquis hasta la entrega, diseñamos contigo los espacios
                donde vas a vivir, trabajar o recibir a tus clientes.
              </p>
              <div ref={serviceArea} id="servicios" data-anchor>
                <small>Servicios</small>
                <Accordion ready={modelsReady} ask={suggest} />
              </div>
            </div>
          </section>
          <section className="wrap works relative">
            <small id="proyectos" data-anchor>
              02　Portafolio
            </small>
            <div className="flex items-end justify-between mb-8">
              <h2>
                Cada proyecto comienza
                <br /> con una <em>historia.</em>
              </h2>
              <small className="count">04 obras</small>
            </div>
            <p className="works-lead">
              Una casa frente al mar, una oficina en torno a un patio. Entra en
              cada obra para conocer la pregunta que dio forma al diseño.
            </p>
            <div className="gallery">
              {[1, 2, 3, 0].map((i) => {
                const [src, title, place, type, size, year] = projects[i];
                return (
                  <button key={i} onClick={() => show(i, "work-" + src)}>
                    <div className="photo" id={"work-" + src}>
                      <ProjectPhoto src={wide(src)} title={title} />
                    </div>
                    <span className="caption">
                      <small>0{i || 4}</small>
                      <span>{title}</span>
                      <span className="arrow" aria-hidden>
                        ↗
                      </span>
                    </span>
                    <small className="facts">
                      <span>
                        {place} · {type}
                      </span>
                      <span>
                        {size} m² · {year}
                      </span>
                    </small>
                  </button>
                );
              })}
            </div>
            <div className="intent">
              <h3>¿Qué tienes en mente?</h3>
              <div>
                <a
                  href="#contacto"
                  onClick={() =>
                    suggest(
                      "Quiero conversar sobre el diseño de mi vivienda.",
                      "Residencial",
                    )
                  }
                >
                  Una vivienda ↗
                </a>
                <a
                  href="#contacto"
                  onClick={() =>
                    suggest(
                      "Quiero diseñar un espacio para mi negocio.",
                      "Comercial",
                    )
                  }
                >
                  Un espacio para mi negocio ↗
                </a>
              </div>
            </div>
          </section>
          <section
            ref={materialArea}
            data-ready={materialReady}
            className="material text-white"
          >
            <div className="wrap">
              <small>03　Materialidad</small>
              <h2>
                La arquitectura
                <br />
                también <em>se siente.</em>
              </h2>
              <p>
                Elegimos cada material por su textura, por cómo resiste el clima
                y por los cuidados que necesitará con los años.
              </p>
            </div>
          </section>
          <Process />
          <section className="trust wrap">
            <div>
              <small>El estudio / Nuestro compromiso</small>
              <h2>
                La tranquilidad de construir <em>con claridad.</em>
              </h2>
              {[
                [
                  "M2 17L12 6l10 11M6 14v7h12v-7M12 3v18",
                  "Acompañamiento cercano",
                  "Revisamos contigo los avances, las decisiones pendientes y el siguiente paso.",
                ],
                [
                  "M2 17q6-8 12-2t8-1M2 21q6-8 12-2t8-1M12 10a4 4 0 1 0-1 0Z",
                  "Diseño a tu medida",
                  "Partimos de tus prioridades, desde un rincón tranquilo para trabajar hasta una cocina donde reunirse.",
                ],
                [
                  "M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5",
                  "Decisiones conscientes",
                  "Comparamos el costo inicial, la vida útil y el mantenimiento de cada alternativa antes de que elijas.",
                ],
              ].map(([path, title, body]) => (
                <div className="promise" key={title}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    aria-hidden
                  >
                    <path d={path} />
                  </svg>
                  <div>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </div>
                </div>
              ))}
            </div>
            <img
              loading="lazy"
              src="/plano.webp"
              alt="Estudio de la fachada y el terreno de Casa Acantilado"
            />
            <div className="team">
              <small>Nuestro equipo</small>
              <p>
                Arquitectura, interiorismo y coordinación de obra trabajan
                juntos desde el primer plano. Así, cada decisión de diseño llega
                a quienes la ejecutan.
              </p>
            </div>
          </section>
          <section className="wrap guidance" aria-labelledby="faq-title">
            <div className="guidance-copy">
              <small>05　Antes de empezar</small>
              <h2 id="faq-title">
                Preguntas <em>frecuentes.</em>
              </h2>
              <p>
                ¿Ya tienes un terreno? Podemos revisar cómo aprovecharlo. Si aún
                estás comparando opciones, conversemos antes de que elijas.
              </p>
              <a
                href="#contacto"
                onClick={() =>
                  suggest(
                    "Quisiera evaluar un terreno antes de definir mi proyecto.",
                  )
                }
              >
                Consultar por un terreno ↗
              </a>
            </div>
            <div className="questions">
              {questions.map(([question, answer]) => (
                <details key={question}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </section>
          <Contact formRef={contact}>
            <Brand />
          </Contact>
          <dialog
            className="reader"
            ref={dialog}
            onCancel={(event) => {
              if (event.target !== event.currentTarget) return;
              event.preventDefault();
              history.back();
            }}
            aria-label={projects[detail][1]}
          >
            <Story
              key={detail}
              index={detail}
              close={() => history.back()}
              consult={() => {
                ask(projects[detail][1], projects[detail][3]);
                dialog.current?.addEventListener(
                  "close",
                  () => {
                    requestAnimationFrame(() => {
                      location.hash = "contacto";
                      document.getElementById("contacto")?.scrollIntoView();
                    });
                  },
                  { once: true },
                );
                history.back();
              }}
              next={next}
            />
          </dialog>
        </main>
      </LazyMotion>
    </MotionConfig>
  );
}
