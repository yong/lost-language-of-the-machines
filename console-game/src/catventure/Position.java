package catventure;

/**
 * A record is a small value that never changes. Moving does not alter a
 * Position; it hands you a new one, so nobody can move the cat by accident.
 */
public record Position(int x, int y) {

    public Position step(Direction direction) {
        return ahead(direction, 1);
    }

    public Position ahead(Direction direction, int steps) {
        return new Position(x + direction.dx * steps, y + direction.dy * steps);
    }

    /** Squared straight-line distance: enough to compare, and no square root. */
    public int distanceTo(Position other) {
        int across = x - other.x;
        int down = y - other.y;
        return across * across + down * down;
    }
}
