// A maze made of letters! # is a stone, m is milk, and a
// dot is a path. One letter is one square.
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

    static void draw() {
        Maze.build();
        World.say("Letters can be a maze.");
    }

    // A loop inside a loop: every row, and in it, every
    // letter.
    static void build() {
        World.goTo(0, 0, 0);
        World.color(226, 208, 158);
        World.box(0, 0, 0,  240, 1, 176);  // sand

        for (int row = 0; row < 11; row = row + 1) {
            for (int column = 0; column < 15; column = column + 1) {
                char letter = rows[row].charAt(column);
                World.goTo(column * 16, 0, row * 16);

            }
        }
    }
}
