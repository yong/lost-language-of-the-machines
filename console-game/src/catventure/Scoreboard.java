package catventure;

/** Listens to events. The cat has no idea she is being scored. */
public final class Scoreboard {
    private int score;
    private int lives = 3;
    private String message = "Eat every fish! Steer to start.";

    public void record(GameEvent event) {
        switch (event) {
            case GameEvent.FishEaten() -> score += 10;
            case GameEvent.CatnipEaten() -> {
                score += 50;
                message = "CATNIP! Boop the dogs!";
            }
            case GameEvent.DogBooped(String dogName) -> {
                score += 200;
                message = "Booped " + dogName + "!";
            }
            case GameEvent.CatCaught(String dogName) -> {
                lives--;
                message = lives > 0 ? dogName + " caught you!" : "GAME OVER - " + dogName + " got you";
            }
            case GameEvent.MazeCleared() -> message = "YOU WIN! Not one fish left.";
        }
    }

    public int score() {
        return score;
    }

    public int lives() {
        return lives;
    }

    public String message() {
        return message;
    }
}
