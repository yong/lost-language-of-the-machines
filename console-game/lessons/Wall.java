// 3. A WALL
//
// Stone.draw is our own word now, so a wall is easy: say
// it again and again.
public class Wall {
    static void draw() {
        // A stone is 8 wide, so the next one starts 8
        // further along.
        for (int x = 0; x < 48; x = x + 8) {
            Stone.draw(x, 0, 0);
        }

        // Three more on top. They start 8 higher.
        Stone.draw(0, 8, 0);
        Stone.draw(16, 8, 0);
        Stone.draw(40, 8, 0);
    }

    public static void main(String[] args) {
        Wall.draw();

        World.say("Boxes make a stone. Stones make a wall.");
        World.show();
    }
}

// A fine wall. But nobody lives here. Cat.java brings
// somebody.
//
// TRY THIS: make the wall longer. Then build a tower with
// a loop that changes y and not x.
