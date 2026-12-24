package catventure;

import java.util.Random;

/**
 * What the characters are allowed to know. Game has many more methods, but
 * through this interface a dog can look at the cat and never touch the score.
 */
public interface World {
    Maze maze();

    Position catPosition();

    Direction catHeading();

    Random random();
}
