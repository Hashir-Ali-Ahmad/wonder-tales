/**
 * Maze definitions for the Maze Runner mini-game (§4.3).
 *
 * Each maze is a string grid:
 *   '#' — wall (impassable)
 *   ' ' — path (walkable)
 *   '*' — star collectible (walkable + adds to score on pick-up)
 *   'O' — owl start position (walkable)
 *   'G' — goal tile (walkable; ends the level when owl steps on it)
 *
 * Grids are hand-designed for a small phone screen — kept short (~9
 * cols × ~11 rows) so each cell stays a comfortable tap size. Three
 * levels of increasing branchiness:
 *   1. straight-ish corridor with a couple turns
 *   2. branching paths with star side-quests
 *   3. denser maze that requires backtracking
 */

export interface MazeDef {
  id: string;
  name: string;
  rows: string[];
}

export const MAZES: MazeDef[] = [
  {
    id: "m1",
    name: "Owl's First Path",
    rows: [
      "#########",
      "#O      #",
      "###### *#",
      "#      ##",
      "# ##### #",
      "# #   # #",
      "# # # # #",
      "#*  #   #",
      "##### ###",
      "#    *  #",
      "##### # #",
      "#G    # #",
      "#########",
    ],
  },
  {
    id: "m2",
    name: "Star Trails",
    rows: [
      "#########",
      "#O# *   #",
      "# # ### #",
      "#   #   #",
      "# ### ###",
      "# #*    #",
      "# # ### #",
      "# # # *##",
      "#   #   #",
      "### ### #",
      "#*    # #",
      "## ##   #",
      "#G *  ###",
      "#########",
    ],
  },
  {
    id: "m3",
    name: "Wonder's Labyrinth",
    rows: [
      "###########",
      "#O*  #   *#",
      "## # # # ##",
      "#  #   #  #",
      "# ### ### #",
      "# *#   #* #",
      "# # # # # #",
      "#   #*#   #",
      "### # # ###",
      "#*  # #  *#",
      "# ### ### #",
      "#         #",
      "# # ### # #",
      "# #   # # #",
      "#*# # # #*#",
      "# # #G# # #",
      "###########",
    ],
  },
];

export function countStars(rows: string[]): number {
  let n = 0;
  for (const r of rows) {
    for (const c of r) {
      if (c === "*") n++;
    }
  }
  return n;
}

export function findChar(
  rows: string[],
  ch: string,
): { x: number; y: number } | null {
  for (let y = 0; y < rows.length; y++) {
    const x = rows[y].indexOf(ch);
    if (x >= 0) return { x, y };
  }
  return null;
}

export function isWalkable(rows: string[], x: number, y: number): boolean {
  if (y < 0 || y >= rows.length) return false;
  const row = rows[y];
  if (x < 0 || x >= row.length) return false;
  return row[x] !== "#";
}
