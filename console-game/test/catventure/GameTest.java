package catventure;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.HashSet;
import java.util.List;
import java.util.Random;
import java.util.Set;

/** Plain Java checks, no library needed. Run with ./test.sh */
public final class GameTest {
    private static final Renderer RENDERER = new Renderer();

    public static void main(String[] args) {
        everyFishCanBeReached();
        wallsStopTheCat();
        tunnelWrapsAround();
        eatingFishScores();
        clearingTheMazeWins();
        dogsCatchTheCat();
        scaredDogsGetBooped();
        rewindMatchesThePast();
        arrowKeysSteer();
        System.out.println("All tests passed.");
    }

    /** A small world with the dogs shut away in their own boxes. */
    private static Game small(String top) {
        return new Game(top + "\n" + "#".repeat(top.length()) + "\n"
                + "#1#2#3#4" + "#".repeat(top.length() - 8) + "\n" + "#".repeat(top.length()), 1);
    }

    private static void everyFishCanBeReached() {
        Maze maze = new Maze(Maze.LEVEL_ONE);
        Deque<Position> toVisit = new ArrayDeque<>(List.of(maze.startOf('C')));
        Set<Position> seen = new HashSet<>(toVisit);
        while (!toVisit.isEmpty()) {
            Position here = toVisit.remove();
            for (Direction way : Direction.values()) {
                Position next = maze.neighbour(here, way);
                if (maze.canGo(here, way) && seen.add(next)) {
                    toVisit.add(next);
                }
            }
        }
        for (int y = 0; y < maze.height(); y++) {
            for (int x = 0; x < maze.width(); x++) {
                Position p = new Position(x, y);
                check(maze.at(p) == Tile.WALL || seen.contains(p), "unreachable: " + p);
            }
        }
    }

    private static void wallsStopTheCat() {
        Game game = small("#C.......#");
        Position before = game.catPosition();
        game.tick(Direction.LEFT);
        check(game.catPosition().equals(before), "cat walked through a wall");
    }

    private static void tunnelWrapsAround() {
        Game game = small("C.........");
        game.tick(Direction.LEFT);
        check(game.catPosition().equals(new Position(9, 0)), "tunnel should wrap");
    }

    private static void eatingFishScores() {
        Game game = small("#.C......#");
        game.tick(Direction.LEFT);
        check(game.scoreboard().score() == 10, "a fish is worth 10");
    }

    private static void clearingTheMazeWins() {
        Game game = small("#.C      #");
        game.tick(Direction.LEFT);
        check(game.isOver() && game.scoreboard().lives() == 3, "last fish should win");
    }

    private static void dogsCatchTheCat() {
        Game game = new Game("##########\n#C   1234#\n#.########\n##########", 1);
        for (int i = 0; i < 500; i++) {
            game.tick(null);
        }
        check(game.isOver() && game.scoreboard().lives() == 0, "an idle cat should lose");
    }

    private static void scaredDogsGetBooped() {
        Game game = new Game("##########\n#.C*1#2#3#\n######4###\n##########", 1);
        game.tick(Direction.RIGHT);
        for (int i = 0; i < 30; i++) {
            game.tick(Direction.RIGHT);
        }
        check(game.scoreboard().score() >= 250, "catnip then boop should be 250");
        check(game.scoreboard().lives() == 3, "a scared dog cannot catch the cat");
    }

    private static void rewindMatchesThePast() {
        TimeMachine time = new TimeMachine(Maze.LEVEL_ONE, 7);
        Random fingers = new Random(3);
        List<String> film = new ArrayList<>();
        for (int i = 0; i < 300; i++) {
            film.add(picture(time));
            time.forward(fingers.nextBoolean() ? null : Direction.values()[fingers.nextInt(4)]);
        }
        int frames = time.frame();
        check(frames > 50, "the test game ended too early to prove anything");
        while (time.frame() > 0) {
            time.back();
            check(picture(time).equals(film.get(time.frame())), "frame " + time.frame() + " differs");
        }
        time.back();
        check(time.frame() == 0, "cannot rewind past the start");
    }

    private static void arrowKeysSteer() {
        check(Keyboard.translate("\033[A\033OCq").equals(List.of(
                new Command.Steer(Direction.UP),
                new Command.Steer(Direction.RIGHT),
                Command.Button.QUIT)), "arrow keys misread");
    }

    private static String picture(TimeMachine time) {
        return RENDERER.frame(time.game(), time.frame(), false);
    }

    private static void check(boolean ok, String problem) {
        if (!ok) {
            throw new AssertionError(problem);
        }
    }
}
