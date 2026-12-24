package catventure;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Stream;

/**
 * Composition: a Dog IS an Actor, but it HAS a Brain. There is no ChaserDog or
 * AmbusherDog class. There is one Dog, and you plug a personality into it.
 */
public final class Dog extends Actor {
    private static final int SCARED_FRAMES = 40;

    private final String name;
    private final Brain brain;
    private final int firstNap;
    private int napLeft;
    private int scaredLeft;
    private int turns;

    public Dog(String name, Position start, Brain brain, int firstNap) {
        super(start);
        this.name = name;
        this.brain = brain;
        this.firstNap = firstNap;
        this.napLeft = firstNap;
    }

    /** Dogs skip a turn now and then, so the cat is slightly faster. */
    @Override
    protected boolean readyToMove() {
        turns++;
        if (napLeft > 0) {
            napLeft--;
            return false;
        }
        if (isScared()) {
            scaredLeft--;
            return turns % 2 == 0;
        }
        return turns % 6 != 0;
    }

    @Override
    protected Direction chooseHeading(World world) {
        Position target = isScared() ? world.catPosition() : brain.target(this, world);
        Comparator<Direction> closest = Comparator.comparingInt(
                way -> world.maze().neighbour(position(), way).distanceTo(target));

        List<Direction> ways = Stream.of(Direction.values())
                .filter(way -> way != heading().opposite()) // dogs do not turn back...
                .filter(way -> world.maze().canGo(position(), way))
                .toList();

        return ways.stream()
                .min(isScared() ? closest.reversed() : closest)
                .orElse(heading().opposite()); // ...unless it is a dead end
    }

    public void scare() {
        scaredLeft = SCARED_FRAMES;
    }

    public void goHomeAndNap(int frames) {
        goHome();
        napLeft = frames;
    }

    @Override
    public void goHome() {
        super.goHome();
        scaredLeft = 0;
        napLeft = firstNap;
    }

    public String name() {
        return name;
    }

    public boolean isScared() {
        return scaredLeft > 0;
    }

    public boolean isNapping() {
        return napLeft > 0;
    }
}
