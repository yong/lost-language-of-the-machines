// 5. THE CAT WALKS
//
// The world asks draw() what it looks like about twenty
// times every second. If your answer changes a little each
// time, things move. That is how every cartoon works!
public class Walk {
    // The world remembers this number between pictures.
    static int far = 0;

    static void draw() {
        Wall.build();

        if (far < 40) {
            Walk.cat(far, 12);
            World.say("She has walked " + far);
            far = far + 1;  // next time, she is one further
        } else {
            Cat.sit(far, 12);
            World.say("Phew. Time for a sit.");
        }
    }

    // A walking cat: a few pictures stepping, a few pictures
    // standing, and round again. % 8 is what is left over
    // after sharing into eights.
    static void cat(int x, int z) {
        if ((x + z) % 8 < 4) {
            Cat.step(x, z);
        } else {
            Cat.stand(x, z);
        }
    }
}

// She walks! But she goes where the program says, not where
// YOU say. Steer fixes that.
//
// TRY THIS: change far + 1 to far + 2. Then move the line
// static int far = 0; inside draw(), without the word
// static. Why is she stuck?
