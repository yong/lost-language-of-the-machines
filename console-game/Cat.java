// The hero! A Cat is an Animal that goes where YOU steer.
class Cat extends Animal {

    // "super" hands these to Animal, which already knows what to do with them.
    Cat(Maze maze, int x, int y) {
        super(maze, x, y);
    }

    void move(char steer) {
        if (canGo(steer)) {
            step(steer);
        } else {
            step(direction);   // can't turn yet, so keep going
        }
    }
}
