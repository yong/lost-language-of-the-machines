package catventure;

import java.io.IOException;

/**
 * The fiddly part: borrowing the terminal and giving it back as we found it.
 * AutoCloseable lets Main use try-with-resources, so close() always runs.
 */
public final class Terminal implements AutoCloseable {
    private final String savedSettings;
    private final Thread onCtrlC = new Thread(this::restore);

    public Terminal() {
        savedSettings = stty("-g");
        if (hasInstantKeys()) {
            stty("-icanon -echo min 1");
        }
        Runtime.getRuntime().addShutdownHook(onCtrlC);
        System.out.print("\033[?1049h\033[?25l\033[2J"); // spare screen, no cursor, clear
        System.out.flush();
    }

    /** False where there is no stty, such as plain Windows. */
    public boolean hasInstantKeys() {
        return !savedSettings.isEmpty();
    }

    /** Draws over the last frame instead of clearing first, which would flicker. */
    public void draw(String frame) {
        String eraseRestOfLine = "\033[K";
        System.out.print("\033[H"
                + frame.replace(System.lineSeparator(), eraseRestOfLine + System.lineSeparator())
                + eraseRestOfLine + "\033[J");
        System.out.flush();
    }

    @Override
    public void close() {
        Runtime.getRuntime().removeShutdownHook(onCtrlC);
        restore();
    }

    private void restore() {
        System.out.print("\033[?25h\033[?1049l");
        System.out.flush();
        if (hasInstantKeys()) {
            stty(savedSettings);
        }
    }

    /** Runs the Unix stty tool; returns what it printed, or "" if it failed. */
    private static String stty(String arguments) {
        try {
            Process process = new ProcessBuilder("sh", "-c", "stty " + arguments)
                    .redirectInput(ProcessBuilder.Redirect.INHERIT)
                    .start();
            String output = new String(process.getInputStream().readAllBytes()).strip();
            return process.waitFor() == 0 ? output : "";
        } catch (IOException e) {
            return "";
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return "";
        }
    }
}
