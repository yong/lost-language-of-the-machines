// This dog has no plan at all. Every time he throws dice,
// and that is where he goes.
public class Dreamer extends Animal {
    Dreamer(int column, int row) {
        super(column, row);
    }

    void think() {
        speed = 2;
        chase(World.dice(13) * 16, World.dice(9) * 16);
    }

    void hat() {
        World.color(90, 150, 255);
        Dog.hat();
    }
}
