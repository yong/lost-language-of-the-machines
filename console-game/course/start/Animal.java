// This is like a cookie cutter. "new Animal(7, 9)" cuts one
// out, and every animal keeps its own numbers.
public class Animal {
    int x;
    int z;

    // This happens once, when a new animal is made.
    Animal(int column, int row) {
        x = column * 16;
        z = row * 16;
    }
}
