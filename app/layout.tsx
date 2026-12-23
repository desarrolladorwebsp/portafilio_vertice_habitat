import "./fonts.css";
import "./globals.css";
import "./contact.css";
import "./viewer.css";
import "./experience.css";
import "./v4.css";
export const metadata = {
  title: "Vértice Arquitectura — Estudio de arquitectura en Chile",
  description:
    "Estudio de arquitectura, interiorismo y desarrollo de proyectos en Chile.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
