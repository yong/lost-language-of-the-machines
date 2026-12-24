// A Dog is an Animal that chases the cat.
class Dog extends Animal {
    int colour;
    int nap;           // how many frames until I wake up
    int homeNap;       // how long I nap when I am sent home
    int turns = 0;

    Dog(Maze maze, int x, int y, int colour, int nap) {
        super(maze, x, y);
        this.colour = colour;
        this.nap = nap;
        this.homeNap = nap;
    }

    // Where do I want to go? A plain dog runs straight at the cat.
    // Other kinds of dog change ONLY these two answers.
    int targetX(Cat cat) {
        return cat.x;
    }

    int targetY(Cat cat) {
        return cat.y;
    }

    void move(Cat cat) {
        if (nap > 0) {
            nap--;
            return;    // still asleep, so stop here
        }

        // Every 3rd turn a dog stops to pant. That is how the cat gets away.
        // % is the remainder: turns % 3 is 0 when turns is 3, 6, 9...
        turns++;
        if (turns % 3 == 0) {
            return;
        }

        step(bestWay(targetX(cat), targetY(cat)));
    }

    // Looks one step each way and picks the one that ends up nearest the goal.
    // Dogs never turn around, unless it is a dead end.
    char bestWay(int goalX, int goalY) {
        char[] ways = {'w', 'a', 's', 'd'};
        char best = opposite();
        int bestDistance = 999999;     // huge, so the first real way beats it

        for (char way : ways) {        // try each way, one after another
            if (canGo(way) && way != opposite()) {
                int distance = distance(nextX(way), nextY(way), goalX, goalY);
                if (distance < bestDistance) {
                    best = way;
                    bestDistance = distance;
                }
            }
        }
        return best;
    }

    // Not the real distance, but bigger always means further, and that is all a
    // dog needs. (Met Pythagoras yet? This is a*a + b*b without the square root.)
    int distance(int x1, int y1, int x2, int y2) {
        int across = x1 - x2;
        int down = y1 - y2;
        return across * across + down * down;
    }

    char opposite() {
        if (direction == 'w') {
            return 's';
        }
        if (direction == 's') {
            return 'w';
        }
        if (direction == 'a') {
            return 'd';
        }
        return 'a';
    }

    // Go home like any animal (that is the super part), and then have a nap.
    @Override
    void goHome() {
        super.goHome();
        nap = homeNap;
    }
}
