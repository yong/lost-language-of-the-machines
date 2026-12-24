// The rules of the game, and how to draw it.
public class Game {
    // Colours are numbers from 0 to 255. Try some others!
    private int blue = 18;
    private int orange = 208;
    private int red = 196;
    private int pink = 213;
    private int yellow = 220;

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
            message = "YOU WIN! Not one fish left.";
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
        String text = "CATVENTURE   score " + score + "   lives " + lives + "\n";
        for (int y = 0; y < maze.getHeight(); y++) {
            for (int x = 0; x < maze.getWidth(); x++) {
                text = text + drawSquare(x, y);
            }
            text = text + "\n";
        }
        text = text + message + "\n";
        text = text + "arrows or WASD | P pause | . next frame | , go back | R again | Q quit\n";
        return text;
    }

    // Every square is 2 letters wide, so it looks square on the screen.
    private String drawSquare(int x, int y) {
        for (Dog dog : dogs) {
            if (dog.getX() == x && dog.getY() == y) {
                if (dog.isAsleep()) {
                    return Screen.block(dog.getColour(), "zz");
                }
                return Screen.block(dog.getColour(), "oo");
            }
        }
        if (cat.getX() == x && cat.getY() == y) {
            return Screen.block(orange, "^^");
        }
        if (maze.isWall(x, y)) {
            return Screen.block(blue, "  ");
        }
        if (maze.isFish(x, y)) {
            return "o<";
        }
        return "  ";
    }
}
