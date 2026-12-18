export type Role = "user" | "operator" | "admin";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: Role | string | null;
  phone?: string | null;
  district?: string | null;
  address?: string | null;
  farmName?: string | null;
  isVerified?: boolean | null;
};

/** GET /api/users/me (fresh from the database). */
export type MeProfile = SessionUser & { role: Role; isVerified: boolean; createdAt?: string };
