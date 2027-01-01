// 10. ANIMALS
//
// This class is like a cookie cutter. It says what every
// animal has and what every animal can do. "new Animal"
// cuts one out, and each one keeps its own numbers.
public class Animal {
    int homeX;
    int homeZ;
    int x;
    int z;
    char way = 'd';
    char want = 'd';

    // This happens once, when a new animal is made.
    Animal(int spot, int row) {
        homeX = spot * 16;
        homeZ = row * 16;
        goHome();
    }

    void goHome() {
        x = homeX;
        z = homeZ;
    }

    // First an animal thinks: where do I want to go? This one
    // has no plan, so it picks a place like rolling dice.
    void think() {
        goTo(Milk.anywhere(15) * 16, Milk.anywhere(11) * 16);
    }

    // Then it moves, just like the cat in Maze.
    void move() {
        if (inTheMiddle()) {
            if (Maze.canGo(x, z, want)) {
                way = want;
            }
            if (!Maze.canGo(x, z, way)) {
                return;
            }
        }
        x = x + 4 * Maze.right(way);
        z = z + 4 * Maze.down(way);
    }

    boolean inTheMiddle() {
        return x % 16 == 0 && z % 16 == 0;
    }

    // Look at all four ways, and want the one that ends up
    // closest. Turning back is only for when there is no
    // other way.
    void goTo(int goalX, int goalZ) {
        if (!inTheMiddle()) {
            return;
        }
        int closest = 9999;
        want = back();
        for (char next : new char[] {'w', 'a', 's', 'd'}) {
            if (next != back() && Maze.canGo(x, z, next)) {
                int farX = Math.abs(goalX - x - 16 * Maze.right(next));
                int farZ = Math.abs(goalZ - z - 16 * Maze.down(next));
                if (farX + farZ < closest) {
                    closest = farX + farZ;
                    want = next;
                }
            }
        }
    }

    char back() {
        if (way == 'w') {
            return 's';
        }
        if (way == 's') {
            return 'w';
        }
        if (way == 'a') {
            return 'd';
        }
        return 'a';
    }

    boolean touches(Animal other) {
        return Milk.near(x, other.x) && Milk.near(z, other.z);
    }

    void collar() {
        World.color(60, 130, 240);
    }

    static Animal[] dogs = {
        new Animal(1, 1),
        new Animal(13, 1),
        new Animal(7, 9),
    };

    static void draw() {
        Maze.build();
        for (Animal dog : dogs) {
            dog.think();
            dog.move();
            dog.collar();
            World.turn(dog.x, dog.z, dog.way);
            Dog.build(dog.x, dog.z);
        }
        World.say("Three dogs, one class.");
    }
}

// Three dogs from one cookie cutter! But they are a bit
// silly: none of them has a plan. In Game, some dogs do.
//
// TRY THIS: add seven more dogs.
