// THE BORING BOX. You do not need to read this file to understand the game.
// It does the fiddly jobs: colours, reading keys, and tidying up afterwards.
class Screen {
    // Colours are numbers from 0 to 255. Try some others!
    static final int BLUE = 18;
    static final int ORANGE = 208;
    static final int RED = 196;
    static final int PINK = 213;
    static final int YELLOW = 220;

    static String oldSettings = "";

    static String block(int colour, String text) {
        return "\033[1;38;5;16;48;5;" + colour + "m" + text + "\033[0m";
    }

    static void open() {
        oldSettings = stty("-g");
        if (!oldSettings.isEmpty()) stty("-icanon -echo");
        Runtime.getRuntime().addShutdownHook(new Thread(Screen::tidyUp));   // Ctrl-C too
        System.out.print("\033[?1049h\033[?25l");
    }

    // Leaving the program runs tidyUp.
    static void close() {
        System.exit(0);
    }

    static void tidyUp() {
        System.out.print("\033[?25h\033[?1049l");
        System.out.flush();
        if (!oldSettings.isEmpty()) stty(oldSettings);
    }

    // Draws on top of the old picture, so it does not flicker.
    static void show(String text) {
        System.out.print("\033[H" + text.replace("\n", "\033[K\n") + "\033[K\033[J");
        System.out.flush();
    }

    // The last key pressed, or a space if there was none.
    // Without stty (plain Windows) it waits for Enter, so each Enter is one frame.
    static char readKey() throws Exception {
        String typed = "";
        if (oldSettings.isEmpty()) {
            int c = System.in.read();
            while (c != '\n') {
                if (c == -1) return 'q';
                typed += (char) c;
                c = System.in.read();
            }
        } else {
            while (System.in.available() > 0) typed += (char) System.in.read();
        }
        // An arrow key arrives as 3 letters: Escape, then [ or O, then A B C or D.
        typed = typed.replaceAll("\033[\\[O]A", "w").replaceAll("\033[\\[O]B", "s")
                .replaceAll("\033[\\[O]C", "d").replaceAll("\033[\\[O]D", "a")
                .trim().toLowerCase();
        if (typed.isEmpty()) return ' ';
        return typed.charAt(typed.length() - 1);
    }

    static String stty(String settings) {
        try {
            Process process = new ProcessBuilder("sh", "-c", "stty " + settings)
                    .redirectInput(ProcessBuilder.Redirect.INHERIT).start();
            String answer = new String(process.getInputStream().readAllBytes()).trim();
            return process.waitFor() == 0 ? answer : "";
        } catch (Exception e) {
            return "";
        }
    }
}
