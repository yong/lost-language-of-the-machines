// The rules of the game, and how to draw it.
class Game {
    Maze maze = new Maze();
    Cat cat = new Cat(maze, 9, 13);
    Dog[] dogs = {
        new Dog(maze, 9, 7, Screen.RED, 15),
        new SneakyDog(maze, 8, 9, Screen.PINK, 30),
        new SillyDog(maze, 10, 9, Screen.YELLOW, 45),
    };
    int score = 0;
    int lives = 3;
    String message = "Eat every fish! Steer to start.";

    // One frame: everybody moves one square.
    void playFrame(char steer) {
        cat.move(steer);
        if (maze.isFish(cat.x, cat.y)) {
            maze.eatFish(cat.x, cat.y);
            score += 10;
        }
        if (maze.fishLeft == 0) {
            message = "YOU WIN! Not one fish left.";
            return;
        }

        if (catIsCaught()) {
            loseLife();
            return;
        }
        for (Dog dog : dogs) {
            dog.move(cat);
            if (catIsCaught()) {
                loseLife();
                return;
            }
        }
    }

    boolean catIsCaught() {
        for (Dog dog : dogs) {
            if (dog.nap == 0 && dog.isTouching(cat)) return true;
        }
        return false;
    }

    void loseLife() {
        lives--;
        if (lives == 0) {
            message = "GAME OVER! Press R to try again.";
            return;
        }
        message = "Caught! Watch out for those dogs.";
        cat.goHome();
        for (Dog dog : dogs) {
            dog.goHome();
        }
    }

    boolean isOver() {
        return lives == 0 || maze.fishLeft == 0;
    }

    // Builds the whole screen as text, one square at a time.
    String draw() {
        String text = "CATVENTURE   score " + score + "   lives " + lives + "\n";
        for (int y = 0; y < maze.squares.length; y++) {
            for (int x = 0; x < maze.squares[y].length; x++) {
                text += drawSquare(x, y);
            }
            text += "\n";
        }
        return text + message + "\n";
    }

    // Every square is 2 letters wide, so it looks square on the screen.
    String drawSquare(int x, int y) {
        for (Dog dog : dogs) {
            if (dog.x == x && dog.y == y) {
                if (dog.nap > 0) return Screen.block(dog.colour, "zz");
                return Screen.block(dog.colour, "oo");
            }
        }
        if (cat.x == x && cat.y == y) return Screen.block(Screen.ORANGE, "^^");
        if (maze.isWall(x, y)) return Screen.block(Screen.BLUE, "  ");
        if (maze.isFish(x, y)) return "o<";
        return "  ";
    }
}
