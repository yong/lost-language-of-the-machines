// The rules of the game, and how to draw it.
public class Game {
    // Colours are numbers from 0 to 255. Try some others!
    private int blue = 19;
    private int orange = 208;
    private int red = 196;
    private int pink = 213;
    private int yellow = 220;
    private int green = 46;
    private int aqua = 80;
    private int teal = 37;
    private int grey = 238;

    // The two numbers after maze are x and y: where the animal starts.
    private Maze maze = new Maze();
    private Cat cat = new Cat(maze, 9, 13);

    // All three fit in one list of Dogs, because a SneakyDog IS a Dog.
    // The last number is how many frames it naps before the chase.
    private Dog[] dogs = {
        new Dog(maze, 9, 7, red, 15),
        new SneakyDog(maze, 8, 9, pink, 30),
        new SillyDog(maze, 10, 9, yellow, 45),
    };

    private int score = 0;
    private int lives = 3;
    private String message = "Eat every fish! Steer with the arrow keys.";

    // One frame: everybody takes one turn.
    public void playFrame(char steer) {
        cat.move(steer);

        if (maze.isFish(cat.getX(), cat.getY())) {
            maze.eatFish(cat.getX(), cat.getY());
            score = score + 10;
        }

        // Same words, "dog.move", but each kind of dog does it its own way.
        for (Dog dog : dogs) {
            if (!catIsCaught()) {
                dog.move(cat);
            }
        }

        if (maze.getFishLeft() == 0) {
            message = "YOU WIN! Not one fish left. Press R to play again.";
        } else if (catIsCaught()) {
            loseLife();
        }
    }

    private boolean catIsCaught() {
        for (Dog dog : dogs) {
            if (!dog.isAsleep() && dog.isTouching(cat)) {
                return true;
            }
        }
        return false;
    }

    private void loseLife() {
        lives--;
        if (lives == 0) {
            message = "GAME OVER! Press R to try again.";
        } else {
            message = "Caught! Watch out for those dogs.";
            cat.goHome();
            for (Dog dog : dogs) {
                dog.goHome();
            }
        }
    }

    public boolean isOver() {
        return lives == 0 || maze.getFishLeft() == 0;
    }

    // Builds the whole screen as text, one square at a time.
    // "\n" means "start a new line".
    public String draw() {
        String text = drawTop() + drawFishBar();
        for (int y = 0; y < maze.getHeight(); y++) {
            for (int x = 0; x < maze.getWidth(); x++) {
                text = text + drawSquare(x, y);
            }
            text = text + "\n";
        }
        text = text + drawMessage() + "\n";
        text = text + "arrows or WASD | P pause | . next frame | , go back | R again | Q quit\n";
        return text;
    }

    // The same picture in 3D. Nothing else in the game had to change!
    public void draw3D() {
        for (int y = 0; y < maze.getHeight(); y++) {
            for (int x = 0; x < maze.getWidth(); x++) {
                if (maze.isWall(x, y)) {
                    Blocks.put(x, y, "stone");
                } else {
                    Blocks.put(x, y, -1, "sand");   // -1 is the ground
                }
                if (maze.isFish(x, y)) {
                    Blocks.put(x, y, "fish");
                }
            }
        }
        if (maze.getFishLeft() == 0) {
            Blocks.cat(cat.getX(), cat.getY(), green, "^o^");
        } else {
            Blocks.cat(cat.getX(), cat.getY(), orange, cat.getFace());
        }
        for (Dog dog : dogs) {
            if (dog.isAsleep()) {
                Blocks.dog(dog.getX(), dog.getY(), dog.getColour(), "zzz");
            } else {
                Blocks.dog(dog.getX(), dog.getY(), dog.getColour(), dog.getFace());
            }
        }
        String hearts = "";
        for (int i = 0; i < lives; i++) {
            hearts = hearts + "<3 ";
        }
        Blocks.say(hearts + "  score " + score + "   " + maze.getFishLeft() + " fish to go");
        Blocks.say(message);
    }

    // The name of the game, a heart for each life, and the score.
    private String drawTop() {
        String text = Screen.ink(orange, "^_^ CATVENTURE") + "   ";
        for (int i = 0; i < lives; i++) {
            text = text + Screen.ink(red, "<3 ");
        }
        return text + "  score " + score + "\n";
    }

    // This bar is the goal: fill it up to win.
    private String drawFishBar() {
        int barLength = 40;
        int full = barLength * maze.getFishEaten() / maze.getFishAtStart();
        String text = Screen.ink(aqua, "><> ");
        for (int i = 0; i < barLength; i++) {
            if (i < full) {
                text = text + Screen.block(aqua, " ");
            } else {
                text = text + Screen.block(grey, " ");
            }
        }
        return text + " " + maze.getFishLeft() + " to go\n";
    }

    private String drawMessage() {
        if (lives == 0) {
            return Screen.block(red, "  " + message + "  ");
        }
        if (maze.getFishLeft() == 0) {
            return Screen.block(green, "  " + message + "  ");
        }
        return Screen.ink(yellow, message);
    }

    // Every square is 3 letters wide: just enough room for a face.
    private String drawSquare(int x, int y) {
        for (Dog dog : dogs) {
            if (dog.getX() == x && dog.getY() == y) {
                if (dog.isAsleep()) {
                    return Screen.block(dog.getColour(), "zzz");
                }
                return Screen.block(dog.getColour(), dog.getFace());
            }
        }
        if (cat.getX() == x && cat.getY() == y) {
            if (maze.getFishLeft() == 0) {
                return Screen.block(green, "^o^");
            }
            return Screen.block(orange, cat.getFace());
        }
        if (maze.isWall(x, y)) {
            return Screen.block(blue, "   ");
        }
        if (maze.isFish(x, y)) {
            // Every second fish is darker, so you can tell them apart.
            if ((x + y) % 2 == 0) {
                return Screen.ink(aqua, "><>");
            }
            return Screen.ink(teal, "><>");
        }
        return "   ";
    }
}
