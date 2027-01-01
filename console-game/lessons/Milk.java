// 7. MILK, AND A SCORE
//
// A game needs something to want. She wants milk.
public class Milk {
    static int milkX = 144;
    static int milkZ = 80;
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
            milkX = Milk.anywhere(12) * 16;
            milkZ = Milk.anywhere(8) * 16;
        }
    }

    // This word gives back an answer: true or false.
    static boolean near(int a, int b) {
        return Math.abs(a - b) < 12;
    }

    // Like rolling a dice: anywhere(8) is 0, 1, 2 ... or 7.
    static int anywhere(int sides) {
        return (int) (Math.random() * sides);
    }

    static void build(int x, int z) {
        World.turn(x, z, 's');  // 's' faces you

        World.color(250, 252, 255);
        World.box(x + 4, 0, z + 4,  8, 9, 8);
        World.box(x + 5, 9, z + 5,  6, 2, 6);    // shoulders
        World.box(x + 6, 11, z + 6,  4, 2, 4);   // the neck

        World.color(47, 125, 224);
        World.box(x + 4, 2, z + 4,  8, 5, 8);    // a label

        World.color(250, 252, 255);
        World.box(x + 11, 3, z + 7,  1, 2, 2);   // a milk drop
        World.box(x + 11, 5, z + 7,  1, 1, 1);

        World.color(229, 56, 59);
        World.box(x + 5, 13, z + 5,  6, 2, 6);   // the lid
    }
}

// We have a score! But it is too easy. Nobody can lose. We
// need somebody who wants to catch her. Go to Dog.
//
// TRY THIS: make golden milk that is worth 5.
