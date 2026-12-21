import { createFileRoute } from "@tanstack/react-router";

import { SchoolAccessPage } from "@/components/branding/SchoolAccessPage";

export const Route = createFileRoute("/e/$slug")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Acceso de escuela · Simulador PMP®" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Acceso al simulador PMP® para alumnos y equipo de la escuela." },
      { property: "og:title", content: "Acceso de escuela · Simulador PMP®" },
      { property: "og:description", content: "Acceso al simulador PMP® para alumnos y equipo de la escuela." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SchoolAccessRoute,
});

function SchoolAccessRoute() {
  const { slug } = Route.useParams();
  return <SchoolAccessPage lookup={{ slug }} />;
}
