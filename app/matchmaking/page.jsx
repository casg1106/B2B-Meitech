// app/matchmaking/page.jsx
// Legacy redirect - mantener para no romper enlaces existentes
import { redirect } from "next/navigation";

export default function MatchmakingRedirect() {
  redirect("/comprador");
}
