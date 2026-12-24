package catventure;

import java.io.IOException;

/** The game loop: read the keys, play a frame, draw it, wait. Repeat. */
public final class Main {
    private static final int MILLIS_PER_FRAME = 140;

    private TimeMachine time = newGame();
    private boolean paused;
    private boolean running = true;
    private Direction steer;

    public static void main(String[] args) throws IOException, InterruptedException {
        new Main().run();
    }

    private static TimeMachine newGame() {
        return new TimeMachine(Maze.LEVEL_ONE, System.nanoTime());
    }

    private void run() throws IOException, InterruptedException {
        Renderer renderer = new Renderer();
        try (Terminal terminal = new Terminal()) {
            boolean instantKeys = terminal.hasInstantKeys();
            Keyboard keyboard = new Keyboard(instantKeys);
            paused = !instantKeys; // without instant keys, Enter plays each frame

            while (running) {
                terminal.draw(renderer.frame(time.game(), time.frame(), paused));
                if (instantKeys) {
                    Thread.sleep(MILLIS_PER_FRAME);
                }
                for (Command command : keyboard.read()) {
                    obey(command);
                }
                boolean waitingForFirstKey = time.frame() == 0 && steer == null;
                if (!paused && !waitingForFirstKey) {
                    playFrame();
                }
            }
        }
    }

    private void obey(Command command) {
        switch (command) {
            case Command.Steer(Direction direction) -> steer = direction;
            case Command.Button button -> {
                switch (button) {
                    case PAUSE -> paused = !paused;
                    case NEXT_FRAME -> {
                        paused = true;
                        playFrame();
                    }
                    case PREVIOUS_FRAME -> {
                        paused = true;
                        time.back();
                    }
                    case RESTART -> time = newGame();
                    case QUIT -> running = false;
                }
            }
        }
    }

    private void playFrame() {
        time.forward(steer);
        steer = null;
    }
}
