// 1. A CUBE
//
// One line, one small cube. The numbers say where it
// goes:
//   x is how far right
//   y is how high
//   z is how far towards you
public class Cube {
    public static void main(String[] args) {
        // A color is three numbers from 0 to 255: red,
        // green and blue.
        int gray = World.rgb(140, 145, 155);

        World.cube(0, 0, 0, gray);

        // A box is lots of small cubes at once. First
        // where it is, then how big it is: 8 wide, 8
        // high, 8 deep.
        World.box(8, 0, 0, 8, 8, 8, gray);

        World.say("Is that a stone?");
        World.show();
    }
}

// Hmm. It is a big gray cube. It does not look like a
// stone at all. Stone.java fixes that.
//
// TRY THIS: make it red. Make it tall and thin. Put a hat
// on it.
