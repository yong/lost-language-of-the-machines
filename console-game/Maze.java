// The maze is a picture made of letters. Change the picture, change the game!
//   # is a wall     . is a fish     a space is empty floor
class Maze {
    String[] picture = {
        "###################",
        "#........#........#",
        "#.##.###.#.###.##.#",
        "#.................#",
        "#.##.#.#####.#.##.#",
        "#....#...#...#....#",
        "####.###.#.###.####",
        "####.#.......#.####",
        "#......#####......#",
        "####.#.......#.####",
        "####.#.#####.#.####",
        "#........#........#",
        "#.##.###.#.###.##.#",
        "#..#...........#..#",
        "##.#.#.#####.#.#.##",
        "#....#...#...#....#",
        "#.######.#.######.#",
        "#.................#",
        "###################",
    };

    char[][] squares = new char[picture.length][];   // rows of letters we can change
    int fishLeft = 0;

    Maze() {
        for (int y = 0; y < picture.length; y++) {
            squares[y] = picture[y].toCharArray();
            for (char square : squares[y]) {
                if (square == '.') fishLeft++;
            }
        }
    }

    boolean isWall(int x, int y) {
        return squares[y][x] == '#';
    }

    boolean isFish(int x, int y) {
        return squares[y][x] == '.';
    }

    void eatFish(int x, int y) {
        squares[y][x] = ' ';
        fishLeft--;
    }
}
