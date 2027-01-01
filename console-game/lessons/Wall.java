// 3. A WALL
//
// Stone.build is our own word now, so a wall is easy: say
// it again and again.
public class Wall {
    static void build() {
        // A stone is 16 wide, so the next one starts 16
        // further along.
        for (int x = 0; x < 96; x = x + 16) {
            Stone.build(x, 0, 0);
        }

        // Three more on top. They start 16 higher.
        Stone.build(0, 16, 0);
        Stone.build(32, 16, 0);
        Stone.build(80, 16, 0);
    }

    static void draw() {
        Wall.build();
        World.say("Boxes make a stone. Stones make a wall.");
    }
}

// A fine wall. But nobody lives here. Cat brings somebody.
//
// TRY THIS: make the wall longer. Then build a tower with a
// loop that changes y and not x.
