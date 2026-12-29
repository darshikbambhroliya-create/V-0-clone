"use server";

import { getCurrentUser } from "@/features/auth/action";
import { MessageRole, MessageType } from "@/generated/prisma/enums";
import { inngest } from "@/inngest/client";
import { ApiResponse, AppError } from "@/lib/api-response";
import { prisma } from "@/utils/db";

export async function createMessages(value: string, projectId: string) {
  try {
    const user = await getCurrentUser();
    if (!user.success || !user.data) {
      throw new AppError("Unauthorized", 401, "UNAUTHORIZED");
    }

    const project = await prisma.projects.findUnique({
      where: {
        id: projectId,
        userId: user.data.id,
      },
    });

    if (!project) {
      throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
    }

    const newMessage = await prisma.messages.create({
      data: {
        projectId,
        content: value,
        role: MessageRole.USER,
        type: MessageType.RESULT,
      },
    });

    await inngest.send({
      name: "code-agent/run",
      data: {
        value,
        projectId,
      },
    });

    return ApiResponse.success(newMessage, "Message created successfully", 201);
  } catch (error) {
    return ApiResponse.error(error, "Failed to create message", 500);
  }
}

export async function getMessages(projectId: string) {
  try {
    const user = await getCurrentUser();
    if (!user.success || !user.data) {
      throw new AppError("Unauthorized", 401, "UNAUTHORIZED");
    }

    const project = await prisma.projects.findUnique({
      where: {
        id: projectId,
        userId: user.data.id,
      },
    });

    if (!project) {
      throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
    }

    const allMessages = await prisma.messages.findMany({
      where: {
        projectId,
      },
      orderBy: {
        createdAt: "asc",
      },
      include: {
        fragment: true,
      },
    });

    return ApiResponse.success(
      allMessages,
      "Messages fetched successfully",
      200
    );
  } catch (error) {
    return ApiResponse.error(error, "Failed to fetch messages", 500);
  }
}

export async function GetProjectById(projectId: string) {
  try {
    const user = await getCurrentUser();
    if (!user.success || !user.data) {
      throw new AppError("Unauthorized", 401, "UNAUTHORIZED");
    }

    const project = await prisma.projects.findUnique({
      where: {
        id: projectId,
        userId: user.data.id,
      },
      include: {
        messages: {
          orderBy: {
            createdAt: "asc",
          },
          include: {
            fragment: true,
          },
        },
      },
    });

    if (!project) {
      throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
    }

    return ApiResponse.success(project, "Project fetched successfully", 200);
  } catch (error) {
    return ApiResponse.error(error, "Failed to fetch project", 500);
  }
}
