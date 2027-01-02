// Your crack was a good idea. Here it is again and again,
// with a name: Stone.build() means "do all of these lines".
public class Stone {
    static void draw() {
        Stone.build();
        World.say("A real stone!");
    }

    static void build() {
        Stone.row(0, 1);
        Stone.row(4, 5);

        Stone.top(0, 1);
        Stone.top(4, 5);
        Stone.top(8, 1);
        Stone.top(12, 5);
    }

    // One row of bricks. How high does it start? And how
    // far over are the cracks?
    static void row(int high, int over) {
        Stone.brick();
        World.box(0, high, 0,  16, 4, 16);

        Stone.crack();
        World.box(0, high, 0,  16, 1, 16);
        World.box(over, high, 0,  1, 4, 16);
        World.box(over + 8, high, 0,  1, 4, 16);
        World.box(0, high, over,  16, 4, 1);
        World.box(0, high, over + 8,  16, 4, 1);
    }

    // The top has rows too, but flat ones.
    static void top(int near, int over) {
        Stone.brick();
        World.box(0, 15, near,  16, 1, 4);

        Stone.crack();
        World.box(0, 15, near,  16, 1, 1);
        World.box(over, 15, near,  1, 1, 4);
        World.box(over + 8, 15, near,  1, 1, 4);
    }

    static void brick() {
        World.color(118, 132, 166);
    }

    static void crack() {
        World.color(68, 77, 100);
    }
}
