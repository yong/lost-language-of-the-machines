// 2. A STONE
//
// What does a real stone have that a gray cube does not?
// Dark cracks, and spots where the light catches it.
public class Stone {
    // This teaches the computer a new word. From now on,
    // Stone.build(0, 0, 0) means "do all of these lines".
    static void build(int x, int y, int z) {
        World.color(140, 145, 155);
        World.box(x, y, z,  8, 8, 8);

        // Cracks. A new box paints over an old one.
        World.color(88, 92, 104);
        World.box(x, y, z,  8, 1, 8);
        World.box(x, y + 4, z,  8, 1, 8);
        World.box(x + 2, y + 1, z,  1, 3, 8);
        World.box(x + 6, y + 5, z,  1, 2, 8);
        World.box(x, y + 1, z + 5,  8, 3, 1);
        World.box(x, y + 5, z + 2,  8, 2, 1);

        // Light spots
        World.color(172, 177, 186);
        World.box(x + 1, y + 6, z + 7,  2, 1, 1);
        World.box(x + 4, y + 2, z + 7,  2, 1, 1);
        World.box(x + 7, y + 6, z + 4,  1, 1, 2);
        World.box(x + 1, y + 7, z + 1,  3, 1, 2);
        World.box(x + 5, y + 7, z + 5,  2, 1, 1);
    }

    static void draw() {
        Cube.draw();            // the old cube
        Stone.build(16, 0, 0);  // our stone

        World.say("Now that is a stone!");
    }
}

// One stone took 12 boxes. A wall needs lots of stones. Do
// we have to type all that again and again? No! Wall uses
// our new word.
//
// TRY THIS: make a mossy stone. Mix a green, and add a few
// green spots.
