// A Dog is an Animal that chases the cat.
class Dog extends Animal {
    int colour;
    int nap;       // how many frames until I wake up
    int homeNap;
    int turns = 0;

    Dog(Maze maze, int x, int y, int colour, int nap) {
        super(maze, x, y);
        this.colour = colour;
        this.nap = nap;
        homeNap = nap;
    }

    // Where do I want to go? A plain dog runs straight at the cat.
    int targetX(Cat cat) {
        return cat.x;
    }

    int targetY(Cat cat) {
        return cat.y;
    }

    void move(Cat cat) {
        if (nap > 0) {
            nap--;
            return;
        }

        // Every 3rd turn a dog stops to pant. That is how the cat gets away.
        turns++;
        if (turns % 3 == 0) return;

        int goalX = targetX(cat);
        int goalY = targetY(cat);

        // Try all four ways. Remember the one that ends up closest to the goal.
        char best = opposite();   // only turn around if nothing else works
        int bestDistance = 999999;
        for (char way : "wasd".toCharArray()) {
            if (canGo(way) && way != opposite()) {
                int across = nextX(way) - goalX;
                int down = nextY(way) - goalY;
                int distance = across * across + down * down;
                if (distance < bestDistance) {
                    best = way;
                    bestDistance = distance;
                }
            }
        }
        step(best);
    }

    char opposite() {
        if (direction == 'w') return 's';
        if (direction == 's') return 'w';
        if (direction == 'a') return 'd';
        return 'a';
    }

    void goHome() {
        super.goHome();
        nap = homeNap;
    }
}
