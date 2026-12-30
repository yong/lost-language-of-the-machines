import org.teavm.jso.JSBody;

// THE BORING BOX. Students use it and never need to read it.
//
//   World.color(red, green, blue)                pick up a color, 0 to 255
//   World.box(x, y, z, width, height, depth)     put a box there
//   World.turn(x, z, way)                        turn the square there to face
//                                                'w', 'a', 's' or 'd'
//   World.say("Hello")                           words at the top
//   World.key()                                  the key held down, or ' '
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
    private static char key = ' ';
    private static int turnX = 0;
    private static int turnZ = 0;
    private static char way = 'd';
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
                    + " boxes in one picture. Is there a loop that never ends?");
        }
        // Everything is drawn facing right. Turning spins the 8 by 8 square that
        // stands at turnX, turnZ, and all the boxes that belong to it.
        int right = x - turnX;
        int near = z - turnZ;
        if (way == 'a') {
            x = turnX + 8 - right - width;
            z = turnZ + 8 - near - depth;
        } else if (way == 's') {
            x = turnX + 8 - near - depth;
            z = turnZ + right;
        } else if (way == 'w') {
            x = turnX + near;
            z = turnZ + 8 - right - width;
        }
        if (way == 's' || way == 'w') {
            int swap = width;
            width = depth;
            depth = swap;
        }
        lines.append("box " + x + " " + y + " " + z + " " + width + " " + height + " " + depth + " " + color + "\n");
    }

    // Lasts until the next turn, or the end of the picture.
    public static void turn(int x, int z, char newWay) {
        if ("wasd".indexOf(newWay) < 0) {
            throw new IllegalArgumentException("World.turn knows 'w', 'a', 's' and 'd', but not '" + newWay + "'.");
        }
        turnX = x;
        turnZ = z;
        way = newWay;
    }

    // Like a speech bubble: the newest words win.
    public static void say(String words) {
        said = String.valueOf(words).replace('\n', ' ').replace('\r', ' ');
    }

    // The same answer all through one picture, however often it is asked.
    public static char key() {
        return key;
    }

    static void startPicture() {
        lines = new StringBuilder();
        boxes = 0;
        said = "";
        color = GRAY;
        way = 'd';
        key = (char) takeKey();
    }

    static void endPicture() {
        pictureNumber++;
        send("picture " + pictureNumber + "\n" + lines + (said.isEmpty() ? "" : "say " + said + "\n"));
    }

    static void rest() throws InterruptedException {
        Thread.sleep(gap());
        while (mustWait()) {      // the Pause button
            Thread.sleep(20);
        }
    }
}
