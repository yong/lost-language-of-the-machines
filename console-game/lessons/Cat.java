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

    static void head(int x, int y, int z) {
        Cat.orange();
        World.box(x, y, z,  4, 4, 5);
        World.box(x + 1, y + 4, z,  1, 1, 1);      // two ears
        World.box(x + 1, y + 4, z + 4,  1, 1, 1);

        Cat.brown();
        World.box(x + 1, y + 3, z + 2,  2, 1, 1);  // a stripe

        World.color(255, 246, 230);
        World.box(x + 3, y, z + 1,  1, 2, 3);      // cheeks

        World.color(255, 130, 150);
        World.box(x + 3, y + 1, z + 2,  1, 1, 1);  // nose

        World.color(35, 25, 30);
        World.box(x + 3, y + 2, z + 1,  1, 1, 1);  // two eyes
        World.box(x + 3, y + 2, z + 3,  1, 1, 1);
    }

    static void body(int x, int z) {
        Cat.orange();
        World.box(x + 1, 2, z + 2,  4, 3, 3);

        Cat.brown();
        World.box(x + 1, 4, z + 2,  1, 1, 3);      // stripes
        World.box(x + 3, 4, z + 2,  1, 1, 3);
    }

    static void stand(int x, int z) {
        Cat.body(x, z);
        World.box(x, 4, z + 3,  1, 4, 1);          // tail up

        Cat.orange();
        World.box(x + 1, 0, z + 2,  1, 2, 1);      // four legs
        World.box(x + 1, 0, z + 4,  1, 2, 1);
        World.box(x + 4, 0, z + 2,  1, 2, 1);
        World.box(x + 4, 0, z + 4,  1, 2, 1);

        Cat.head(x + 4, 4, z + 1);
    }

    // The same cat, but the legs have moved apart and the
    // tail has swung.
    static void step(int x, int z) {
        Cat.body(x, z);
        World.box(x, 4, z + 3,  1, 2, 1);
        World.box(x - 1, 5, z + 3,  1, 3, 1);

        Cat.orange();
        World.box(x, 0, z + 2,  1, 2, 1);
        World.box(x + 2, 0, z + 4,  1, 2, 1);
        World.box(x + 5, 0, z + 2,  1, 2, 1);
        World.box(x + 3, 0, z + 4,  1, 2, 1);

        Cat.head(x + 4, 4, z + 1);
    }

    static void sit(int x, int z) {
        Cat.orange();
        World.box(x + 1, 0, z + 2,  4, 3, 3);
        World.box(x + 2, 3, z + 2,  3, 2, 3);

        Cat.brown();
        World.box(x + 1, 0, z + 5,  4, 1, 1);      // tail tucked in

        World.color(255, 246, 230);
        World.box(x + 5, 0, z + 2,  1, 3, 1);      // two front paws
        World.box(x + 5, 0, z + 4,  1, 3, 1);

        Cat.head(x + 3, 5, z + 1);
    }

    static void sleep(int x, int z) {
        Cat.orange();
        World.box(x, 0, z + 2,  5, 3, 3);
        Cat.head(x + 4, 0, z + 1);

        Cat.brown();
        World.box(x, 2, z + 2,  1, 1, 3);          // stripes
        World.box(x + 2, 2, z + 2,  1, 1, 3);
        World.box(x, 0, z + 5,  4, 1, 1);          // tail
        World.box(x + 7, 2, z + 2,  1, 1, 1);      // eyes shut
        World.box(x + 7, 2, z + 4,  1, 1, 1);
    }

    static void draw() {
        Cat.stand(0, 0);
        Cat.step(16, 0);
        Cat.sit(32, 0);
        Cat.sleep(48, 0);

        World.say("Stand, step, sit, sleep.");
    }
}

// Four lovely cats, and not one of them moves. Walk has the
// trick.
//
// TRY THIS: make your own cat colors. Then invent a fifth
// shape: jump!
