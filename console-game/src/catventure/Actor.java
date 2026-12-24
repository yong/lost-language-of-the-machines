package catventure;

/**
 * Inheritance: everything the cat and the dogs share lives here once.
 * "abstract" means there is no such thing as a plain Actor. Each subclass must
 * fill in the missing part: which way do I go?
 */
public abstract class Actor {
    private final Position start;
    private Position position;
    private Direction heading = Direction.LEFT;

    protected Actor(Position start) {
        this.start = start;
        this.position = start;
    }

    /** The question every subclass answers in its own way. */
    protected abstract Direction chooseHeading(World world);

    /** Subclasses may override this to sit a turn out. */
    protected boolean readyToMove() {
        return true;
    }

    /** The same recipe for everyone; "final" means nobody may change it. */
    public final void takeTurn(World world) {
        if (!readyToMove()) {
            return;
        }
        heading = chooseHeading(world);
        if (world.maze().canGo(position, heading)) {
            position = world.maze().neighbour(position, heading);
        }
    }

    public void goHome() {
        position = start;
        heading = Direction.LEFT;
    }

    public Position position() {
        return position;
    }

    public Direction heading() {
        return heading;
    }
}
