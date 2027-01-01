// 1. A CUBE
//
// The world keeps asking: what do you look like right now?
// Your answer goes in draw().
public class Cube {
    static void draw() {
        // Pick up a color, like a crayon. It is made of red,
        // green and blue, and each goes from 0 to 255.
        World.color(140, 145, 155);

        // Put down a box. First where it goes, then how big.
        World.box(0, 0, 0,  16, 16, 16);

        World.say("Is that a stone?");
    }
}

// Hmm. It is a gray cube. It does not look like a stone at
// all. Go to Stone to fix that.
//
// TRY THIS: make it red. Make it tall and thin. Put a hat
// on it.
