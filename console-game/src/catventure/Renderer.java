package catventure;

import java.util.List;

/**
 * Turns a Game into one frame of text. It only looks, never changes anything.
 * Each tile is two characters wide because letters are about twice as tall as
 * they are wide. The numbers are ANSI colours, 0 to 255: try changing them.
 */
public final class Renderer {
    private static final int[] DOG_COLOURS = {196, 213, 51, 220};
    private static final int BLUE = 18;
    private static final int ORANGE = 208;
    private static final int GREY = 245;
    private static final int TEAL = 66;

    public String frame(Game game, int frameNumber, boolean paused) {
        Scoreboard board = game.scoreboard();
        StringBuilder out = new StringBuilder();
        out.append("CATVENTURE  score %d  lives %d  frame %d%s%n".formatted(
                board.score(), board.lives(), frameNumber, paused ? "  PAUSED" : ""));

        Maze maze = game.maze();
        for (int y = 0; y < maze.height(); y++) {
            for (int x = 0; x < maze.width(); x++) {
                out.append(cell(game, new Position(x, y)));
            }
            out.append(System.lineSeparator());
        }
        out.append(board.message()).append(System.lineSeparator());
        out.append("arrows/WASD steer | P pause | . next , back | R again | Q quit");
        return out.toString();
    }

    private String cell(Game game, Position here) {
        List<Dog> dogs = game.dogs();
        for (int i = 0; i < dogs.size(); i++) {
            Dog dog = dogs.get(i);
            if (dog.position().equals(here)) {
                String face = dog.isNapping() ? "zz" : dog.isScared() ? "><" : "oo";
                return block(dog.isScared() ? GREY : DOG_COLOURS[i], face);
            }
        }
        if (game.catPosition().equals(here)) {
            return block(ORANGE, "^^");
        }
        return switch (game.maze().at(here)) {
            case WALL -> block(BLUE, "  ");
            case FISH -> ink(TEAL, "o<");
            case CATNIP -> ink(46, "%%");
            case FLOOR -> "  ";
        };
    }

    private static String block(int colour, String text) {
        return "\033[1;38;5;16;48;5;" + colour + "m" + text + "\033[0m";
    }

    private static String ink(int colour, String text) {
        return "\033[38;5;" + colour + "m" + text + "\033[0m";
    }
}
