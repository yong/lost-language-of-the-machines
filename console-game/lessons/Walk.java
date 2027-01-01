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

        if (far < 80) {
            Walk.cat(far, 24);
            World.say("She has walked " + far);
            far = far + 2;  // next time, she is further along
        } else {
            Cat.sit(far, 24);
            World.say("Phew. Time for a sit.");
        }
    }

    // A walking cat: a few pictures stepping, a few pictures
    // standing, and round again. % 16 is what is left over
    // after sharing into sixteens.
    static void cat(int x, int z) {
        if ((x + z) % 16 < 8) {
            Cat.step(x, z);
        } else {
            Cat.stand(x, z);
        }
    }
}

// She walks! But she goes where the program says, not where
// YOU say. Steer fixes that.
//
// TRY THIS: change far + 2 to far + 4. Then move the line
// static int far = 0; inside draw(), without the word
// static. Why is she stuck?
