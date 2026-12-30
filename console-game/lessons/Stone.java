// 2. A STONE
//
// What does a real stone wall have that a gray cube does
// not? Dark cracks, and spots where the light catches it.
public class Stone {
    static int gray = World.rgb(140, 145, 155);
    static int dark = World.rgb(88, 92, 104);
    static int light = World.rgb(172, 177, 186);

    // This teaches the computer a new word. From now on,
    // Stone.draw(0, 0, 0) means "do all of these lines".
    static void draw(int x, int y, int z) {
        World.box(x, y, z, 8, 8, 8, gray);

        // Cracks. A new box paints over an old one.
        World.box(x, y, z, 8, 1, 8, dark);
        World.box(x, y + 4, z, 8, 1, 8, dark);
        World.box(x + 2, y + 1, z, 1, 3, 8, dark);
        World.box(x + 6, y + 5, z, 1, 2, 8, dark);
        World.box(x, y + 1, z + 5, 8, 3, 1, dark);
        World.box(x, y + 5, z + 2, 8, 2, 1, dark);

        // Light spots
        World.box(x + 1, y + 6, z + 7, 2, 1, 1, light);
        World.box(x + 4, y + 2, z + 7, 2, 1, 1, light);
        World.box(x + 7, y + 6, z + 4, 1, 1, 2, light);
        World.box(x + 1, y + 7, z + 1, 3, 1, 2, light);
        World.box(x + 5, y + 7, z + 5, 2, 1, 1, light);
    }

    public static void main(String[] args) {
        World.box(0, 0, 0, 8, 8, 8, gray);  // the old cube
        Stone.draw(16, 0, 0);  // our stone

        World.say("Now that is a stone!");
        World.show();
    }
}

// We made one stone with 12 boxes. A wall needs lots of
// stones. Do we have to type all that again and again?
// No! Wall.java uses our new word.
//
// TRY THIS: make a mossy stone. Mix a green, and add a
// few green spots.
