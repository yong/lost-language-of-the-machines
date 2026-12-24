// The hero! A Cat is an Animal that goes where YOU steer.
class Cat extends Animal {

    Cat(Maze maze, int x, int y) {
        super(maze, x, y);
    }

    void move(char steer) {
        if (canGo(steer)) {
            step(steer);
        } else if (canGo(direction)) {
            step(direction);   // can't turn yet, so keep going
        }
    }
}
