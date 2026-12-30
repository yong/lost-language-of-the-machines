// A SneakyDog is a Dog that aims 4 squares IN FRONT of the cat, to cut her off.
public class SneakyDog extends Dog {

    public SneakyDog(Maze maze, int x, int y, int colour, int nap) {
        super(maze, x, y, colour, nap);
    }

    // @Override means "I am replacing Dog's answer with my own".
    // If you spell the name wrong, Java will tell you.
    @Override
    public String getFace() {
        return ">.>";
    }

    @Override
    public int targetX(Cat cat) {
        if (cat.getDirection() == 'a') {
            return cat.getX() - 4;
        }
        if (cat.getDirection() == 'd') {
            return cat.getX() + 4;
        }
        return cat.getX();
    }

    @Override
    public int targetY(Cat cat) {
        if (cat.getDirection() == 'w') {
            return cat.getY() - 4;
        }
        if (cat.getDirection() == 's') {
            return cat.getY() + 4;
        }
        return cat.getY();
    }
}
