// The hero! A Cat is an Animal that goes where YOU steer.
public class Cat extends Animal {

    // "super" hands these to Animal, which already knows what to do with them.
    public Cat(Maze maze, int x, int y) {
        super(maze, x, y);
    }

    public String getFace() {
        return "^_^";
    }

    public void move(char steer) {
        if (canGo(steer)) {
            step(steer);
        } else {
            step(getDirection());   // can't turn yet, so keep going
        }
    }
}
