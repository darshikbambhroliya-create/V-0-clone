"use client";

import { useState } from "react";
import Link from "next/link";
import { Code, CrownIcon, ExternalLinkIcon, EyeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ProjectFragment } from "@/lib/types";
import MessageContainer from "./MessageContainer";
import ProjectHeader from "./projectheader";

export type { ProjectFragment };

function FragmentPreview({ data }: { data: ProjectFragment }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b bg-muted/40 px-3 py-1.5">
        <span className="truncate text-xs text-muted-foreground">
          {data.sandboxUrl}
        </span>
        <a
          href={data.sandboxUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          Open <ExternalLinkIcon className="size-3" />
        </a>
      </div>
      <iframe
        src={data.sandboxUrl}
        title={data.title}
        className="h-full w-full flex-1 border-0 bg-white"
        sandbox="allow-forms allow-scripts allow-same-origin"
      />
    </div>
  );
}

function FragmentCodeView({ files }: { files: Record<string, string> }) {
  const filePaths = Object.keys(files);
  const [selectedFile, setSelectedFile] = useState<string>(filePaths[0] ?? "");
  const activePath =
    files[selectedFile] !== undefined ? selectedFile : (filePaths[0] ?? "");

  return (
    <div className="flex h-full min-h-0">
      <div className="w-56 shrink-0 overflow-y-auto border-r bg-muted/20 p-2">
        {filePaths.map((filePath) => (
          <button
            key={filePath}
            type="button"
            onClick={() => setSelectedFile(filePath)}
            className={`w-full truncate rounded px-2 py-1.5 text-left text-xs ${
              activePath === filePath
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted"
            }`}
          >
            {filePath}
          </button>
        ))}
      </div>
      <pre className="min-w-0 flex-1 overflow-auto bg-background p-4 font-mono text-xs">
        <code>{files[activePath] ?? ""}</code>
      </pre>
    </div>
  );
}

export function ProjectView({ projectId }: { projectId: string }) {
  const [activeFragment, setActiveFragment] = useState<ProjectFragment | null>(
    null
  );
  const [tabState, setTabState] = useState<"preview" | "code">("preview");

  return (
    <div className="h-screen">
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel
          defaultSize={28}
          minSize={20}
          className="flex min-h-0 flex-col"
        >
          <ProjectHeader projectId={projectId} />
          <MessageContainer
            projectId={projectId}
            activeFragment={activeFragment}
            setActiveFragment={setActiveFragment}
          />
        </ResizablePanel>

        <ResizableHandle withHandle />

        <ResizablePanel defaultSize={72} minSize={45} className="min-w-0">
          <Tabs
            className="flex h-full flex-col"
            defaultValue="preview"
            value={tabState}
            onValueChange={(value) => setTabState(value as "preview" | "code")}
          >
            <div className="flex w-full items-center gap-x-2 border-b p-2">
              <TabsList className="h-8 rounded-md border p-0">
                <TabsTrigger
                  value="preview"
                  className="flex items-center gap-x-2 rounded-md px-3"
                >
                  <EyeIcon className="size-4" />
                  <span>Demo</span>
                </TabsTrigger>
                <TabsTrigger
                  value="code"
                  className="flex items-center gap-x-2 rounded-md px-3"
                >
                  <Code className="size-4" />
                  <span>Code</span>
                </TabsTrigger>
              </TabsList>

              <div className="ml-auto flex items-center gap-x-2">
                <Button asChild size="sm" variant="outline">
                  <Link href="/">
                    <CrownIcon className="mr-2 size-4" />
                    Upgrade
                  </Link>
                </Button>
              </div>
            </div>

            <TabsContent
              value="preview"
              className="mt-0 min-h-0 flex-1 overflow-hidden data-[state=inactive]:hidden"
            >
              {activeFragment ? (
                <FragmentPreview data={activeFragment} />
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                  Select a fragment to preview
                </div>
              )}
            </TabsContent>

            <TabsContent
              value="code"
              className="mt-0 min-h-0 flex-1 overflow-hidden data-[state=inactive]:hidden"
            >
              {activeFragment?.files &&
              Object.keys(activeFragment.files).length > 0 ? (
                <FragmentCodeView files={activeFragment.files} />
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                  Select a fragment to view code
                </div>
              )}
            </TabsContent>
          </Tabs>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
