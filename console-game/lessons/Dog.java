// 8. A DOG
//
// The dog has one simple idea: get closer to the cat. That
// is enough to make him scary.
public class Dog {
    static int dogX = 0;
    static int dogZ = 0;
    static char dogWay = 'd';
    static boolean caught = false;

    static void draw() {
        Steer.garden();

        // When the game is over, nobody moves. ! means "not".
        if (!caught && Milk.score < 10) {
            Steer.move();
            Milk.drink();
            Dog.chase();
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
            dogX = dogX + 1;
            dogWay = 'd';
        } else if (dogX > Steer.x) {
            dogX = dogX - 1;
            dogWay = 'a';
        } else if (dogZ < Steer.z) {
            dogZ = dogZ + 1;
            dogWay = 's';
        } else {
            dogZ = dogZ - 1;
            dogWay = 'w';
        }

        if (Milk.near(dogX, Steer.x) && Milk.near(dogZ, Steer.z)) {
            caught = true;
        }
    }

    // The collar is whatever color you are holding.
    static void build(int x, int z) {
        World.box(x + 3, 5, z + 2,  1, 2, 3);

        World.color(165, 105, 62);
        World.box(x + 1, 2, z + 2,  4, 3, 3);      // body
        World.box(x, 4, z + 3,  1, 3, 1);          // tail
        World.box(x + 1, 0, z + 2,  1, 2, 1);      // four legs
        World.box(x + 1, 0, z + 4,  1, 2, 1);
        World.box(x + 4, 0, z + 2,  1, 2, 1);
        World.box(x + 4, 0, z + 4,  1, 2, 1);
        World.box(x + 4, 4, z + 1,  4, 4, 5);      // head

        World.color(95, 55, 32);
        World.box(x + 5, 5, z,  2, 3, 1);          // floppy ears
        World.box(x + 5, 5, z + 6,  2, 3, 1);

        World.color(240, 220, 190);
        World.box(x + 7, 4, z + 2,  1, 2, 3);      // cheeks

        World.color(20, 15, 20);
        World.box(x + 7, 5, z + 3,  1, 1, 1);      // nose
        World.box(x + 7, 6, z + 2,  1, 1, 1);      // two eyes
        World.box(x + 7, 6, z + 4,  1, 1, 1);

        World.color(255, 110, 130);
        World.box(x + 7, 4, z + 3,  1, 1, 1);      // tongue
    }
}

// That is a whole game: something to want, something to
// fear, a way to win and a way to lose. You built it all!
// But there is nowhere to hide. We need a maze.
//
// TRY THIS: make the dog twice as fast. Can you still win?
