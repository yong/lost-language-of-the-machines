// 4. A CAT, IN FOUR SHAPES
//
// A cat is not always the same shape. She stands, she
// steps, she sits, she sleeps. Every shape is its own word,
// and all of them share one head.
public class Cat {
    // Even a color can be a word of ours.
    static void orange() {
        World.color(255, 145, 30);
    }

    static void brown() {
        World.color(205, 95, 10);
    }

    static void cream() {
        World.color(255, 246, 230);
    }

    static void head(int x, int y, int z) {
        Cat.orange();
        World.box(x, y, z,  7, 8, 10);
        World.box(x + 2, y + 8, z,  2, 2, 3);       // two ears
        World.box(x + 2, y + 8, z + 7,  2, 2, 3);
        World.box(x + 2, y + 10, z,  2, 1, 2);      // with points
        World.box(x + 2, y + 10, z + 8,  2, 1, 2);

        Cat.brown();
        World.box(x, y + 7, z + 2,  5, 1, 1);       // stripes
        World.box(x, y + 7, z + 7,  5, 1, 1);
        World.box(x, y + 6, z + 4,  7, 2, 2);

        Cat.cream();
        World.box(x + 6, y, z + 2,  1, 3, 6);       // cheeks
        World.box(x + 7, y, z + 3,  1, 3, 4);

        World.color(255, 130, 150);
        World.box(x + 7, y + 2, z + 4,  1, 1, 2);   // nose
        World.box(x + 3, y + 8, z + 1,  1, 2, 1);   // pink in her ears
        World.box(x + 3, y + 8, z + 8,  1, 2, 1);

        World.color(35, 25, 30);
        World.box(x + 6, y + 3, z + 1,  1, 3, 2);   // two eyes
        World.box(x + 6, y + 3, z + 7,  1, 3, 2);

        World.color(255, 255, 255);
        World.box(x + 6, y + 5, z + 2,  1, 1, 1);   // that shine
        World.box(x + 6, y + 5, z + 8,  1, 1, 1);
    }

    static void body(int x, int z) {
        Cat.orange();
        World.box(x + 2, 4, z + 5,  8, 6, 6);

        Cat.brown();
        World.box(x + 3, 7, z + 5,  1, 3, 6);       // stripes
        World.box(x + 6, 7, z + 5,  1, 3, 6);
    }

    static void stand(int x, int z) {
        Cat.body(x, z);
        World.box(x + 1, 8, z + 7,  2, 8, 2);       // tail up

        Cat.orange();
        World.box(x + 2, 0, z + 5,  2, 4, 2);       // four legs
        World.box(x + 2, 0, z + 9,  2, 4, 2);
        World.box(x + 8, 0, z + 5,  2, 4, 2);
        World.box(x + 8, 0, z + 9,  2, 4, 2);

        Cat.head(x + 8, 6, z + 3);
    }

    // The same cat, but the legs have moved apart and the
    // tail has swung.
    static void step(int x, int z) {
        Cat.body(x, z);
        World.box(x + 1, 8, z + 7,  2, 4, 2);
        World.box(x, 11, z + 7,  2, 5, 2);

        Cat.orange();
        World.box(x, 0, z + 5,  2, 4, 2);
        World.box(x + 4, 0, z + 9,  2, 4, 2);
        World.box(x + 10, 0, z + 5,  2, 4, 2);
        World.box(x + 7, 0, z + 9,  2, 4, 2);

        Cat.head(x + 8, 7, z + 3);
    }

    static void sit(int x, int z) {
        Cat.orange();
        World.box(x + 2, 0, z + 4,  8, 5, 8);
        World.box(x + 4, 5, z + 5,  6, 4, 6);

        Cat.brown();
        World.box(x + 2, 0, z + 12,  8, 2, 2);      // tail tucked in

        Cat.cream();
        World.box(x + 9, 2, z + 6,  2, 7, 4);       // her chest
        World.box(x + 10, 0, z + 5,  2, 5, 2);      // two front paws
        World.box(x + 10, 0, z + 9,  2, 5, 2);

        Cat.head(x + 6, 8, z + 3);
    }

    static void sleep(int x, int z) {
        Cat.orange();
        World.box(x, 0, z + 4,  10, 5, 8);
        Cat.head(x + 8, 0, z + 3);

        Cat.orange();
        World.box(x + 14, 3, z + 4,  1, 3, 8);      // eyes shut

        Cat.brown();
        World.box(x + 14, 4, z + 4,  1, 1, 2);
        World.box(x + 14, 4, z + 10,  1, 1, 2);
        World.box(x + 1, 2, z + 4,  1, 3, 8);       // stripes
        World.box(x + 4, 2, z + 4,  1, 3, 8);
        World.box(x, 0, z + 12,  9, 2, 2);          // tail
    }

    static void draw() {
        Cat.stand(0, 0);
        Cat.step(32, 0);
        Cat.sit(64, 0);
        Cat.sleep(96, 0);

        World.say("Stand, step, sit, sleep.");
    }
}

// Four lovely cats, and not one of them moves. Walk has the
// trick.
//
// TRY THIS: make your own cat colors. Then invent a fifth
// shape: jump!
