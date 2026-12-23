import { Vector3, OrthographicCamera } from "three";
import { animate, useReducedMotion } from "motion/react";
import { useState, useEffect } from "react";

type Box = [number, number, number, number, number, number];
const models: Box[][] = [
  [
    [0, 0, 0, 6, 0.12, 3.6],
    [0.6, 0.81, 0, 4.4, 1.5, 2.8],
    [0, 1.65, 0, 6, 0.18, 3.5],
    ...Array.from({ length: 9 }, (_, i): Box => [
      2.6 - i * 0.18,
      0.8,
      1.48,
      0.07,
      1.5,
      0.18,
    ]),
    [-2.7, 0.8, 1.4, 0.08, 1.5, 0.08],
    [-0.5, 2.28, -0.2, 4.65, 1.1, 2.8],
    [-0.5, 2.9, -0.2, 5.15, 0.15, 3.15],
    ...Array.from({ length: 7 }, (_, i): Box => [
      -2.52 + i * 0.34,
      2.28,
      1.24,
      0.065,
      1.1,
      0.12,
    ]),
  ],
  [
    [0, 0, 0, 5, 0.1, 4],
    [-2.45, 1, 0, 0.1, 2, 4],
    [0, 1, -1.95, 5, 2, 0.1],
    [-1.65, 0.32, -0.65, 1.4, 0.6, 2.3],
    [-2.19, 0.82, -0.65, 0.32, 0.4, 2.3],
    [1, 0.4, 0.3, 0.5, 0.75, 0.5],
    [1, 0.81, 0.3, 1.7, 0.1, 1.5],
    [1, 0.45, 1.4, 0.86, 0.9, 0.5],
    [1, 1.1, 1.61, 0.86, 0.5, 0.08],
    [1, 1.86, 0.25, 0.65, 0.22, 0.65],
  ],
  [
    [0, 0, 0, 6, 0.12, 4],
    [0.1, 0.4, 0, 4.5, 0.7, 2.8],
    [0.8, 1.1, -0.4, 3, 0.7, 2],
    [1.45, 1.88, -0.65, 1.7, 0.84, 1.5],
  ],
];
export default function Model({
  index,
  active,
}: {
  index: number;
  active: boolean;
}) {
  const [angle, set] = useState(0.68);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const control = animate(
      angle,
      active ? (index === 0 ? 0.38 : 1.19) : 0.68,
      {
        duration: 0.48,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: set,
      },
    );
    return () => control.stop();
  }, [active, reduced]);
  const lift = (angle - 0.68) / (index === 0 ? -0.3 : 0.51);
  const cam = new OrthographicCamera(-4, 4, 3, -3, 0.1, 100);
  cam.position.set(10 * Math.sin(angle), 5, 10 * Math.cos(angle));
  cam.lookAt(0, 1.2, 0);
  cam.updateMatrixWorld();
  const faces = models[index]
    .flatMap(([x, y, z, w, h, d]) => {
      const points = Array.from({ length: 8 }, (_, i) =>
        new Vector3(
          x + (i & 1 ? w : -w) / 2,
          y +
            (index === 0 && y > 1.7
              ? 0.52 * lift
              : index === 2
                ? y * 0.44 * lift
                : index === 1 && x === 1
                  ? 0.22 * lift
                  : 0) +
            (i & 2 ? h : -h) / 2,
          z + (i & 4 ? d : -d) / 2,
        ).project(cam),
      );
      return [
        [1, 3, 7, 5],
        [4, 5, 7, 6],
        [2, 3, 7, 6],
      ].map((face, i) => ({
        fill: ["#d7c7b4", "#eee6dc", "#fffdf7"][i],
        level: y,
        depth: face.reduce((s, j) => s + points[j].z, 0),
        p: face
          .map((j) =>
            [50 + points[j].x * 50, 37 - points[j].y * 37]
              .map((v) => v.toFixed(2))
              .join(","),
          )
          .join(" "),
      }));
    })
    .sort((a, b) => (index === 1 ? 0 : a.level - b.level) || b.depth - a.depth);
  return (
    <svg aria-hidden viewBox="0 0 100 74" stroke="#65584e" strokeWidth=".55">
      {faces.map(({ p, fill }, i) => (
        <polygon key={i} strokeLinejoin="round" points={p} fill={fill} />
      ))}
    </svg>
  );
}
