import { prisma } from "../lib/prisma";
import { placesService } from "./places.service";
import { AppError } from "../middleware/error-handler.middleware";
import { UpdateUserInput } from "../schemas/user.schema";
import { resolveImageUrl } from "../lib/image-upload";

export const userSelectFields = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  avatarUrl: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;

export class UsersService {
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: userSelectFields,
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    return user;
  }

  async updateProfile(userId: string, data: UpdateUserInput) {
    const existing = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existing) {
      throw new AppError("User not found", 404);
    }

    let resolvedAvatarUrl = data.avatarUrl;
    if (data.avatarUrl !== undefined) {
      resolvedAvatarUrl = await resolveImageUrl(data.avatarUrl, "avatarUrl");
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(data.firstName !== undefined && { firstName: data.firstName }),
        ...(data.lastName !== undefined && { lastName: data.lastName }),
        ...(data.avatarUrl !== undefined && { avatarUrl: resolvedAvatarUrl }),
      },
      select: userSelectFields,
    });

    return updatedUser;
  }

  async deleteAccount(userId: string): Promise<void> {
    const existing = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existing) {
      throw new AppError("User not found", 404);
    }

    await prisma.user.delete({
      where: { id: userId },
    });
  }

  async savePlace(userId: string, googlePlaceId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    const place = await placesService.getOrFetchPlaceByGoogleId(googlePlaceId);

    const existing = await prisma.savedPlace.findUnique({
      where: {
        userId_placeId: {
          userId,
          placeId: place.id,
        },
      },
    });

    if (existing) {
      throw new AppError("Place already saved", 409);
    }

    const savedPlace = await prisma.savedPlace.create({
      data: {
        userId,
        placeId: place.id,
      },
      include: {
        place: true,
      },
    });

    return savedPlace;
  }

  async getSavedPlaces(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    const savedPlaces = await prisma.savedPlace.findMany({
      where: { userId },
      include: {
        place: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return savedPlaces;
  }

  async deleteSavedPlace(userId: string, placeIdOrSavedPlaceId: string): Promise<void> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    const saved = await prisma.savedPlace.findFirst({
      where: {
        userId,
        OR: [
          { placeId: placeIdOrSavedPlaceId },
          { id: placeIdOrSavedPlaceId },
        ],
      },
    });

    if (!saved) {
      throw new AppError("Saved place not found", 404);
    }

    await prisma.savedPlace.delete({
      where: { id: saved.id },
    });
  }
}

export const usersService = new UsersService();

