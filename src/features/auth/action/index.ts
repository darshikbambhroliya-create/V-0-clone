"use server";

import {  ApiResponse, AppError, type ActionResult } from "@/lib/api-response";
import { prisma } from "@/utils/db";
import type { User } from "@/generated/prisma/client";
import { auth, currentUser } from "@clerk/nextjs/server";

export async function onBoardUser(): Promise<ActionResult<User>> {
  try {
    const { userId } = await auth();
    if (!userId) {
      throw new AppError("Unauthorized", 401, "UNAUTHORIZED");
    }

    const clerkUser = await currentUser();
    if (!clerkUser) {
      throw new AppError("Clerk user not found", 404, "USER_NOT_FOUND");
    }

    const email =
      clerkUser.primaryEmailAddress?.emailAddress ??
      clerkUser.emailAddresses[0]?.emailAddress ??
      null;

    if (!email) {
      throw new AppError(
        "No email address found for this user",
        400,
        "EMAIL_REQUIRED"
      );
    }

    const name =
      clerkUser.fullName ??
      ([clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
        null);

    const user = await prisma.user.upsert({
      where: {
        ClerkId: clerkUser.id,
      },
      create: {
        ClerkId: clerkUser.id,
        email,
        firstName: clerkUser.firstName,
        lastName: clerkUser.lastName,
        name,
        imgUrl: clerkUser.imageUrl,
      },
      update: {
        email,
        firstName: clerkUser.firstName,
        lastName: clerkUser.lastName,
        name,
        imgUrl: clerkUser.imageUrl,
      },
    });

    return ApiResponse.success(user, "User synced successfully", 200);
  } catch (error) {
    return ApiResponse.error(error, "Failed to onboard user", 500);
  }
}
export async function getCurrentUser(){
    try {
        const user = await currentUser()
        if(!user){
         throw new AppError("Unauthorized", 401, "UNAUTHORIZED");
        }
        const dbUser = await prisma.user.findUnique({
            where:{
                ClerkId:user.id
            },
            select:{
                id:true,
                email:true,
                name:true,
                imgUrl:true,
                ClerkId:true
            }
        })
        return ApiResponse.success(dbUser,"User Fetched",200)
    } catch (error) {
   return ApiResponse.error(error,"failed to fetch user",500)     
    }
}