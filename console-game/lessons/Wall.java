// 3. A WALL
//
// Stone.build is our own word now, so a wall is easy: say
// it again and again.
public class Wall {
    static void build() {
        // A stone is 8 wide, so the next one starts 8
        // further along.
        for (int x = 0; x < 48; x = x + 8) {
            Stone.build(x, 0, 0);
        }

        // Three more on top. They start 8 higher.
        Stone.build(0, 8, 0);
        Stone.build(16, 8, 0);
        Stone.build(40, 8, 0);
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
