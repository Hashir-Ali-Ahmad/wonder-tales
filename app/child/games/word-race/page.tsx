import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import JuiceLayer from "@/components/juice";
import WordRaceGame from "@/components/games/WordRaceGame";

/**
 * Word Race — §4.3 mini-game reward. Letters fall from the top of the
 * play arena; the kid taps them in order to spell a CVC word from the
 * Reading Ladder M1 word list. Native React + SVG, no iframe / bundle
 * (unlike the legacy Brick Breaker), so it plugs straight into the
 * JuiceProvider and respects calm-mode / soft-mode / safe-areas.
 *
 * Mount its own <JuiceLayer> here (rather than relying on the learn
 * layout, which isn't an ancestor of /child/games) so combo, owl
 * reactions, star rain, and mystery box all work inside the game.
 */
export default async function WordRacePage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "child") {
    redirect("/auth/signin");
  }
  return (
    <JuiceLayer>
      <WordRaceGame />
    </JuiceLayer>
  );
}
