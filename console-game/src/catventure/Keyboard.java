package catventure;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

/** Turns raw characters into Commands. */
public final class Keyboard {
    private final boolean instant;

    /** @param instant true if keys arrive as they are pressed, without Enter */
    public Keyboard(boolean instant) {
        this.instant = instant;
    }

    /**
     * With instant keys: everything pressed since last time, without waiting.
     * Without them: waits for a line, and the Enter itself plays one frame.
     */
    public List<Command> read() throws IOException {
        StringBuilder typed = new StringBuilder();
        if (instant) {
            while (System.in.available() > 0) {
                typed.append((char) System.in.read());
            }
        } else {
            int c;
            do {
                c = System.in.read();
                if (c == -1) {
                    return List.of(Command.Button.QUIT);
                }
                typed.append((char) c);
            } while (c != '\n');
        }
        return translate(typed.toString());
    }

    static List<Command> translate(String typed) {
        // An arrow key arrives as three characters: Escape, [ or O, then a letter.
        String keys = typed
                .replaceAll("\033[\\[O]A", "w")
                .replaceAll("\033[\\[O]B", "s")
                .replaceAll("\033[\\[O]C", "d")
                .replaceAll("\033[\\[O]D", "a")
                .toLowerCase();
        List<Command> commands = new ArrayList<>();
        for (char key : keys.toCharArray()) {
            switch (key) {
                case 'w' -> commands.add(new Command.Steer(Direction.UP));
                case 'a' -> commands.add(new Command.Steer(Direction.LEFT));
                case 's' -> commands.add(new Command.Steer(Direction.DOWN));
                case 'd' -> commands.add(new Command.Steer(Direction.RIGHT));
                case 'p', ' ' -> commands.add(Command.Button.PAUSE);
                case '.', '\n' -> commands.add(Command.Button.NEXT_FRAME);
                case ',' -> commands.add(Command.Button.PREVIOUS_FRAME);
                case 'r' -> commands.add(Command.Button.RESTART);
                case 'q' -> commands.add(Command.Button.QUIT);
                default -> {
                }
            }
        }
        return commands;
    }
}
