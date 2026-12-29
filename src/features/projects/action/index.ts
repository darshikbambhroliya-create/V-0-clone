"use server";

import { getCurrentUser } from "@/features/auth/action";
import { MessageRole, MessageType } from "@/generated/prisma/enums";
import { inngest } from "@/inngest/client";
import { ApiResponse, AppError } from "@/lib/api-response";
import { prisma } from "@/utils/db";
import { generateSlug } from "random-word-slugs";

export const createProject = async (value: string) => {
  try {
    const UserData = await getCurrentUser();
    if (!UserData.success || !UserData.data) {
      throw new AppError("Unauthorized", 401, "UNAUTHORIZED");
    }

    const project = await prisma.projects.create({
      data: {
        name: generateSlug(2, { format: "kebab" }),
        userId: UserData.data.id,
        messages: {
          create: {
            content: value,
            role: MessageRole.USER,
            type: MessageType.RESULT,
          },
        },
      },
    });

    await inngest.send({
      name:"code-agent/run",
      data:{
        value,
        projectId:project.id
      }
    })
    return ApiResponse.success(project, "Project created successfully", 201);
  } catch (error) {
    return ApiResponse.error(error, "Internal error", 500);
  }
};

export const getProjectById = async (id: string) => {
  try {
    const UserData = await getCurrentUser();
    if (!UserData.success || !UserData.data) {
      throw new AppError("Unauthorized", 401, "UNAUTHORIZED");
    }

    const proj = await prisma.projects.findUnique({
      where: {
        id,
        userId: UserData.data.id,
      },
      include: {
        messages: true,
      },
    });

    if (!proj) {
      throw new AppError("Project not found", 404, "PROJECT_NOT_FOUND");
    }

    return ApiResponse.success(proj, "Project fetched successfully", 200);
  } catch (error) {
    return ApiResponse.error(error, "Something went wrong", 500);
  }
};
export const getAllProjects = async()=>{

try {
    const UserData = await getCurrentUser();
    if (!UserData.success || !UserData.data) {
      throw new AppError("Unauthorized", 401, "UNAUTHORIZED");
    }

    const project = await prisma.projects.findMany({
      where:{
        userId:UserData.data.id
      },
      orderBy:{
        createdAt:"desc"
      }
    });
    return ApiResponse.success(project, "Project fetched successfully", 200);
  } catch (error) {
    return ApiResponse.error(error, "Internal error", 500);
  }
};


