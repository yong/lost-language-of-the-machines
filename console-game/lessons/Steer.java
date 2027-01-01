// 6. YOU STEER
//
// World.key() tells us which key is held down. The arrow
// keys are 'w' up, 'a' left, 's' down and 'd' right. On a
// phone, slide your finger.
public class Steer {
    static int x = 80;
    static int z = 48;
    static char way = 'd';  // which way she faces

    static void draw() {
        Steer.garden();
        Steer.move();
        Steer.cat();
        World.say("Take her for a walk!");
    }

    // && means "and". The second part keeps her inside the
    // fence.
    static void move() {
        if (World.key() == 'a' && x > 0) {
            x = x - 4;
            way = 'a';
        }
        if (World.key() == 'd' && x < 176) {
            x = x + 4;
            way = 'd';
        }
        if (World.key() == 'w' && z > 0) {
            z = z - 4;
            way = 'w';
        }
        if (World.key() == 's' && z < 112) {
            z = z + 4;
            way = 's';
        }
    }

    static void cat() {
        // Turn the square she stands on, then draw her.
        World.turn(x, z, way);
        Walk.cat(x, z);
    }

    static void garden() {
        // Grass first. It is only 1 high, and everything we
        // draw later paints over it.
        World.color(104, 168, 64);
        World.box(-2, 0, -2,  196, 1, 132);

        // A fence all round
        World.color(165, 110, 62);
        World.box(-4, 0, -4,  200, 5, 2);
        World.box(-4, 0, 130,  200, 5, 2);
        World.box(-4, 0, -4,  2, 5, 136);
        World.box(194, 0, -4,  2, 5, 136);

        Steer.flower(20, 20);
        Steer.flower(34, 100);
        Steer.flower(120, 16);
        Steer.flower(104, 92);
        Steer.flower(172, 60);
    }

    static void flower(int x, int z) {
        World.color(70, 140, 60);
        World.box(x + 2, 1, z + 2,  1, 5, 1);
        World.color(255, 250, 245);
        World.box(x, 6, z + 1,  5, 1, 3);
        World.box(x + 1, 6, z,  3, 1, 5);
        World.color(255, 205, 60);
        World.box(x + 2, 6, z + 2,  1, 2, 1);
    }
}

// Lovely, but there is nothing to do out here. She looks
// thirsty. Go to Milk.
//
// TRY THIS: take out the World.turn line and walk left.
// She moonwalks! Then make her faster.
