public class Dog {
    static void draw() {
        Dog.build();
        World.say("Is that a dog?");
    }

    static void build() {
        World.color(176, 114, 68);
        World.box(5, 4, 1,  6, 6, 8);      // body
        World.box(7, 8, 0,  2, 6, 2);      // tail
        World.box(5, 0, 1,  2, 4, 2);      // four legs
        World.box(9, 0, 1,  2, 4, 2);
        World.box(5, 0, 7,  2, 4, 2);
        World.box(9, 0, 7,  2, 4, 2);
        World.box(3, 6, 7,  10, 9, 7);     // head

        World.color(244, 226, 198);
        World.box(5, 6, 13,  6, 4, 3);     // snout

        World.color(20, 15, 20);
        World.box(7, 9, 15,  2, 1, 1);     // nose
        World.box(4, 10, 13,  2, 3, 1);    // two eyes
        World.box(10, 10, 13,  2, 3, 1);

        World.color(255, 255, 255);
        World.box(5, 12, 13,  1, 1, 1);    // that shine
        World.box(11, 12, 13,  1, 1, 1);
    }
}
