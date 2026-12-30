// 6. YOU STEER
//
// World.key() tells us which key is held down. The arrow
// keys are 'w' up, 'a' left, 's' down and 'd' right. On a
// phone, slide your finger.
public class Steer {
    static int x = 40;
    static int z = 24;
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
            x = x - 2;
            way = 'a';
        }
        if (World.key() == 'd' && x < 88) {
            x = x + 2;
            way = 'd';
        }
        if (World.key() == 'w' && z > 0) {
            z = z - 2;
            way = 'w';
        }
        if (World.key() == 's' && z < 56) {
            z = z + 2;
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
        World.color(125, 195, 95);
        World.box(-1, 0, -1,  98, 1, 66);

        // A fence all round
        World.color(150, 95, 50);
        World.box(-2, 0, -2,  100, 2, 1);
        World.box(-2, 0, 65,  100, 2, 1);
        World.box(-2, 0, -2,  1, 2, 68);
        World.box(97, 0, -2,  1, 2, 68);
    }
}

// Lovely, but there is nothing to do out here. She looks
// thirsty. Go to Milk.
//
// TRY THIS: take out the World.turn line and walk left.
// She moonwalks! Then make her faster.
