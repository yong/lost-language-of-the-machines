public class Garden {
    static void draw() {
        Garden.walls();

        World.say("A garden with a wall.");
    }

    static void walls() {
        World.goTo(0, 0, 0);
        World.color(226, 208, 158);
        World.box(0, 0, 0,  144, 1, 112);  // sand

        for (int z = 16; z < 96; z = z + 16) {
            World.goTo(0, 0, z);           // on the left
            Stone.build();
            World.goTo(128, 0, z);         // on the right
            Stone.build();
        }
        for (int x = 0; x < 144; x = x + 16) {
            World.goTo(x, 0, 0);           // at the back
            Stone.build();
        }
    }
}
