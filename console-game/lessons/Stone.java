// 2. A STONE
//
// What does a real stone wall have that a gray cube does
// not? Rows of small bricks, with dark cracks between them.
public class Stone {
    static void brick() {
        World.color(118, 132, 166);
    }

    static void crack() {
        World.color(68, 77, 100);
    }

    // This teaches the computer a new word. From now on,
    // Stone.row means "do all of these lines". It builds one
    // row of bricks, with the cracks moved over by shift.
    static void row(int x, int y, int z, int shift) {
        Stone.brick();
        World.box(x, y, z,  16, 4, 16);

        // A new box paints over an old one.
        Stone.crack();
        World.box(x, y, z,  16, 1, 16);
        World.box(x + shift, y, z,  1, 4, 16);
        World.box(x + shift + 8, y, z,  1, 4, 16);
        World.box(x, y, z + shift,  16, 4, 1);
        World.box(x, y, z + shift + 8,  16, 4, 1);
    }

    // The top has rows too, but flat ones.
    static void topRow(int x, int y, int z, int shift) {
        Stone.brick();
        World.box(x, y, z,  16, 1, 4);

        Stone.crack();
        World.box(x, y, z,  16, 1, 1);
        World.box(x + shift, y, z,  1, 1, 4);
        World.box(x + shift + 8, y, z,  1, 1, 4);
    }

    // And a word can use other words! Look at the last
    // numbers: 1, 5, 1, 5. That is why the cracks never line
    // up, just like in a real wall.
    static void build(int x, int y, int z) {
        Stone.row(x, y, z, 1);
        Stone.row(x, y + 4, z, 5);
        Stone.row(x, y + 8, z, 1);
        Stone.row(x, y + 12, z, 5);

        Stone.topRow(x, y + 15, z, 1);
        Stone.topRow(x, y + 15, z + 4, 5);
        Stone.topRow(x, y + 15, z + 8, 1);
        Stone.topRow(x, y + 15, z + 12, 5);
    }

    static void draw() {
        Cube.draw();            // the old cube
        Stone.build(32, 0, 0);  // our stone

        World.say("Now that is a stone!");
    }
}

// One stone is 40 boxes, and we only typed 10. That is what
// your own words are for. Now Wall uses Stone.build again
// and again.
//
// TRY THIS: make a mossy stone. Mix a green for the cracks.
// Then make all four shifts 1. Does it still look strong?
