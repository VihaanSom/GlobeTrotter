import { Trip, TripShare, User } from "@prisma/client";

declare global {
  namespace Express {
    interface Request {
      /** Populated by auth middleware after JWT verification */
      user?: {
        id: string;
        email: string;
        role: User["role"];
      };
      /** Populated by tripAccess middleware */
      trip?: Trip & { shares?: TripShare[] };
    }
  }
}

export {};
