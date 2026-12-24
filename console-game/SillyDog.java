import java.util.Random;

// A SillyDog is a Dog that picks a new place to run to every single turn.
class SillyDog extends Dog {
    // The 1 makes the dice roll the same way every game. Going back a frame
    // needs that: the replay has to come out exactly the same.
    Random dice = new Random(1);

    SillyDog(Maze maze, int x, int y, int colour, int nap) {
        super(maze, x, y, colour, nap);
    }

    // The maze is 19 squares across and 19 down, numbered 0 to 18.
    @Override
    int targetX(Cat cat) {
        return dice.nextInt(19);
    }

    @Override
    int targetY(Cat cat) {
        return dice.nextInt(19);
    }
}
