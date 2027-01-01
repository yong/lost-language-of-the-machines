// 8. A DOG
//
// The dog has one simple idea: get closer to the cat. That
// is enough to make him scary.
public class Dog {
    static int dogX = 0;
    static int dogZ = 0;
    static char dogWay = 'd';
    static boolean awake = false;
    static boolean caught = false;

    static void draw() {
        Steer.garden();

        // The dog dozes until you steer. That is only fair.
        if (World.key() != ' ') {
            awake = true;
        }

        // When the game is over, nobody moves. ! means "not".
        if (!caught && Milk.score < 10) {
            Steer.move();
            Milk.drink();
            if (awake) {
                Dog.chase();
            }
        }

        Milk.build(Milk.milkX, Milk.milkZ);
        World.color(220, 40, 60);
        World.turn(dogX, dogZ, dogWay);
        Dog.build(dogX, dogZ);
        Steer.cat();

        if (caught) {
            World.say("Caught! Press Run to try again.");
        } else if (Milk.score == 10) {
            World.say("Ten bottles! You win!");
        } else {
            World.say("Milk: " + Milk.score + " of 10");
        }
    }

    static void chase() {
        if (dogX < Steer.x) {
            dogX = dogX + 2;
            dogWay = 'd';
        } else if (dogX > Steer.x) {
            dogX = dogX - 2;
            dogWay = 'a';
        } else if (dogZ < Steer.z) {
            dogZ = dogZ + 2;
            dogWay = 's';
        } else {
            dogZ = dogZ - 2;
            dogWay = 'w';
        }

        if (Milk.near(dogX, Steer.x) && Milk.near(dogZ, Steer.z)) {
            caught = true;
        }
    }

    // The collar is whatever color you are holding.
    static void build(int x, int z) {
        World.box(x + 6, 5, z + 4,  2, 6, 8);

        World.color(176, 114, 68);
        World.box(x + 1, 4, z + 5,  8, 6, 6);       // body
        World.box(x, 8, z + 7,  2, 6, 2);           // tail
        World.box(x + 1, 0, z + 5,  2, 4, 2);       // four legs
        World.box(x + 1, 0, z + 9,  2, 4, 2);
        World.box(x + 7, 0, z + 5,  2, 4, 2);
        World.box(x + 7, 0, z + 9,  2, 4, 2);
        World.box(x + 7, 6, z + 3,  7, 9, 10);      // head

        World.color(92, 54, 32);
        World.box(x + 9, 7, z + 1,  4, 8, 2);       // floppy ears
        World.box(x + 9, 7, z + 13,  4, 8, 2);
        World.box(x + 13, 10, z + 9,  1, 4, 4);     // a patch

        World.color(244, 226, 198);
        World.box(x + 13, 6, z + 5,  3, 4, 6);      // snout

        World.color(20, 15, 20);
        World.box(x + 15, 9, z + 7,  1, 1, 2);      // nose
        World.box(x + 13, 10, z + 4,  1, 3, 2);     // two eyes
        World.box(x + 13, 10, z + 10,  1, 3, 2);

        World.color(255, 255, 255);
        World.box(x + 13, 12, z + 5,  1, 1, 1);     // that shine
        World.box(x + 13, 12, z + 11,  1, 1, 1);

        World.color(255, 110, 130);
        World.box(x + 15, 5, z + 7,  1, 3, 2);      // tongue
    }
}

// That is a whole game: something to want, something to
// fear, a way to win and a way to lose. You built it all!
// But there is nowhere to hide. We need a maze.
//
// TRY THIS: make the dog twice as fast. Can you still win?
