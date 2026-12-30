// The maze is a picture made of letters. Change the picture, change the game!
//   # is a wall     . is milk       a space is empty floor
//
// x counts across from the left. y counts down from the top. Both start at 0,
// so the top left corner is x 0, y 0.
public class Maze {
    private String[] picture = {
        "###################",
        "#.      .#.      .#",
        "# ##.### # ###.## #",
        "#                 #",
        "# ## # ##### # ## #",
        "#.   #.  #  .#   .#",
        "####.### # ###.####",
        "#### #.     .# ####",
        "#.     #####     .#",
        "#### #   .   # ####",
        "####.# ##### #.####",
        "#.      .#.      .#",
        "# ## ### # ### ## #",
        "#  #           #  #",
        "## #.# ##### #.# ##",
        "#.   #.  #  .#   .#",
        "# ###### # ###### #",
        "#  .   .   .   .  #",
        "###################",
    };

    // Java can't change a letter inside a String, so we copy the picture into
    // squares, where we can. squares[y][x] is the letter in row y, column x.
    private char[][] squares = new char[picture.length][];
    private int milkLeft = 0;
    private int milkAtStart;

    public Maze() {
        for (int y = 0; y < picture.length; y++) {
            squares[y] = picture[y].toCharArray();
            for (int x = 0; x < squares[y].length; x++) {
                if (squares[y][x] == '.') {
                    milkLeft++;    // ++ means "add 1"
                }
            }
        }
        milkAtStart = milkLeft;
    }

    public int getWidth() {
        return squares[0].length;
    }

    public int getHeight() {
        return squares.length;
    }

    public int getMilkLeft() {
        return milkLeft;
    }

    public int getMilkDrunk() {
        return milkAtStart - milkLeft;
    }

    public int getMilkAtStart() {
        return milkAtStart;
    }

    public boolean isWall(int x, int y) {
        // Off the edge counts as wall, so nobody can fall out of the maze.
        // || means "or".
        if (y < 0 || y >= squares.length || x < 0 || x >= squares[y].length) {
            return true;
        }
        return squares[y][x] == '#';
    }

    public boolean isMilk(int x, int y) {
        return squares[y][x] == '.';
    }

    public void drinkMilk(int x, int y) {
        squares[y][x] = ' ';
        milkLeft--;
    }
}
