package catventure;

/** What the player can ask for, whichever key they used to ask it. */
public sealed interface Command {
    record Steer(Direction direction) implements Command {
    }

    enum Button implements Command {
        PAUSE, NEXT_FRAME, PREVIOUS_FRAME, RESTART, QUIT
    }
}
