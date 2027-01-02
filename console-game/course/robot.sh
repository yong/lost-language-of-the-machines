#!/bin/sh
# A robot plays the finished maze game 300 times, without the page. Can it be won?
set -e
cd "$(dirname "$0")"
rm -rf out/robot; mkdir -p out/robot
node tell.js out/robot
cat > out/robot/World.java <<'J'
public class World {
    static char key = ' ';
    static String said = "";
    static java.util.Random luck = new java.util.Random(1);
    static void color(int r, int g, int b) {}
    static void goTo(int x, int y, int z) {}
    static void box(int x, int y, int z, int w, int h, int d) {}
    static void say(String s) { said = s; }
    static boolean left() { return key == 'a'; }
    static boolean right() { return key == 'd'; }
    static boolean up() { return key == 'w'; }
    static boolean down() { return key == 's'; }
    static int dice(int n) { return 1 + luck.nextInt(n); }
}
J
cat > out/robot/Robot.java <<'J'
import java.util.*;
public class Robot {
    static final int[] RX = {-1, 1, 0, 0}, RZ = {0, 0, -1, 1};
    static final char[] KEY = {'a', 'd', 'w', 's'};
    // Walks to the nearest milk. A careful robot also keeps away from dogs.
    static char choose(boolean careful) {
        int sx = (Game.cat.x + 8) / 16, sz = (Game.cat.z + 8) / 16;
        int[][] first = new int[11][15];
        for (int[] row : first) Arrays.fill(row, -1);
        ArrayDeque<int[]> todo = new ArrayDeque<>();
        todo.add(new int[] {sx, sz, 0});
        first[sz][sx] = 9;
        int best = -1, bestFar = -1;
        while (!todo.isEmpty()) {
            int[] at = todo.poll();
            if (at[2] > 0 && Maze.rows[at[1]].charAt(at[0]) == 'm') return KEY[first[at[1]][at[0]]];
            for (int i = 0; i < 4; i++) {
                int x = at[0] + RX[i], z = at[1] + RZ[i];
                if (Maze.rows[z].charAt(x) == '#' || first[z][x] >= 0) continue;
                boolean danger = false;
                for (Animal dog : Game.dogs) {
                    int far = Math.abs(dog.x / 16 - x) + Math.abs(dog.z / 16 - z);
                    if (careful && at[2] < 5 && far < 3) danger = true;
                }
                if (danger) continue;
                first[z][x] = at[2] == 0 ? i : first[at[1]][at[0]];
                if (at[2] + 1 > bestFar) { bestFar = at[2] + 1; best = first[z][x]; }
                todo.add(new int[] {x, z, at[2] + 1});
            }
        }
        return best < 0 ? ' ' : KEY[best];
    }
    public static void main(String[] a) {
        String[] map = Maze.rows.clone();
        for (boolean careful : new boolean[] {false, true}) {
            int won = 0, lost = 0, stuck = 0, left = 0; long time = 0;
            for (int game = 0; game < 300; game++) {
                Maze.rows = map.clone(); Game.score = 0; Game.lives = 3;
                Game.cat = new Animal(7, 9);
                Game.dogs = new Animal[] {new Animal(1, 1), new Sneaky(13, 1), new Dreamer(13, 9)};
                int t = 0;
                for (; t < 20 * 600; t++) {
                    if (t % 3 == 0) World.key = choose(careful);      // nobody is faster than that
                    Game.draw();
                    for (Animal one : Game.dogs) if (Maze.letterAt(one.x, one.z) == '#') throw new Error("dog in a wall");
                    if (Maze.letterAt(Game.cat.x, Game.cat.z) == '#') throw new Error("cat in a wall");
                    if (World.said.startsWith("All") || World.said.startsWith("Oh")) break;
                }
                if (World.said.startsWith("All")) { won++; left += Game.lives; } else if (World.said.startsWith("Oh")) lost++; else stuck++;
                time += t;
            }
            System.out.println((careful ? "careful" : "careless") + " robot: won " + won + ", lost " + lost + ", never ended " + stuck
                + ", about " + time / 300 / 20 + " seconds a game, lives left when it won " + (won == 0 ? "-" : String.format("%.1f", left / (double) won)));
        }
    }
}
J
cd out/robot && javac *.java && java Robot
