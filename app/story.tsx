"use client";
import { useState, useRef } from "react";
import { projects, slugs, wide } from "./projects";
const stories = [
  [
    "Abrir la casa al Pacífico sin perder privacidad en los dormitorios.",
    "La familia disfruta del horizonte desde el estar y cuenta con espacios de descanso más protegidos.",
  ],
  [
    "Acercarse al lago sin despejar la ribera para construir.",
    "Desde el interior se ve el agua entre los árboles y la vegetación continúa bajo la casa.",
  ],
  [
    "Dar luz natural a las oficinas y facilitar los encuentros entre equipos.",
    "Los recorridos comunes permiten conversar sin interrumpir las zonas de concentración.",
  ],
  [
    "Crear un ambiente íntimo sin perder la vista al mar ni aislar la barra.",
    "Los comensales pueden elegir entre la conversación en la barra y una mesa tranquila junto a la ventana.",
  ],
];
const materials = [
  [
    "Hormigón y cedro",
    "La sombra del voladizo protege el estar. Las lamas verticales dejan pasar la luz del poniente sin exponer los dormitorios.",
  ],
  [
    "Madera carbonizada",
    "Las tablas negras recogen el tono de los troncos mojados. Al interior, la madera clara devuelve la luz que entra desde el lago.",
  ],
  [
    "Ladrillo y bronce",
    "La profundidad de los vanos cambia el dibujo de las sombras. Desde cada puesto de trabajo se alcanza a ver la copa del árbol.",
  ],
  [
    "Roble y latón",
    "Las lámparas dibujan pequeñas islas de luz sobre la barra. Su acabado satinado suaviza los reflejos del atardecer.",
  ],
];
const plans = [
  [
    "M12 20H350V134H12Z M108 20V91H159V20 M206 20V78H350 M280 20V78 M12 110H190 M199 112H350V161H199Z",
    "Estar · Dormitorios · Terraza",
  ],
  [
    "M18 32H334V125H18Z M88 32V125 M135 32V86H209V32 M245 32V125 M18 125V150H334V125 M44 32V16H72V32",
    "Habitaciones · Salón · Mirador",
  ],
  [
    "M40 8H320V170H40Z M109 49H250V130H109Z M40 49H320 M40 130H320 M110 8V49 M249 8V49 M110 130V170 M249 130V170 M40 91H109 M250 91H320",
    "Oficinas · Patio · Galería",
  ],
  [
    "M18 22H333V154H18Z M18 67H333 M102 22V67 M234 22V67 M18 90H202V99H18 M282 67V154",
    "Cocina · Barra · Comedor",
  ],
];
export function Story({
  index,
  close,
  next,
  consult,
}: {
  index: number;
  close?: () => void;
  next?: (dir?: number) => void;
  consult?: () => void;
}) {
  const [key, title, place, type, size, year, body] = projects[index],
    j = (index + 1) % projects.length;
  const prev = (index + projects.length - 1) % projects.length;
  const photos = [
    [wide(key), title],
    ["/" + key + "-interior.webp", "Interior de " + title],
    ["/" + key + "-detalle.webp", materials[index][0]],
  ];
  const viewer = useRef<HTMLDialogElement>(null);
  const start = useRef<[number, number] | null>(null);
  const [photo, setPhoto] = useState(0);
  const move = (dir: number) =>
    setPhoto((n) => (n + dir + photos.length) % photos.length);
  const image = (n: number) => (
    <button
      type="button"
      className="zoom"
      aria-label={"Ampliar " + photos[n][1]}
      onClick={() => {
        setPhoto(n);
        viewer.current?.showModal();
      }}
    >
      <img
        alt={photos[n][1]}
        src={photos[n][0]}
        className={n === 0 ? "panorama" : ""}
        loading={n === 0 && !close ? "eager" : "lazy"}
      />
      <span aria-hidden>⤢</span>
    </button>
  );
  return (
    <article className="story">
      <a
        className="back"
        href="/#proyectos"
        onClick={(e) => {
          if (close) {
            e.preventDefault();
            close();
          }
        }}
      >
        ← Volver
      </a>
      {image(0)}
      <dialog
        ref={viewer}
        onCancel={(event) => event.stopPropagation()}
        aria-label={"Fotografías de " + title}
        className="viewer"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
        onTouchStart={(e) => {
          const t = e.touches[0];
          start.current =
            e.touches.length === 1 ? [t.clientX, t.clientY] : null;
        }}
        onTouchEnd={(e) => {
          if (!start.current) return;
          const t = e.changedTouches[0],
            dx = t.clientX - start.current[0];
          if (
            Math.abs(dx) > 50 &&
            Math.abs(dx) > Math.abs(t.clientY - start.current[1]) * 1.5
          )
            move(dx < 0 ? 1 : -1);
          start.current = null;
        }}
      >
        <button
          className="dismiss"
          aria-label="Cerrar galería"
          onClick={() => viewer.current?.close()}
        >
          ×
        </button>
        <img
          loading="lazy"
          key={photo}
          src={photos[photo][0]}
          alt={photos[photo][1]}
        />
        <div>
          <button aria-label="Foto anterior" onClick={() => move(-1)}>
            ←
          </button>
          <span aria-live="polite">
            {photos[photo][1]} · 0{photo + 1} / 03
          </span>
          <button aria-label="Foto siguiente" onClick={() => move(1)}>
            →
          </button>
        </div>
      </dialog>
      <div className="wrap">
        <section>
          <div>
            <small>
              {place} · {type}
            </small>
            <h1>{title}</h1>
            <small>
              {size} m²　/　{year}
            </small>
          </div>
          <div className="story-copy">
            <small>El desafío</small>
            <p>{stories[index][0]}</p>
            <small>La solución</small>
            <p>{body}</p>
          </div>
        </section>
        <div className="pair">
          {image(1)}
          {image(2)}
        </div>
        <section>
          <div>
            <small>Materialidad</small>
            <h2>{materials[index][0]}</h2>
            <p>{materials[index][1]}</p>
          </div>
          <figure>
            <svg
              viewBox="0 0 360 180"
              fill="none"
              stroke="currentColor"
              aria-label="Esquema conceptual de planta"
              role="img"
            >
              <path d={plans[index][0]} strokeWidth="2" />
              <path
                d="M4 3V177M356 3V177M0 6H360M0 174H360"
                strokeWidth=".5"
                strokeDasharray="4 3"
              />
              {index === 2 && <circle cx="178" cy="89" r="24" />}
              {index === 3 &&
                [45, 104, 163, 222].map((x) => (
                  <circle key={x} cx={x} cy="127" r="13" />
                ))}
            </svg>
            <figcaption>
              Planta conceptual · Sin escala
              <br />
              {plans[index][1]}
            </figcaption>
          </figure>
        </section>
        <div className="benefit">
          <small>El resultado</small>
          <p>{stories[index][1]}</p>
        </div>
        <div className="story-actions">
          <a
            href={"/obras/" + slugs[prev]}
            onClick={(e) => {
              if (next && !e.ctrlKey && !e.metaKey) {
                e.preventDefault();
                next(-1);
              }
            }}
          >
            ← Obra anterior
          </a>
          <a
            className="cta"
            href={"/?obra=" + slugs[index] + "#contacto"}
            onClick={(e) => {
              if (consult && !e.ctrlKey && !e.metaKey) {
                e.preventDefault();
                consult();
              }
            }}
          >
            Quiero un proyecto similar ↗
          </a>
        </div>
        <a
          className="following"
          href={"/obras/" + slugs[j]}
          onClick={(e) => {
            if (next && !e.metaKey && !e.ctrlKey) {
              e.preventDefault();
              next();
            }
          }}
        >
          <img loading="lazy" src={wide(projects[j][0])} alt="" />
          <div>
            <small>Siguiente obra</small>
            <h2>{projects[j][1]} ↗</h2>
          </div>
        </a>
      </div>
    </article>
  );
}
