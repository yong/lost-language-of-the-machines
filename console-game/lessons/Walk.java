// 5. THE CAT WALKS
//
// The world asks draw() what it looks like about ten times
// every second. If your answer changes a little each time,
// things move. That is how every cartoon works!
public class Walk {
    // The world remembers this number between pictures.
    static int x = 0;

    static void draw() {
        Wall.build();

        if (x < 38) {
            Walk.walk();
            x = x + 1;  // next time, she is one further along
        } else {
            Cat.sit(x, 12);
            World.say("Phew. Time for a sit.");
        }
    }

    static void walk() {
        // Two pictures stepping, two pictures standing, and
        // round again. x % 4 is what is left over after
        // sharing x into fours.
        if (x % 4 < 2) {
            Cat.step(x, 12);
        } else {
            Cat.stand(x, 12);
        }

        World.say("x is " + x);
    }
}

// She walks! But she goes where the program says, not where
// YOU say. That is what comes next.
//
// TRY THIS: change x + 1 to x + 2. Then move the line
// static int x = 0; inside draw(), without the word static.
// Why is she stuck?
