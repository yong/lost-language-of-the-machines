public class Milk {
    static void draw() {
        Milk.build();
        World.say("It will spill!");
    }

    static void build() {
        World.color(250, 252, 255);
        World.box(4, 0, 4,  8, 9, 8);
        World.box(5, 9, 5,  6, 2, 6);
        World.box(6, 11, 6,  4, 2, 4);   // the neck

        World.color(47, 125, 224);
        World.box(4, 2, 4,  8, 5, 8);    // the label

        World.color(250, 252, 255);
        World.box(7, 3, 11,  2, 2, 1);   // a milk drop
        World.box(7, 5, 11,  1, 1, 1);
    }
}
