// 9. A MAZE
//
// We draw the maze with letters! # is a stone, m is milk,
// and a dot is a path. One letter is one square, and a
// square is 16 small cubes wide.
public class Maze {
    static String[] rows = {
        "###############",
        "#m..m..m..m..m#",
        "#.###.###.###.#",
        "#..m#.....#m..#",
        "###.#.###.#.###",
        "###....m....###",
        "###.#.###.#.###",
        "#m..#.m.m.#..m#",
        "#.###.###.###.#",
        "#..m.......m..#",
        "###############",
    };

    static int catX = 7 * 16;
    static int catZ = 9 * 16;
    static char way = 'd';   // the way she is going
    static char want = 'd';  // the way you asked for

    static void draw() {
        Maze.build();
        Maze.move();

        World.turn(catX, catZ, way);
        Walk.cat(catX, catZ);
        World.say("Find your way around.");
    }

    // A loop inside a loop: every row, and in it, every
    // letter.
    static void build() {
        World.color(125, 195, 95);
        World.box(0, 0, 0,  240, 1, 176);  // grass

        for (int row = 0; row < 11; row = row + 1) {
            for (int spot = 0; spot < 15; spot = spot + 1) {
                if (Maze.letter(spot, row) == '#') {
                    Stone.build(spot * 16, 0, row * 16);
                }
            }
        }
    }

    static char letter(int spot, int row) {
        return rows[row].charAt(spot);
    }

    static void move() {
        if (Maze.isWay(World.key())) {
            want = World.key();
        }

        // She can only turn, or stop, in the middle of a
        // square. That is when nothing is left over.
        if (catX % 16 == 0 && catZ % 16 == 0) {
            if (Maze.canGo(catX, catZ, want)) {
                way = want;
            }
            if (!Maze.canGo(catX, catZ, way)) {
                return;  // a wall! Stop here.
            }
        }
        catX = catX + 4 * Maze.right(way);
        catZ = catZ + 4 * Maze.down(way);
    }

    // Is the next square that way free?
    static boolean canGo(int x, int z, char way) {
        int spot = x / 16 + Maze.right(way);
        int row = z / 16 + Maze.down(way);
        return Maze.letter(spot, row) != '#';
    }

    // Is this one of the four steering keys? || means "or".
    static boolean isWay(char key) {
        return Maze.right(key) != 0 || Maze.down(key) != 0;
    }

    // How much does this way go right? 1, or -1 for left.
    static int right(char way) {
        if (way == 'd') {
            return 1;
        }
        if (way == 'a') {
            return -1;
        }
        return 0;
    }

    // And how much does it go down?
    static int down(char way) {
        if (way == 's') {
            return 1;
        }
        if (way == 'w') {
            return -1;
        }
        return 0;
    }
}

// A cat in a maze needs four numbers: catX, catZ, way and
// want. Three dogs would need twelve more! There must be a
// better way. Go to Animal.
//
// TRY THIS: draw your own maze. Keep # all round the edge.
