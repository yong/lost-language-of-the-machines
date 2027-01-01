// 7. MILK, AND A SCORE
//
// A game needs something to want. She wants milk.
public class Milk {
    static int milkX = 72;
    static int milkZ = 40;
    static int score = 0;

    static void draw() {
        Steer.garden();
        Steer.move();
        Milk.drink();

        Milk.build(milkX, milkZ);
        Steer.cat();
        World.say("Milk: " + score);
    }

    static void drink() {
        if (Milk.near(Steer.x, milkX) && Milk.near(Steer.z, milkZ)) {
            score = score + 1;
            // A new bottle, somewhere else
            milkX = Milk.anywhere(12) * 8;
            milkZ = Milk.anywhere(8) * 8;
        }
    }

    // This word gives back an answer: true or false.
    static boolean near(int a, int b) {
        return Math.abs(a - b) < 6;
    }

    // Like rolling a dice: anywhere(8) is 0, 1, 2 ... or 7.
    static int anywhere(int sides) {
        return (int) (Math.random() * sides);
    }

    static void build(int x, int z) {
        World.turn(x, z, 's');  // 's' faces you

        World.color(250, 252, 255);
        World.box(x + 2, 0, z + 2,  4, 6, 4);
        World.box(x + 3, 6, z + 3,  2, 2, 2);  // the neck

        World.color(47, 125, 224);
        World.box(x + 2, 2, z + 2,  4, 3, 4);  // a label

        World.color(229, 56, 59);
        World.box(x + 3, 8, z + 3,  2, 1, 2);  // the lid
    }
}

// We have a score! But it is too easy. Nobody can lose. We
// need somebody who wants to catch her. Go to Dog.
//
// TRY THIS: make golden milk that is worth 5.
