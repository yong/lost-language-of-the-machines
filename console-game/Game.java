// The rules of the game, and how to draw it.
class Game {
    // Colours are numbers from 0 to 255. Try some others!
    int blue = 18;
    int orange = 208;
    int red = 196;
    int pink = 213;
    int yellow = 220;

    // The two numbers after maze are x and y: where the animal starts.
    Maze maze = new Maze();
    Cat cat = new Cat(maze, 9, 13);

    // All three fit in one list of Dogs, because a SneakyDog IS a Dog.
    // The last number is how many frames it naps before the chase.
    Dog[] dogs = {
        new Dog(maze, 9, 7, red, 15),
        new SneakyDog(maze, 8, 9, pink, 30),
        new SillyDog(maze, 10, 9, yellow, 45),
    };

    int score = 0;
    int lives = 3;
    String message = "Eat every fish! Steer with the arrow keys.";

    // One frame: everybody takes one turn.
    void playFrame(char steer) {
        cat.move(steer);

        if (maze.isFish(cat.x, cat.y)) {
            maze.eatFish(cat.x, cat.y);
            score = score + 10;
        }

        // Same words, "dog.move", but each kind of dog does it its own way.
        for (Dog dog : dogs) {
            if (!catIsCaught()) {
                dog.move(cat);
            }
        }

        if (maze.fishLeft == 0) {
            message = "YOU WIN! Not one fish left.";
        } else if (catIsCaught()) {
            loseLife();
        }
    }

    boolean catIsCaught() {
        for (Dog dog : dogs) {
            if (dog.nap == 0 && dog.isTouching(cat)) {
                return true;
            }
        }
        return false;
    }

    void loseLife() {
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

    boolean isOver() {
        return lives == 0 || maze.fishLeft == 0;
    }

    // Builds the whole screen as text, one square at a time.
    // "\n" means "start a new line".
    String draw() {
        String text = "CATVENTURE   score " + score + "   lives " + lives + "\n";
        for (int y = 0; y < maze.squares.length; y++) {
            for (int x = 0; x < maze.squares[y].length; x++) {
                text = text + drawSquare(x, y);
            }
            text = text + "\n";
        }
        text = text + message + "\n";
        text = text + "arrows or WASD | P pause | . next frame | , go back | R again | Q quit\n";
        return text;
    }

    // Every square is 2 letters wide, so it looks square on the screen.
    String drawSquare(int x, int y) {
        for (Dog dog : dogs) {
            if (dog.x == x && dog.y == y) {
                if (dog.nap > 0) {
                    return Screen.block(dog.colour, "zz");
                }
                return Screen.block(dog.colour, "oo");
            }
        }
        if (cat.x == x && cat.y == y) {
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
