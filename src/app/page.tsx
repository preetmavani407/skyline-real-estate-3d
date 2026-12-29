import { getProjects } from "@/lib/data/repository";
import { HomeClient } from "@/components/home/home-client";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { projects } = await getProjects();
  return <HomeClient projects={projects} />;
}
