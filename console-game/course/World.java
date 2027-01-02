import org.teavm.jso.JSBody;

// THE BORING BOX. Students use it and never need to read it.
//
//   World.color(red, green, blue)                pick up a color, 0 to 255
//   World.goTo(x, y, z)                          start drawing from here
//   World.box(x, y, z, width, height, depth)     put a box there
//   World.say("Hello")                           words at the top
//   World.left() right() up() down()             are you steering that way?
//   World.dice(6)                                1, 2, 3, 4, 5 or 6
//
// The world keeps asking the student's draw() what it looks like now. Every
// answer starts from an empty world. StartHere (in web/app.js) does the asking.
public class World {
    private static final int EDGE = 1000;
    private static final int MOST_BOXES = 100_000;
    private static final int GRAY = 0x8C919B;
    private static StringBuilder lines = new StringBuilder();
    private static String said = "";
    private static int boxes = 0;
    private static int color = GRAY;
    private static int startX = 0, startY = 0, startZ = 0;
    private static char key = ' ';
    private static boolean asked = false;
    private static int pictureNumber = 0;

    @JSBody(params = "text", script = "self.gotPicture(text);")
    private static native void send(String text);

    @JSBody(script = "return self.takeKey();")
    private static native int takeKey();

    @JSBody(script = "return self.mustWait();")
    private static native boolean mustWait();

    @JSBody(script = "return self.gap();")
    private static native int gap();

    public static void color(int red, int green, int blue) {
        check("red", red);
        check("green", green);
        check("blue", blue);
        color = red * 65536 + green * 256 + blue;
    }

    private static void check(String name, int amount) {
        if (amount < 0 || amount > 255) {
            throw new IllegalArgumentException("Colors go from 0 to 255, but " + name + " is " + amount + ".");
        }
    }

    public static void box(int x, int y, int z, int width, int height, int depth) {
        if (width < 1 || height < 1 || depth < 1) {
            throw new IllegalArgumentException("A box must be at least 1 wide, 1 high and 1 deep. This one is "
                    + width + " wide, " + height + " high and " + depth + " deep.");
        }
        if (startY + y < 0) {
            throw new IllegalArgumentException("y is " + y + ", and that is under the paper. The lowest y is 0.");
        }
        if (Math.abs(startX + x) > EDGE || startY + y > EDGE || Math.abs(startZ + z) > EDGE
                || width > EDGE || height > EDGE || depth > EDGE) {
            throw new IllegalArgumentException("That box is too far away or too big. Keep every number under " + EDGE + ".");
        }
        boxes++;
        if (boxes > MOST_BOXES) {
            throw new IllegalStateException("That is more than " + MOST_BOXES
                    + " boxes in one picture. Is there a loop that never ends?");
        }
        lines.append("box " + x + " " + y + " " + z + " " + width + " " + height + " " + depth + " " + color + "\n");
    }

    // Everything drawn after this starts here. The page sees each of these as one
    // thing: if it is somewhere else next time, it glides there and turns to look.
    public static void goTo(int x, int y, int z) {
        if (y < 0) {
            throw new IllegalArgumentException("y is " + y + ", and that is under the ground. The lowest y is 0.");
        }
        startX = x;
        startY = y;
        startZ = z;
        lines.append("go " + x + " " + y + " " + z + "\n");
    }

    // Like a speech bubble: the newest words win.
    public static void say(String words) {
        said = String.valueOf(words).replace('\n', ' ').replace('\r', ' ');
    }

    // Is somebody steering that way? The same answer all through one picture.
    public static boolean left() {
        return steers('a');
    }

    public static boolean right() {
        return steers('d');
    }

    public static boolean up() {
        return steers('w');
    }

    public static boolean down() {
        return steers('s');
    }

    private static boolean steers(char way) {
        asked = true;
        return key == way;
    }

    public static int dice(int sides) {
        if (sides < 1) {
            throw new IllegalArgumentException("A dice needs at least 1 side, and this one has " + sides + ".");
        }
        return 1 + (int) (Math.random() * sides);
    }

    static void startPicture() {
        lines = new StringBuilder();
        boxes = 0;
        asked = false;
        said = "";
        color = GRAY;
        startX = startY = startZ = 0;
        key = (char) takeKey();
    }

    static void endPicture() {
        pictureNumber++;
        send("picture " + pictureNumber + "\n" + (asked ? "key \n" : "")
                + (said.isEmpty() ? "" : "say " + said + "\n") + lines);
    }

    static void rest() throws InterruptedException {
        Thread.sleep(gap());
        while (mustWait()) {      // the Pause button
            Thread.sleep(20);
        }
    }
}
