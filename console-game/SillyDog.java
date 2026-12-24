import java.util.Random;

// A SillyDog is a Dog that forgets what it was doing and runs anywhere.
class SillyDog extends Dog {
    Random dice = new Random(1);   // the 1 makes the dice roll the same every game

    SillyDog(Maze maze, int x, int y, int colour, int nap) {
        super(maze, x, y, colour, nap);
    }

    int targetX(Cat cat) {
        return dice.nextInt(19);
    }

    int targetY(Cat cat) {
        return dice.nextInt(19);
    }
}
