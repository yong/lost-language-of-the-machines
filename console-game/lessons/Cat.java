// 4. A CAT, IN FOUR SHAPES
//
// A cat is not always the same shape. She stands, she
// steps, she sits, she sleeps. Every shape is its own
// word, and all of them share one head.
public class Cat {
    static int orange = World.rgb(255, 145, 30);
    static int brown = World.rgb(205, 95, 10);
    static int white = World.rgb(255, 246, 230);
    static int black = World.rgb(35, 25, 30);
    static int pink = World.rgb(255, 130, 150);

    static void head(int x, int y, int z) {
        World.box(x, y, z, 4, 4, 5, orange);
        World.cube(x + 1, y + 4, z, orange);  // two ears
        World.cube(x + 1, y + 4, z + 4, orange);
        World.box(x + 3, y, z + 1, 1, 2, 3, white);  // cheeks
        World.cube(x + 3, y + 1, z + 2, pink);  // nose
        World.cube(x + 3, y + 2, z + 1, black);  // two eyes
        World.cube(x + 3, y + 2, z + 3, black);
        World.box(x + 1, y + 3, z + 2, 2, 1, 1, brown);  // a stripe
    }

    static void body(int x, int z) {
        World.box(x + 1, 2, z + 1, 5, 3, 3, orange);
        World.box(x + 2, 4, z + 1, 1, 1, 3, brown);  // stripes
        World.box(x + 4, 4, z + 1, 1, 1, 3, brown);
    }

    static void stand(int x, int z) {
        World.box(x + 1, 0, z + 1, 1, 2, 1, orange);  // four legs
        World.box(x + 1, 0, z + 3, 1, 2, 1, orange);
        World.box(x + 5, 0, z + 1, 1, 2, 1, orange);
        World.box(x + 5, 0, z + 3, 1, 2, 1, orange);
        World.box(x, 4, z + 2, 1, 4, 1, brown);  // tail up
        Cat.body(x, z);
        Cat.head(x + 5, 4, z);
    }

    // The same cat, but the legs have moved apart and the
    // tail has swung.
    static void step(int x, int z) {
        World.box(x, 0, z + 1, 1, 2, 1, orange);
        World.box(x + 2, 0, z + 3, 1, 2, 1, orange);
        World.box(x + 6, 0, z + 1, 1, 2, 1, orange);
        World.box(x + 4, 0, z + 3, 1, 2, 1, orange);
        World.box(x, 4, z + 2, 1, 2, 1, brown);
        World.box(x - 1, 5, z + 2, 1, 3, 1, brown);
        Cat.body(x, z);
        Cat.head(x + 5, 4, z);
    }

    static void sit(int x, int z) {
        World.box(x + 1, 0, z + 1, 4, 3, 3, orange);
        World.box(x + 2, 3, z + 1, 3, 2, 3, orange);
        World.box(x + 5, 0, z + 1, 1, 3, 1, white);  // two front paws
        World.box(x + 5, 0, z + 3, 1, 3, 1, white);
        World.box(x + 1, 0, z + 4, 4, 1, 1, brown);  // tail tucked round
        Cat.head(x + 3, 5, z);
    }

    static void sleep(int x, int z) {
        World.box(x, 0, z + 1, 6, 3, 3, orange);
        World.box(x + 1, 2, z + 1, 1, 1, 3, brown);
        World.box(x + 3, 2, z + 1, 1, 1, 3, brown);
        World.box(x, 0, z + 4, 5, 1, 1, brown);
        Cat.head(x + 5, 0, z);
        World.cube(x + 8, 2, z + 1, brown);  // eyes shut
        World.cube(x + 8, 2, z + 3, brown);
    }

    public static void main(String[] args) {
        Cat.stand(0, 0);
        Cat.step(16, 0);
        Cat.sit(32, 0);
        Cat.sleep(48, 0);

        World.say("Stand, step, sit, sleep.");
        World.show();
    }
}

// Four lovely cats, and not one of them moves. Walk.java
// has the trick.
//
// TRY THIS: make your own cat colors. Then invent a fifth
// shape: jump!
