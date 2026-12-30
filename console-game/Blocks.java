import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.concurrent.Executors;

// THE OTHER BORING BOX. Like System.out.println, but for a 3D world.
//
//   Blocks.put(3, 4, "stone");          a block at x 3, y 4
//   Blocks.put(3, 4, 1, "wood");        another on top of it, 1 higher
//   Blocks.cat(5, 4, 208, "^_^");       a cat: x, y, colour, face
//   Blocks.dog(6, 4, 196, "o.o");       a dog
//   Blocks.say("Hello!");               words at the top of the window
//   Blocks.show();                      done! show it all
//
// Blocks: stone brick wood gold grass dirt sand leaves snow water, and "milk" (a bottle).
//
// You do not need to read any further. It opens a page in your web browser and
// sends it those lines as text. The page (web/blocks.js) does the drawing.
public class Blocks {
    private static final int PORT = 8123;
    private static final List<String> FILES =
            List.of("java.html", "blocks.css", "three.min.js", "blocks.js", "play.js", "controls.js");

    private static final Object lock = new Object();
    private static StringBuilder lines = new StringBuilder();
    private static String frame = "";
    private static int frameNumber = 0;
    private static int watchers = 0;
    private static char lastKey = ' ';
    private static boolean open = false;
    private static boolean usesKeys = false;

    public static void put(int x, int y, String what) {
        put(x, y, 0, what);
    }

    public static void put(int x, int y, int height, String what) {
        add("put " + x + " " + y + " " + height + " " + what);
    }

    public static void cat(int x, int y, int colour, String face) {
        add("cat " + x + " " + y + " " + colour + " " + face);
    }

    public static void dog(int x, int y, int colour, String face) {
        add("dog " + x + " " + y + " " + colour + " " + face);
    }

    public static void say(String words) {
        add("say " + words);
    }

    public static void show() {
        openWindow();
        if (usesKeys) {
            add("keys");   // tells the page to show its controls
        }
        synchronized (lock) {
            frame = lines.toString();
            lines = new StringBuilder();
            frameNumber++;
            lock.notifyAll();
        }
    }

    // The last key pressed: w a s d (or an arrow), p r . , or a space for none.
    public static char readKey() {
        openWindow();
        usesKeys = true;
        synchronized (lock) {
            char key = lastKey;
            lastKey = ' ';
            return key;
        }
    }

    private static void add(String line) {
        lines.append(line.replace('\n', ' ').replace('\r', ' ')).append('\n');
    }

    private static void openWindow() {
        if (open) {
            return;
        }
        open = true;
        if (!Files.exists(Path.of("web", "blocks.js"))) {
            System.out.println("I can't find the web folder. Run this from the console-game folder.");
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
        server.createContext("/", Blocks::sendFile);
        server.createContext("/key", Blocks::receiveKey);
        server.createContext("/frames", Blocks::sendFrames);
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
        if (name.isEmpty()) {
            name = "java.html";
        }
        if (!FILES.contains(name)) {
            exchange.sendResponseHeaders(404, -1);
            exchange.close();
            return;
        }
        byte[] file = Files.readAllBytes(Path.of("web", name));
        String type = name.endsWith("html") ? "text/html" : name.endsWith("css") ? "text/css" : "text/javascript";
        exchange.getResponseHeaders().set("Content-Type", type + "; charset=utf-8");
        exchange.getResponseHeaders().set("Cache-Control", "no-cache");
        exchange.sendResponseHeaders(200, file.length);
        try (OutputStream out = exchange.getResponseBody()) {
            out.write(file);
        }
    }

    private static void receiveKey(HttpExchange exchange) throws IOException {
        int key = exchange.getRequestBody().read();
        synchronized (lock) {
            if (key > ' ' && key < 127) {
                lastKey = (char) key;
            }
        }
        exchange.sendResponseHeaders(204, -1);
        exchange.close();
    }

    // Keeps the line open and sends every new frame down it.
    private static void sendFrames(HttpExchange exchange) throws IOException {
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
                    while (sent == frameNumber) {
                        lock.wait();
                    }
                    sent = frameNumber;
                    next = frame;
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
