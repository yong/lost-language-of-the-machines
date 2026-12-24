// A SneakyDog is a Dog that aims 4 squares IN FRONT of the cat, to cut her off.
class SneakyDog extends Dog {

    SneakyDog(Maze maze, int x, int y, int colour, int nap) {
        super(maze, x, y, colour, nap);
    }

    // @Override means "I am replacing Dog's answer with my own".
    // If you spell the name wrong, Java will tell you.
    @Override
    int targetX(Cat cat) {
        if (cat.direction == 'a') {
            return cat.x - 4;
        }
        if (cat.direction == 'd') {
            return cat.x + 4;
        }
        return cat.x;
    }

    @Override
    int targetY(Cat cat) {
        if (cat.direction == 'w') {
            return cat.y - 4;
        }
        if (cat.direction == 's') {
            return cat.y + 4;
        }
        return cat.y;
    }
}
