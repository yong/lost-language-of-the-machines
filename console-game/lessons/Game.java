// 11. THE GAME
//
// Drink all the milk. Don't get caught. Every piece of it
// is something you have already built.
public class Game {
    static Cleo cat = new Cleo(7, 9);
    static Animal[] dogs = {
        new Hunter(1, 1),
        new Sneaky(13, 1),
        new Animal(7, 5),  // a plain one: he just wanders
    };

    // Which bottles are gone? At first, none of them.
    static boolean[][] gone = new boolean[11][15];
    static int milk = 0;
    static int lives = 3;
    static int pictures = 0;
    static boolean playing = false;

    static void draw() {
        if (playing) {
            Game.play();
        } else if (World.key() != ' ' && !Game.over()) {
            playing = true;
        }

        Maze.build();
        Game.bottles();
        Game.animals();
        Game.words();
    }

    static void play() {
        cat.think();
        cat.move();
        Game.drink();

        // The dogs only get every second turn, so you are
        // faster and can get away.
        pictures = pictures + 1;
        for (Animal dog : dogs) {
            if (pictures % 2 == 0) {
                dog.think();
                dog.move();
            }
        }

        for (Animal dog : dogs) {
            if (playing && dog.touches(cat)) {
                Game.caught();
            }
        }
        if (Game.over()) {
            playing = false;
        }
    }

    static void drink() {
        int spot = cat.x / 16;
        int row = cat.z / 16;
        boolean bottle = Maze.letter(spot, row) == 'm';
        if (cat.inTheMiddle() && bottle && !gone[row][spot]) {
            gone[row][spot] = true;
            milk = milk + 1;
        }
    }

    static void caught() {
        lives = lives - 1;
        playing = false;
        if (lives > 0) {
            cat.goHome();
            for (Animal dog : dogs) {
                dog.goHome();
            }
        }
    }

    static boolean over() {
        return lives == 0 || milk == Game.allMilk();
    }

    static int allMilk() {
        int count = 0;
        for (String row : Maze.rows) {
            for (char letter : row.toCharArray()) {
                if (letter == 'm') {
                    count = count + 1;
                }
            }
        }
        return count;
    }

    static void bottles() {
        for (int row = 0; row < 11; row = row + 1) {
            for (int spot = 0; spot < 15; spot = spot + 1) {
                if (Maze.letter(spot, row) == 'm' && !gone[row][spot]) {
                    Milk.build(spot * 16, row * 16);
                }
            }
        }
    }

    static void animals() {
        for (Animal dog : dogs) {
            dog.collar();
            World.turn(dog.x, dog.z, dog.way);
            Dog.build(dog.x, dog.z);
        }

        World.turn(cat.x, cat.z, cat.way);
        if (lives == 0) {
            Cat.sleep(cat.x, cat.z);
        } else if (playing) {
            Walk.cat(cat.x, cat.z);
        } else {
            Cat.sit(cat.x, cat.z);
        }
    }

    static void words() {
        String hearts = "";
        for (int life = 0; life < lives; life = life + 1) {
            hearts = hearts + "♥";
        }

        if (lives == 0) {
            World.say("Caught! Press Run to try again.");
        } else if (Game.over()) {
            World.say("You drank it all! You win! " + hearts);
        } else if (!playing) {
            World.say(hearts + "  Steer to start!");
        } else {
            World.say(hearts + "  Milk: " + milk
                + " of " + Game.allMilk());
        }
    }
}

// "extends Animal" means: like every animal, but with some
// words of its own. Cleo is our cat. She has no plan. She
// listens to you.
class Cleo extends Animal {
    Cleo(int spot, int row) {
        super(spot, row);
    }

    void think() {
        if (Maze.isWay(World.key())) {
            want = World.key();
        }
    }
}

// The hunter goes straight for the cat.
class Hunter extends Animal {
    Hunter(int spot, int row) {
        super(spot, row);
    }

    void think() {
        goTo(Game.cat.x, Game.cat.z);
    }

    void collar() {
        World.color(230, 40, 60);
    }
}

// The sneaky dog goes to where she will be: four squares in
// front of her.
class Sneaky extends Animal {
    Sneaky(int spot, int row) {
        super(spot, row);
    }

    void think() {
        goTo(Game.cat.x + 64 * Maze.right(Game.cat.way),
             Game.cat.z + 64 * Maze.down(Game.cat.way));
    }

    void collar() {
        World.color(60, 200, 90);
    }
}

// You started with one gray cube. Look what you made!
//
// TRY THIS: draw a bigger adventure in Maze. Give Cleo nine
// lives. Invent a dog that runs away when she comes close.
