import "../../full-fonts";
import { notFound } from "next/navigation";
import { slugs, projects } from "../../projects";
import { Story } from "../../story";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  return {
    title:
      projects[slugs.indexOf((await params).slug)]?.[1] +
      " · Vértice Arquitectura",
  };
}
export default async function Page({ params }: Props) {
  const i = slugs.indexOf((await params).slug);
  if (i < 0) notFound();
  return (
    <main>
      <Story index={i} />
    </main>
  );
}
