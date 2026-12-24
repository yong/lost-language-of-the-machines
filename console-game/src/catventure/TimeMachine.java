package catventure;

import java.util.ArrayList;
import java.util.List;

/**
 * Rewinds without saving a single picture. The same start plus the same key
 * presses always gives the same game, so going back one frame means playing
 * again from the beginning, very fast, and stopping one frame early.
 */
public final class TimeMachine {
    private final String mazePicture;
    private final long seed;
    private final List<Direction> presses = new ArrayList<>(); // null = no key that frame
    private Game game;

    public TimeMachine(String mazePicture, long seed) {
        this.mazePicture = mazePicture;
        this.seed = seed;
        this.game = new Game(mazePicture, seed);
    }

    public void forward(Direction steer) {
        if (!game.isOver()) {
            presses.add(steer);
            game.tick(steer);
        }
    }

    public void back() {
        if (presses.isEmpty()) {
            return;
        }
        presses.removeLast();
        game = new Game(mazePicture, seed);
        presses.forEach(game::tick);
    }

    public int frame() {
        return presses.size();
    }

    public Game game() {
        return game;
    }
}
