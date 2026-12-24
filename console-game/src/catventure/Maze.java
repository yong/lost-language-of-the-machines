package catventure;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Encapsulation: the grid is private. Everyone else must ask ("is this open?")
 * or request a change ("eat what is here"), so the fish count is never wrong.
 */
public final class Maze {

    /**
     * Edit this picture and the game changes.
     * # wall   . fish   * catnip   C cat   1-4 dogs   (space) empty floor
     */
    public static final String LEVEL_ONE = """
            ###################
            #*.......#.......*#
            #.##.###.#.###.##.#
            #.................#
            #.##.#.#####.#.##.#
            #....#...#...#....#
            ####.###.#.###.####
            ####.#...1...#.####
            .......#####.......
            ####.#..234..#.####
            ####.#.#####.#.####
            #........#........#
            #.##.###.#.###.##.#
            #*.#.....C.....#.*#
            ##.#.#.#####.#.#.##
            #....#...#...#....#
            #.######.#.######.#
            #.................#
            ###################
            """;

    private final Tile[][] tiles;
    private final Map<Character, Position> starts = new HashMap<>();
    private int fishLeft;

    public Maze(String picture) {
        List<String> rows = picture.lines().toList();
        int width = rows.getFirst().length();
        tiles = new Tile[rows.size()][width];
        for (int y = 0; y < rows.size(); y++) {
            if (rows.get(y).length() != width) {
                throw new IllegalArgumentException(
                        "Maze row " + (y + 1) + " should be " + width + " characters wide");
            }
            for (int x = 0; x < width; x++) {
                tiles[y][x] = readTile(rows.get(y).charAt(x), new Position(x, y));
            }
        }
    }

    private Tile readTile(char symbol, Position here) {
        return switch (symbol) {
            case '#' -> Tile.WALL;
            case '*' -> Tile.CATNIP;
            case ' ' -> Tile.FLOOR;
            case '.' -> {
                fishLeft++;
                yield Tile.FISH;
            }
            case 'C', '1', '2', '3', '4' -> {
                starts.put(symbol, here);
                yield Tile.FLOOR;
            }
            default -> throw new IllegalArgumentException("Unknown maze symbol: " + symbol);
        };
    }

    public int width() {
        return tiles[0].length;
    }

    public int height() {
        return tiles.length;
    }

    public int fishLeft() {
        return fishLeft;
    }

    public Position startOf(char symbol) {
        Position start = starts.get(symbol);
        if (start == null) {
            throw new IllegalArgumentException("The maze has no '" + symbol + "' in it");
        }
        return start;
    }

    public Tile at(Position p) {
        return tiles[p.y()][p.x()];
    }

    /** One step from here. Walking off an edge comes back on the other side. */
    public Position neighbour(Position from, Direction direction) {
        Position next = from.step(direction);
        return new Position(
                Math.floorMod(next.x(), width()),
                Math.floorMod(next.y(), height()));
    }

    public boolean canGo(Position from, Direction direction) {
        return at(neighbour(from, direction)) != Tile.WALL;
    }

    /** Eats whatever is here and says what it was. */
    public Tile eat(Position p) {
        Tile eaten = at(p);
        if (eaten == Tile.FISH) {
            fishLeft--;
        }
        if (eaten != Tile.WALL) {
            tiles[p.y()][p.x()] = Tile.FLOOR;
        }
        return eaten;
    }
}
