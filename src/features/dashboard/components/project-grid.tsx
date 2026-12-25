"use client";

import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { ArrowUpRight, FolderKanban } from "lucide-react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetProject } from "@/features/projects/hooks/porjects";

export function ProjectGrid() {
  const { data: projects, isLoading, isError, error } = useGetProject();

  return (
    <section className="flex w-full flex-col gap-4 text-left">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Your projects
        </h2>
        {projects && projects.length > 0 ? (
          <span className="text-xs text-muted-foreground">
            {projects.length} {projects.length === 1 ? "project" : "projects"}
          </span>
        ) : null}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Card key={index} size="sm" className="bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
            </Card>
          ))}
        </div>
      ) : isError ? (
        <Card size="sm" className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-sm">Could not load projects</CardTitle>
            <CardDescription>
              {error instanceof Error
                ? error.message
                : "Please try refreshing the page."}
            </CardDescription>
          </CardHeader>
        </Card>
      ) : !projects || projects.length === 0 ? (
        <Card size="sm" className="bg-card/50 backdrop-blur-sm">
          <CardHeader className="items-center text-center">
            <FolderKanban className="mb-1 size-5 text-muted-foreground" />
            <CardTitle className="text-sm">No projects yet</CardTitle>
            <CardDescription>
              Submit a prompt above to create your first project.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="group block rounded-[min(var(--radius-4xl),24px)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Card
                size="sm"
                className="h-full bg-card/50 backdrop-blur-sm transition-colors hover:bg-card/80"
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="truncate text-sm">
                      {project.name}
                    </CardTitle>
                    <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                  </div>
                  <CardDescription className="text-xs">
                    Updated{" "}
                    {formatDistanceToNow(new Date(project.updatedAt), {
                      addSuffix: true,
                    })}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
