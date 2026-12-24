// What every animal in the maze can do. Cats and dogs both get this for free.
class Animal {
    Maze maze;
    int x;
    int y;
    int homeX;
    int homeY;
    char direction = 'a';   // w = up, a = left, s = down, d = right

    Animal(Maze maze, int x, int y) {
        this.maze = maze;
        this.x = x;
        this.y = y;
        homeX = x;
        homeY = y;
    }

    // Which column would I be in after one step this way?
    int nextX(char way) {
        if (way == 'a') return x - 1;
        if (way == 'd') return x + 1;
        return x;
    }

    // Which row? Careful: on a screen, going DOWN makes y bigger.
    int nextY(char way) {
        if (way == 'w') return y - 1;
        if (way == 's') return y + 1;
        return y;
    }

    boolean canGo(char way) {
        return !maze.isWall(nextX(way), nextY(way));
    }

    void step(char way) {
        int newX = nextX(way);
        int newY = nextY(way);
        x = newX;
        y = newY;
        direction = way;
    }

    void goHome() {
        x = homeX;
        y = homeY;
    }

    boolean isTouching(Animal other) {
        return x == other.x && y == other.y;
    }
}
