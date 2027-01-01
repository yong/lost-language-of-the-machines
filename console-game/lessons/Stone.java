// 2. A STONE
//
// What does a real stone have that a gray cube does not?
// Dark cracks, and spots where the light catches it.
public class Stone {
    // This teaches the computer a new word. From now on,
    // Stone.build(0, 0, 0) means "do all of these lines".
    static void build(int x, int y, int z) {
        World.color(122, 134, 166);
        World.box(x, y, z,  16, 16, 16);

        // Edges where the light catches it. A new box paints
        // over an old one.
        World.color(158, 171, 204);
        World.box(x, y + 7, z,  16, 1, 16);
        World.box(x, y + 15, z + 15,  16, 1, 1);
        World.box(x, y + 15, z + 7,  16, 1, 1);

        // Dark cracks
        World.color(70, 78, 106);
        World.box(x, y, z,  16, 1, 16);
        World.box(x, y + 8, z,  16, 1, 16);
        World.box(x, y + 1, z + 8,  16, 7, 1);
        World.box(x + 3, y + 1, z + 15,  1, 7, 1);
        World.box(x + 11, y + 9, z + 9,  1, 7, 7);
        World.box(x + 3, y + 15, z,  1, 1, 8);
        World.box(x, y + 15, z + 8,  16, 1, 1);
        World.box(x, y + 15, z,  16, 1, 1);

        // A few worn spots
        World.color(104, 115, 146);
        World.box(x + 6, y + 15, z + 3,  4, 1, 2);
        World.box(x + 2, y + 15, z + 11,  3, 1, 2);
        World.box(x + 7, y + 3, z + 15,  4, 2, 1);
    }

    static void draw() {
        Cube.draw();            // the old cube
        Stone.build(32, 0, 0);  // our stone

        World.say("Now that is a stone!");
    }
}

// One stone took 15 boxes. A wall needs lots of stones. Do
// we have to type all that again and again? No! Wall uses
// our new word.
//
// TRY THIS: make a mossy stone. Mix a green, and add a few
// green spots.
