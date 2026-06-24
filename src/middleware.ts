import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

// Middleware-ul rulează în Edge Runtime — folosește DOAR configurarea
// edge-safe (fără bcrypt/Prisma). Protecția rutelor e în callback-ul `authorized`.
export default NextAuth(authConfig).auth;

export const config = {
  matcher: ["/dashboard/:path*"],
};
