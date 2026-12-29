import { Suspense } from "react";
import { Spinner } from "@/components/ui/spinner";
import { ProjectView } from "@/features/messages/projects/components/projectview";

async function ProjectViewLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProjectView projectId={id} />;
}

export default function ProjectIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center">
          <Spinner className="size-6" />
        </div>
      }
    >
      <ProjectViewLoader params={params} />
    </Suspense>
  );
}
