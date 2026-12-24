// A Dog is an Animal that chases the cat.
public class Dog extends Animal {
    private int colour;
    private int nap;           // how many frames until I wake up
    private int homeNap;       // how long I nap when I am sent home
    private int turns = 0;

    public Dog(Maze maze, int x, int y, int colour, int nap) {
        super(maze, x, y);
        this.colour = colour;
        this.nap = nap;
        this.homeNap = nap;
    }

    public int getColour() {
        return colour;
    }

    public boolean isAsleep() {
        return nap > 0;
    }

    public String getFace() {
        return "o.o";
    }

    // Where do I want to go? A plain dog runs straight at the cat.
    // Other kinds of dog change ONLY these answers, and their face.
    public int targetX(Cat cat) {
        return cat.getX();
    }

    public int targetY(Cat cat) {
        return cat.getY();
    }

    public void move(Cat cat) {
        if (isAsleep()) {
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
    private char bestWay(int goalX, int goalY) {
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

    // How many steps apart are two squares, if there were no walls?
    // Math.abs drops the minus sign, so -3 and 3 both count as 3 steps.
    private int distance(int x1, int y1, int x2, int y2) {
        return Math.abs(x1 - x2) + Math.abs(y1 - y2);
    }

    private char opposite() {
        if (getDirection() == 'w') {
            return 's';
        }
        if (getDirection() == 's') {
            return 'w';
        }
        if (getDirection() == 'a') {
            return 'd';
        }
        return 'a';
    }

    // Go home like any animal (that is the super part), and then have a nap.
    @Override
    public void goHome() {
        super.goHome();
        nap = homeNap;
    }
}
