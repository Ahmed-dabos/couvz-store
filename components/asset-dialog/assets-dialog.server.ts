"use server";

import {
  and,
  count,
  eq,
  inArray,
  isNull,
  like,
  or,
  type SQL,
} from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cache } from "react";
import { getAuthenticatedContext } from "@/actions/auth.actions";
import { db } from "@/db";
import { mediaAssets, mediaFolders } from "@/db/schema";
import { generateSlug } from "./asset-dialog.libs";

export const getMediaAssets = cache(
  async (options?: {
    folderId?: string;
    search?: string;
    filterType?: string;
    sortBy?: string;
    limit?: number;
    offset?: number;
  }) => {
    await getAuthenticatedContext();

    try {
      const conditions: SQL[] = [isNull(mediaAssets.deletedAt)];

      if (options?.folderId !== undefined) {
        if (options.folderId === null) {
          conditions.push(isNull(mediaAssets.folderId));
        } else {
          conditions.push(eq(mediaAssets.folderId, options.folderId));
        }
      }

      if (options?.search) {
        conditions.push(like(mediaAssets.name, `%${options.search}%`));
      }

      if (options?.filterType && options.filterType !== "all") {
        const mimeTypes = getMimeTypesForFilter(options.filterType);
        conditions.push(inArray(mediaAssets.mimeType, mimeTypes));
      }

      const assets = await db.query.mediaAssets.findMany({
        where: and(...conditions),
        limit: options?.limit,
        offset: options?.offset,
      });

      return assets;
    } catch (error) {
      console.error("Error fetching media assets:", error);
      throw new Error("Failed to fetch media assets");
    }
  }
);

export async function getMediaFolders(parentFolderId?: string) {
  try {
    const conditions: SQL[] = [];

    if (parentFolderId !== undefined) {
      if (parentFolderId === null) {
        conditions.push(isNull(mediaFolders.parentFolderId));
      } else {
        conditions.push(eq(mediaFolders.parentFolderId, parentFolderId));
      }
    }

    const folders = await db
      .select({
        id: mediaFolders.id,
        name: mediaFolders.name,
        slug: mediaFolders.slug,
        description: mediaFolders.description,
        parentFolderId: mediaFolders.parentFolderId,
        createdAt: mediaFolders.createdAt,
        updatedAt: mediaFolders.updatedAt,
        mediaAssetsCount: count(mediaAssets.id),
      })
      .from(mediaFolders)
      .leftJoin(mediaAssets, eq(mediaFolders.id, mediaAssets.folderId))
      .where(and(...conditions))
      .groupBy(mediaFolders.id);

    return folders;
  } catch (error) {
    console.error("Error fetching media folders:", error);
    throw new Error("Failed to fetch media folders");
  }
}

export async function createMediaFolder({
  data,
}: {
  data: {
    name: string;
    description?: string;
    parentFolderId?: string;
  };
}) {
  try {
    await getAuthenticatedContext();
    const slug = generateSlug(data.name);

    const [folder] = await db
      .insert(mediaFolders)
      .values({
        name: data.name,
        slug,
        description: data.description,
        parentFolderId: data.parentFolderId,
      })
      .returning();

    revalidatePath("/dashboard");
    return folder;
  } catch (error) {
    console.error("Error creating media folder:", error);
    throw new Error("Failed to create media folder");
  }
}

export async function updateMediaFolder({
  folderId,
  data,
}: {
  folderId: string;
  data: { name?: string; description?: string };
}) {
  try {
    await getAuthenticatedContext();
    const updateData: any = {};

    if (data.name) {
      updateData.name = data.name;
      updateData.slug = generateSlug(data.name);
    }

    if (data.description !== undefined) {
      updateData.description = data.description;
    }

    const [folder] = await db
      .update(mediaFolders)
      .set(updateData)
      .where(and(eq(mediaFolders.id, folderId)))
      .returning();

    if (!folder) {
      throw new Error("Folder not found");
    }

    revalidatePath("/dashboard");
    return folder;
  } catch (error) {
    console.error("Error updating media folder:", error);
    throw new Error("Failed to update media folder");
  }
}

export async function deleteMediaFolder({ folderId }: { folderId: string }) {
  try {
    await getAuthenticatedContext();
    // First, move all assets in this folder to root (null folder_id)
    await db
      .update(mediaAssets)
      .set({ folderId: null })
      .where(and(eq(mediaAssets.folderId, folderId)));

    // Then delete the folder
    await db.delete(mediaFolders).where(eq(mediaFolders.id, folderId));

    revalidatePath("/dashboard");
    return true;
  } catch (error) {
    console.error("Error deleting media folder:", error);
    throw new Error("Failed to delete media folder");
  }
}

export async function deleteMediaAsset({ assetId }: { assetId: string }) {
  await getAuthenticatedContext();

  try {
    await db
      .update(mediaAssets)
      .set({ deletedAt: new Date().toISOString() })
      .where(eq(mediaAssets.id, assetId));

    revalidatePath("/dashboard");
    return true;
  } catch (error) {
    console.error("Error deleting media asset:", error);
    throw new Error("Failed to delete media asset");
  }
}

export async function moveMediaAssets({
  assetIds,
  folderId,
}: {
  assetIds: string[];
  folderId: string | null;
}) {
  await getAuthenticatedContext();

  try {
    await db
      .update(mediaAssets)
      .set({ folderId })
      .where(and(or(...assetIds.map((id) => eq(mediaAssets.id, id)))));

    revalidatePath("/dashboard");
    return true;
  } catch (error) {
    console.error("Error moving media assets:", error);
    throw new Error("Failed to move media assets");
  }
}

function getMimeTypesForFilter(filterType: string): string[] {
  switch (filterType) {
    case "image":
      return [
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp",
        "image/svg+xml",
      ];
    case "video":
      return ["video/mp4", "video/webm", "video/ogg", "video/quicktime"];
    case "audio":
      return ["audio/mpeg", "audio/wav", "audio/ogg", "audio/mp4"];
    case "document":
      return [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ];
    default:
      return [];
  }
}

export async function createMediaAsset({
  data,
}: {
  data: {
    name: string;
    originalName: string;
    description?: string;
    altText?: string;
    filePath: string;
    fileUrl: string;
    bucketName: string;
    fileSize: number;
    mimeType: string;
    fileExtension: string;
    metadata?: any;
    folderId?: string;
  };
}) {
  await getAuthenticatedContext();

  try {
    const [asset] = await db
      .insert(mediaAssets)
      .values({
        folderId: data.folderId,
        name: data.name,
        originalName: data.originalName,
        description: data.description,
        altText: data.altText,
        filePath: data.filePath,
        fileUrl: data.fileUrl,
        bucketName: data.bucketName,
        fileSize: data.fileSize.toString(),
        mimeType: data.mimeType,
        fileExtension: data.fileExtension,
        metadata: data.metadata,
      })
      .returning();

    return asset;
  } catch (error) {
    console.error("Error creating media asset:", error);
    throw new Error("Failed to create media asset");
  }
}
