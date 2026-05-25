import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import JuiceLayer from "@/components/juice";
import MazeRunnerGame from "@/components/games/MazeRunnerGame";

/**
 * Maze Runner — §4.3 pure-arcade mini-game. Guide Wonder Owl through
 * three hand-designed mazes, collect stars, reach the flag.
 *
 * Wraps the game in its own <JuiceLayer> so combo, owl reactions,
 * star rain, and mystery box work (the /child/games tree isn't under
 * the learn layout).
 */
export default async function MazeRunnerPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "child") {
    redirect("/auth/signin");
  }
  return (
    <JuiceLayer>
      <MazeRunnerGame />
    </JuiceLayer>
  );
}
