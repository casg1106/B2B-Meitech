// app/api/auth/[...nextauth]/route.js
export const dynamic = "force-dynamic";
export const revalidate = 0;

import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth/options";
const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
