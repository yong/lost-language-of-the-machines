// "extends Animal" means: like every animal, but with some
// ideas of its own.
public class Sneaky extends Animal {
    Sneaky(int column, int row) {
        super(column, row);
    }

    void think() {
        speed = 2;
        chase(Game.cat.x, Game.cat.z);
    }

    void hat() {
        World.color(60, 200, 90);
        Dog.hat();
    }
}
