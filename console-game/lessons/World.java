import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Executors;

// THE BORING BOX. Use it like System.out.println. You do not need to read it.
//
//   World.cube(x, y, z, color)                        one small cube
//   World.box(x, y, z, width, height, depth, color)   lots of them at once
//   World.rgb(red, green, blue)                       mixes a color, 0 to 255
//   World.say("Hello")                                words at the top
//   World.key()                                       the last key pressed
//   World.show()                                      done! show the picture
//   World.show(90)                                    show it for a moment, then
//                                                     start a new, empty one
//
// It sends your boxes as text to a page in your browser, and the page
// (web/world.js) draws them.
public class World {
    private static final int PORT = 8124;
    private static final int EDGE = 1000;
    private static final int MOST_BOXES = 100_000;
    private static final Map<String, Path> FILES = Map.of(
            "", Path.of("web", "world.html"),
            "world.css", Path.of("web", "world.css"),
            "world.js", Path.of("web", "world.js"),
            "three.min.js", Path.of("..", "web", "three.min.js"));

    private static final Object lock = new Object();
    private static StringBuilder lines = new StringBuilder();
    private static int boxes = 0;
    private static String picture = "";
    private static int pictureNumber = 0;
    private static int watchers = 0;
    private static char lastKey = ' ';
    private static boolean paused = false;
    private static boolean oneMore = false;
    private static boolean open = false;
    private static boolean reminding = false;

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
        add("box " + x + " " + y + " " + z + " " + width + " " + height + " " + depth + " " + (color & 0xFFFFFF));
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
        add("say " + words.replace('\n', ' ').replace('\r', ' '));
    }

    // w a s d (the arrow keys count too), any other letter, or a space for none
    public static char key() {
        openWindow();
        synchronized (lock) {
            char key = lastKey;
            lastKey = ' ';
            return key;
        }
    }

    public static void show() {
        send();
    }

    public static void show(int thousandths) {
        add("wait " + thousandths);
        send();
        if (recording()) {
            return;
        }
        try {
            Thread.sleep(Math.max(1, thousandths));
            // The pause button on the page stops the flipbook here.
            synchronized (lock) {
                while (paused && !oneMore) {
                    lock.wait();
                }
                oneMore = false;
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    private static void add(String line) {
        lines.append(line).append('\n');
        if (!reminding) {
            reminding = true;
            Runtime.getRuntime().addShutdownHook(new Thread(() -> {
                if (pictureNumber == 0 && boxes > 0) {
                    System.out.println("You drew something, but never said World.show(), so there is nothing to see.");
                }
            }));
        }
    }

    private static void send() {
        openWindow();
        synchronized (lock) {
            pictureNumber++;
            picture = "picture " + pictureNumber + "\n" + lines;
            lines = new StringBuilder();
            boxes = 0;
            lock.notifyAll();
        }
        if (recording()) {
            try {
                Files.writeString(Path.of(System.getProperty("record")), picture + "\n",
                        StandardOpenOption.CREATE, StandardOpenOption.APPEND);
            } catch (IOException e) {
                throw new IllegalStateException(e);
            }
        }
    }

    // record.sh saves the pictures in a file, for the web page, with no window.
    private static boolean recording() {
        return System.getProperty("record") != null;
    }

    private static void openWindow() {
        if (open || recording()) {
            return;
        }
        open = true;
        if (!Files.exists(Path.of("web", "world.js"))) {
            System.out.println("I can't find the web folder. Run this from the lessons folder.");
            System.exit(1);
        }
        // If your program crashes, say so and stop, instead of freezing.
        Thread.setDefaultUncaughtExceptionHandler((thread, problem) -> {
            problem.printStackTrace();
            System.exit(1);
        });
        HttpServer server = startServer();
        String address = "http://localhost:" + server.getAddress().getPort() + "/";
        System.out.println("Your world is at " + address + "   (Ctrl-C here to stop)");

        // A page left open from last time comes back by itself. Otherwise open one.
        synchronized (lock) {
            long giveUp = System.currentTimeMillis() + 1500;
            while (watchers == 0 && System.currentTimeMillis() < giveUp) {
                try {
                    lock.wait(100);
                } catch (InterruptedException e) {
                    return;
                }
            }
            if (watchers > 0) {
                return;
            }
        }
        openBrowser(address);
    }

    private static HttpServer startServer() {
        InetAddress thisComputerOnly = InetAddress.getLoopbackAddress();
        HttpServer server;
        try {
            server = HttpServer.create(new InetSocketAddress(thisComputerOnly, PORT), 0);
        } catch (IOException portIsBusy) {
            try {
                server = HttpServer.create(new InetSocketAddress(thisComputerOnly, 0), 0);
            } catch (IOException e) {
                throw new IllegalStateException("Could not open a window", e);
            }
        }
        server.createContext("/", World::sendFile);
        server.createContext("/key", World::receiveKey);
        server.createContext("/pictures", World::sendPictures);
        server.setExecutor(Executors.newCachedThreadPool());
        server.start();
        return server;
    }

    private static void openBrowser(String address) {
        String system = System.getProperty("os.name").toLowerCase();
        List<String> command = system.contains("mac") ? List.of("open", address)
                : system.contains("win") ? List.of("rundll32", "url.dll,FileProtocolHandler", address)
                : List.of("xdg-open", address);
        try {
            new ProcessBuilder(command)
                    .redirectErrorStream(true)
                    .redirectOutput(ProcessBuilder.Redirect.DISCARD)
                    .start();
        } catch (IOException e) {
            System.out.println("Open that address in your web browser.");
        }
    }

    private static void sendFile(HttpExchange exchange) throws IOException {
        String name = exchange.getRequestURI().getPath().substring(1);
        Path path = FILES.get(name);
        if (path == null) {
            exchange.sendResponseHeaders(404, -1);
            exchange.close();
            return;
        }
        byte[] file = Files.readAllBytes(path);
        String type = name.isEmpty() ? "text/html" : name.endsWith("css") ? "text/css" : "text/javascript";
        exchange.getResponseHeaders().set("Content-Type", type + "; charset=utf-8");
        exchange.getResponseHeaders().set("Cache-Control", "no-cache");
        exchange.sendResponseHeaders(200, file.length);
        try (OutputStream out = exchange.getResponseBody()) {
            out.write(file);
        }
    }

    // Three keys are for the flipbook itself: "<" pause, ">" play, "." next.
    private static void receiveKey(HttpExchange exchange) throws IOException {
        int key = exchange.getRequestBody().read();
        synchronized (lock) {
            if (key == '<') {
                paused = true;
            } else if (key == '>') {
                paused = false;
            } else if (key == '.') {
                paused = true;
                oneMore = true;
            } else if (key > ' ' && key < 127) {
                lastKey = (char) key;
            }
            lock.notifyAll();
        }
        exchange.sendResponseHeaders(204, -1);
        exchange.close();
    }

    // Keeps the line open and sends every new picture down it.
    private static void sendPictures(HttpExchange exchange) throws IOException {
        exchange.getResponseHeaders().set("Content-Type", "text/event-stream; charset=utf-8");
        exchange.getResponseHeaders().set("Cache-Control", "no-store");
        exchange.sendResponseHeaders(200, 0);
        synchronized (lock) {
            watchers++;
            lock.notifyAll();
        }
        try (OutputStream out = exchange.getResponseBody()) {
            out.write("retry: 500\n\n".getBytes(StandardCharsets.UTF_8));
            out.flush();
            int sent = 0;
            while (true) {
                String next;
                synchronized (lock) {
                    while (sent == pictureNumber) {
                        lock.wait();
                    }
                    sent = pictureNumber;
                    next = picture;
                }
                String message = "data: " + next.strip().replace("\n", "\ndata: ") + "\n\n";
                out.write(message.getBytes(StandardCharsets.UTF_8));
                out.flush();
            }
        } catch (IOException | InterruptedException pageClosed) {
            // Nothing to do: they closed the page.
        } finally {
            synchronized (lock) {
                watchers--;
            }
        }
    }
}
