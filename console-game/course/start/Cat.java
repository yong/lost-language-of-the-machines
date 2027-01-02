public class Cat {
    static void draw() {
        Cat.sit();
        World.say("Who is this?");
    }

    static void sit() {
        Cat.orange();
        World.box(4, 0, 2,  8, 5, 8);
        World.box(5, 5, 4,  6, 4, 6);

        Cat.brown();
        World.box(12, 0, 2,  2, 2, 8);   // her tail

        Cat.cream();
        World.box(6, 2, 9,  4, 7, 2);    // her chest
        World.box(5, 0, 10,  2, 5, 2);   // two paws
        World.box(9, 0, 10,  2, 5, 2);

        Cat.head(8, 6);
    }

    static void stand() {
        Cat.orange();
        World.box(4, 4, 2,  8, 6, 9);    // body
        World.box(4, 0, 2,  2, 4, 2);    // four legs
        World.box(10, 0, 2,  2, 4, 2);
        World.box(4, 0, 9,  2, 4, 2);
        World.box(10, 0, 9,  2, 4, 2);

        Cat.brown();
        World.box(7, 8, 0,  2, 7, 2);    // tail

        Cat.head(7, 7);
    }

    // The same cat, but her legs and her tail have moved.
    static void step() {
        Cat.orange();
        World.box(4, 4, 2,  8, 6, 9);
        World.box(4, 0, 4,  2, 4, 2);
        World.box(10, 0, 1,  2, 4, 2);
        World.box(4, 0, 7,  2, 4, 2);
        World.box(10, 0, 11,  2, 4, 2);

        Cat.brown();
        World.box(9, 8, 0,  2, 7, 2);

        Cat.head(7, 7);
    }

    // Stand, step, stand, step. How far has she walked? %
    // is what is left over after taking away all the 16s.
    static void walk(int far) {
        if (far % 16 < 8) {
            Cat.stand();
        } else {
            Cat.step();
        }
    }

    // How high is her head, and how near to you?
    static void head(int high, int near) {
        Cat.orange();
        World.box(3, high, near,  10, 8, 7);

        Cat.brown();
        World.box(7, high + 6, near,  2, 2, 7);      // stripes
        World.box(5, high + 7, near,  1, 1, 5);
        World.box(10, high + 7, near,  1, 1, 5);

        Cat.cream();
        World.box(5, high, near + 6,  6, 3, 1);      // cheeks
        World.box(6, high, near + 7,  4, 3, 1);

        World.color(255, 130, 150);
        World.box(7, high + 2, near + 7,  2, 1, 1);  // nose
    }

    static void orange() {
        World.color(255, 145, 30);
    }

    static void brown() {
        World.color(205, 95, 10);
    }

    static void cream() {
        World.color(255, 246, 230);
    }
}
