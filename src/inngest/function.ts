import Sandbox from "@e2b/code-interpreter";
import { inngest } from "./client";
import { prisma } from "@/utils/db";
import { MessageRole, MessageType } from "@/generated/prisma/enums";
import {
  createAgent,
  createNetwork,
  createState,
  createTool,
  openai,
} from "@inngest/agent-kit";
import { env } from "@/env";
import { FRAGMENT_TITLE_PROMPT, PROMPT, RESPONSE_PROMPT } from "@/lib/prompt";
import { z } from "zod";
import {
  type CodeAgentState,
  agentOutputText,
  captureTaskSummary,
  connectSandbox,
} from "./utils";

export const processTask = inngest.createFunction(
  { id: "process-task", triggers: { event: "app/task.created" } },
  async ({ event, step }) => {
    const result = await step.run("handle-task", async () => {
      return { processed: true, id: event.data.id };
    });

    await step.sleep("pause", "1s");

    return { message: `Task ${event.data.id} complete`, result };
  }
);

export const codeAgentFunction = inngest.createFunction(
  {
    id: "code-agent",
    triggers: { event: "code-agent/run" },
  },
  async ({ event, step }) => {
    const sandboxId = await step.run("get-sandbox-id", async () => {
      const sandbox = await Sandbox.create({
        template: "xjfl1cm6daw8xck0rk7c",
        network: {
          allowPublicTraffic: true,
        },
      });
      return sandbox.sandboxId;
    });

    const previousMessages = await step.run(
      "get-previous-messages",
      async () => {
        const msg = await prisma.messages.findMany({
          where: {
            projectId: event.data.projectId,
          },
          orderBy: {
            createdAt: "asc",
          },
        });
        return msg.map((m) => ({
          type: "text" as const,
          role:
            m.role === MessageRole.ASSISANT
              ? ("assistant" as const)
              : ("user" as const),
          content: m.content,
        }));
      }
    );

    const state = createState<CodeAgentState>(
      {
        sandboxId,
        summary: "",
        files: {},
      },
      {
        messages: previousMessages,
      }
    );

    const llmModel = openai({
      model: "google/gemini-2.5-flash",
      apiKey: env.GOOGLE_API_KEY,
      baseUrl: "https://rapidrouter.ai/api/v1/",
      defaultParameters: {
        temperature: 0,
        max_completion_tokens: 8192,
      },
    });

    const codingAgent = createAgent<CodeAgentState>({
      name: "code-agent",
      description: "An expert coding agent",
      system: PROMPT,
      model: llmModel,
      tools: [
        createTool({
          name: "terminal",
          description: "Use terminal to run commands",
          parameters: z.object({ command: z.string() }),
          handler: async ({ command }, { step: toolStep, network }) => {
            return toolStep?.run(`Terminal - ${command}`, async () => {
              const buffer = { stdout: "", stderr: "" };
              try {
                const sandbox = await connectSandbox(
                  network.state.data.sandboxId
                );
                const result = await sandbox.commands.run(command, {
                  onStdout(data) {
                    buffer.stdout += data;
                  },
                  onStderr(data) {
                    buffer.stderr += data;
                  },
                });
                return result.stdout;
              } catch (error) {
                return `Command failed: ${error}\nstdout: ${buffer.stdout}\nstderr: ${buffer.stderr}`;
              }
            });
          },
        }),
        createTool({
          name: "create_or_update_file",
          description:
            "Create or update a file in the sandbox. Call this tool once per file with a relative path and full file contents.",
          parameters: z.object({
            path: z.string().describe("relative path e.g app/page.tsx"),
            content: z.string().describe("full file contents"),
          }),
          handler: async ({ path, content }, { step: toolStep, network }) => {
            const result = await toolStep?.run(
              `create or update file-${path}`,
              async () => {
                try {
                  const sandbox = await connectSandbox(
                    network.state.data.sandboxId
                  );
                  await sandbox.files.write(path, content);
                  return {
                    ok: true as const,
                    files: {
                      ...network.state.data.files,
                      [path]: content,
                    },
                  };
                } catch (error) {
                  return {
                    ok: false as const,
                    message: `Failed to create or update file ${path}: ${String(error)}`,
                  };
                }
              }
            );

            if (result?.ok) {
              network.state.data.files = result.files;
              return `File ${path} updated`;
            }

            return result?.message ?? `Failed to create or update file ${path}`;
          },
        }),
        createTool({
          name: "read_file",
          description: "Read one or more files in the sandbox.",
          parameters: z.object({
            files: z.array(z.string()),
          }),
          handler: async ({ files }, { step: toolStep, network }) => {
            return toolStep?.run(`read file-${files.join(", ")}`, async () => {
              try {
                const sandbox = await connectSandbox(
                  network.state.data.sandboxId
                );
                const contents = [];
                for (const file of files) {
                  contents.push({
                    path: file,
                    content: await sandbox.files.read(file),
                  });
                }
                return JSON.stringify(contents);
              } catch (error) {
                return `Failed to read files (${files.join(", ")}): ${String(error)}`;
              }
            });
          },
        }),
      ],
      lifecycle: {
        onResponse: async ({ result, network }) => {
          captureTaskSummary(result, network);
          return result;
        },
      },
    });

    const network = createNetwork<CodeAgentState>({
      name: "code-agent-network",
      agents: [codingAgent],
      maxIter: 15,
      router: ({ network }) =>
        network.state.data.summary ? undefined : codingAgent,
    });

    const result = await network.run(event.data.value, { state });
    const { summary, files } = result.state.data;
    const makeTextAgent = (name: string, system: string) =>
      createAgent({ name, system, model: llmModel });
    const fragmentTitleAgent = makeTextAgent(
      "fragment-title-generator",
      FRAGMENT_TITLE_PROMPT
    );
    const responseGenerator = makeTextAgent("response-agent", RESPONSE_PROMPT);

    const [{ output: fragmentOutput }, { output: responseOutput }] =
      await Promise.all([
        fragmentTitleAgent.run(summary, { step }),
        responseGenerator.run(summary, { step }),
      ]);

    const fragmentTitle = agentOutputText(fragmentOutput, "Untitled");
    const responseText = agentOutputText(responseOutput, "Here you go");
    const isError = !summary || Object.keys(files).length === 0;

    const sandboxUrl = await step.run("get-sandboxUrl", async () => {
      const sandbox = await connectSandbox(sandboxId);
      return `https://${sandbox.getHost(3000)}`;
    });

    await step.run("save-result", async () => {
      if (isError) {
        return prisma.messages.create({
          data: {
            projectId: event.data.projectId,
            content: "Something went wrong. Please try again.",
            role: MessageRole.ASSISANT,
            type: MessageType.ERROR,
          },
        });
      }

      return prisma.messages.create({
        data: {
          projectId: event.data.projectId,
          content: responseText,
          role: MessageRole.ASSISANT,
          type: MessageType.RESULT,
          fragment: {
            create: {
              sandboxUrl,
              title: fragmentTitle,
              file: files,
            },
          },
        },
      });
    });

    return {
      url: sandboxUrl,
      title: fragmentTitle,
      files,
      summary,
    };
  }
);
