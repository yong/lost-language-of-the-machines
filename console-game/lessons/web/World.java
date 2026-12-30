import org.teavm.jso.JSBody;

// THE BORING BOX, for the web page. Same six commands and same messages as
// ../World.java, but it hands each picture to run.js, not to a server.
public class World {
    private static final int EDGE = 1000;
    private static final int MOST_BOXES = 100_000;
    private static StringBuilder lines = new StringBuilder();
    private static int boxes = 0;
    private static int pictureNumber = 0;

    @JSBody(params = "text", script = "self.gotPicture(text);")
    private static native void send(String text);

    @JSBody(script = "return self.takeKey();")
    private static native int takeKey();

    @JSBody(script = "return self.mustWait();")
    private static native boolean mustWait();

    public static void cube(int x, int y, int z, int color) {
        box(x, y, z, 1, 1, 1, color);
    }

    public static void box(int x, int y, int z, int width, int height, int depth, int color) {
        if (width < 1 || height < 1 || depth < 1) {
            throw new IllegalArgumentException("A box must be at least 1 wide, 1 high and 1 deep. This one is "
                    + width + " wide, " + height + " high and " + depth + " deep.");
        }
        if (y < 0) {
            throw new IllegalArgumentException("y is " + y + ", and that is under the paper. The lowest y is 0.");
        }
        if (Math.abs(x) > EDGE || y > EDGE || Math.abs(z) > EDGE
                || width > EDGE || height > EDGE || depth > EDGE) {
            throw new IllegalArgumentException("That box is too far away or too big. Keep every number under " + EDGE + ".");
        }
        boxes++;
        if (boxes > MOST_BOXES) {
            throw new IllegalStateException("That is more than " + MOST_BOXES
                    + " boxes in one picture. Did you forget World.show(90) in your loop?");
        }
        lines.append("box " + x + " " + y + " " + z + " " + width + " " + height + " " + depth + " "
                + (color & 0xFFFFFF) + "\n");
    }

    public static int rgb(int red, int green, int blue) {
        check("red", red);
        check("green", green);
        check("blue", blue);
        return red * 65536 + green * 256 + blue;
    }

    private static void check(String name, int amount) {
        if (amount < 0 || amount > 255) {
            throw new IllegalArgumentException("Colors go from 0 to 255, but " + name + " is " + amount + ".");
        }
    }

    public static void say(String words) {
        lines.append("say " + words.replace('\n', ' ').replace('\r', ' ') + "\n");
    }

    public static char key() {
        return (char) takeKey();
    }

    public static void show() {
        pictureNumber++;
        send("picture " + pictureNumber + "\n" + lines);
        lines = new StringBuilder();
        boxes = 0;
    }

    public static void show(int thousandths) {
        lines.append("wait " + thousandths + "\n");
        show();
        try {
            Thread.sleep(Math.max(1, thousandths));
            while (mustWait()) {      // the Pause button
                Thread.sleep(20);
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    static boolean forgotToShow() {
        return pictureNumber == 0 && boxes > 0;
    }
}
