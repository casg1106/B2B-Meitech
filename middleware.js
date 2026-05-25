// middleware.js
export { default } from "next-auth/middleware";

export const config = {
  matcher: [
    "/api/match/:path*",
    "/matchmaking/:path*",
    "/registro/:path*",
    "/api/registro/:path*",
    "/admin/:path*",
    "/api/admin/:path*",
  ],
};
