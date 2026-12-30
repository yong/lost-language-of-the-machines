// What every animal in the maze can do. Cats and dogs both get this for free.
public class Animal {
    // What an animal knows. "private" means only the code in this file can
    // touch these, so nobody else can drop the cat inside a wall by mistake.
    private Maze maze;
    private int x;
    private int y;
    private int homeX;
    private int homeY;
    private char direction = 'a';   // w = up, a = left, s = down, d = right

    // This is a constructor. It runs when someone says "new", and fills in the
    // boxes above. "this.x" is the animal's own x; "x" is the one handed in.
    public Animal(Maze maze, int x, int y) {
        this.maze = maze;
        this.x = x;
        this.y = y;
        this.homeX = x;
        this.homeY = y;
    }

    // What an animal can do. "public" means anyone may ask.

    public int getX() {
        return x;
    }

    public int getY() {
        return y;
    }

    public char getDirection() {
        return direction;
    }

    // Which column would I be in after one step this way?
    public int nextX(char way) {
        if (way == 'a') {
            return x - 1;
        }
        if (way == 'd') {
            return x + 1;
        }
        return x;
    }

    // Which row? Careful: on a screen, going DOWN makes y bigger.
    public int nextY(char way) {
        if (way == 'w') {
            return y - 1;
        }
        if (way == 's') {
            return y + 1;
        }
        return y;
    }

    public boolean canGo(char way) {
        return !maze.isWall(nextX(way), nextY(way));
    }

    // Walls always stop you, whoever you are.
    public void step(char way) {
        if (canGo(way)) {
            x = nextX(way);
            y = nextY(way);
            direction = way;
        }
    }

    public void goHome() {
        x = homeX;
        y = homeY;
    }

    public boolean isTouching(Animal other) {
        return x == other.x && y == other.y;   // && means "and"
    }
}
