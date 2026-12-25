import { GlassNavbar } from "@/features/dashboard/components/glass-navbar";
import { HomeBackground } from "@/features/dashboard/components/home-background";
import { ProjectGrid } from "@/features/dashboard/components/project-grid";
import { PromptInput } from "@/features/dashboard/components/prompt-input";

export default function HomePage() {
  return (
    <div className="relative flex min-h-screen flex-1 flex-col">
      <HomeBackground />
      <GlassNavbar />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-8 px-4 pt-28 pb-16 text-center">
        <div className="flex flex-col gap-3">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            What do you want to build?
          </h1>
          <p className="text-base text-muted-foreground">
            Describe your app idea and let chai0 turn it into a UI.
          </p>
        </div>
        <PromptInput />
        <ProjectGrid />
      </main>
    </div>
  );
}
