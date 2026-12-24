package catventure;

import java.util.List;
import java.util.Random;

/**
 * The rules, and nothing else: no printing, no keyboard, no clock. One call to
 * tick() is one frame. That is why it can be paused, tested and rewound.
 */
public final class Game implements World {
    private static final int NAP_AFTER_BOOP = 20;

    private final Maze maze;
    private final Random random;
    private final Cat cat;
    private final List<Dog> dogs;
    private final Scoreboard scoreboard = new Scoreboard();

    public Game(String mazePicture, long seed) {
        maze = new Maze(mazePicture);
        random = new Random(seed);
        cat = new Cat(maze.startOf('C'));
        Position corner = new Position(1, maze.height() - 2);
        dogs = List.of(
                new Dog("Rex", maze.startOf('1'), new Brains.Chaser(), 15),
                new Dog("Scout", maze.startOf('2'), new Brains.Ambusher(), 30),
                new Dog("Biscuit", maze.startOf('3'), new Brains.Wanderer(), 45),
                new Dog("Shadow", maze.startOf('4'), new Brains.Coward(corner), 60));
    }

    /** Plays one frame. {@code steer} is null when the player pressed nothing. */
    public void tick(Direction steer) {
        if (isOver()) {
            return;
        }
        if (steer != null) {
            cat.steer(steer);
        }
        cat.takeTurn(this);
        eat();
        if (isOver() || catWasCaught()) {
            return;
        }
        // Checked after each dog, so a dog and the cat can never swap places.
        for (Dog dog : dogs) {
            dog.takeTurn(this);
            if (catWasCaught()) {
                return;
            }
        }
    }

    private void eat() {
        switch (maze.eat(cat.position())) {
            case FISH -> {
                scoreboard.record(new GameEvent.FishEaten());
                if (maze.fishLeft() == 0) {
                    scoreboard.record(new GameEvent.MazeCleared());
                }
            }
            case CATNIP -> {
                scoreboard.record(new GameEvent.CatnipEaten());
                dogs.forEach(Dog::scare);
            }
            case FLOOR, WALL -> {
            }
        }
    }

    /** Sorts out any dog touching the cat. True if the cat lost a life. */
    private boolean catWasCaught() {
        for (Dog dog : dogs) {
            if (dog.isNapping() || !dog.position().equals(cat.position())) {
                continue;
            }
            if (dog.isScared()) {
                scoreboard.record(new GameEvent.DogBooped(dog.name()));
                dog.goHomeAndNap(NAP_AFTER_BOOP);
            } else {
                scoreboard.record(new GameEvent.CatCaught(dog.name()));
                if (!isOver()) {
                    cat.goHome();
                    dogs.forEach(Dog::goHome);
                }
                return true;
            }
        }
        return false;
    }

    public boolean isOver() {
        return scoreboard.lives() == 0 || maze.fishLeft() == 0;
    }

    public List<Dog> dogs() {
        return dogs;
    }

    public Scoreboard scoreboard() {
        return scoreboard;
    }

    @Override
    public Maze maze() {
        return maze;
    }

    @Override
    public Position catPosition() {
        return cat.position();
    }

    @Override
    public Direction catHeading() {
        return cat.heading();
    }

    @Override
    public Random random() {
        return random;
    }
}
