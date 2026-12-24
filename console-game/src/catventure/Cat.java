package catventure;

/** The hero. She goes where the player steers. */
public final class Cat extends Actor {
    private Direction wanted = Direction.LEFT;

    public Cat(Position start) {
        super(start);
    }

    public void steer(Direction direction) {
        wanted = direction;
    }

    /** Remembers an early turn and takes it at the first gap in the wall. */
    @Override
    protected Direction chooseHeading(World world) {
        return world.maze().canGo(position(), wanted) ? wanted : heading();
    }

    @Override
    public void goHome() {
        super.goHome();
        wanted = heading();
    }
}
