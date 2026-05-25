import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import JuiceLayer from "@/components/juice";
import PopTheBubbleGame from "@/components/games/PopTheBubbleGame";

/**
 * Pop the Bubble — §4.3 mini-game reward, phonics-flavoured.
 * The kid listens for a letter and pops the matching rising bubble.
 *
 * Mounts its own <JuiceLayer> here (rather than relying on the learn
 * layout, which isn't an ancestor of /child/games) so combo, owl
 * reactions, star rain, and mystery box all work inside the game.
 */
export default async function PopTheBubblePage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "child") {
    redirect("/auth/signin");
  }
  return (
    <JuiceLayer>
      <PopTheBubbleGame />
    </JuiceLayer>
  );
}
