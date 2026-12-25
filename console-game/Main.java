// START HERE. The game goes round and round this loop, about 7 times a second.
public class Main {
    // Every Java program starts at a line like this one. Just copy it for now.
    public static void main(String[] args) throws Exception {
        boolean in3D = args.length > 0;   // ./play3d.sh starts us with the word "3d"
        if (!in3D) {
            Screen.open();
        }

        Game game = new Game();
        String moves = "";         // every move so far, like "aaawwd"
        char steer = ' ';          // the last way you steered
        boolean paused = false;
        boolean running = true;

        while (running) {
            // 1. Draw
            if (in3D) {
                game.draw3D();
                Blocks.show();
            } else {
                Screen.show(game.draw());
            }
            Thread.sleep(140);     // wait 140 thousandths of a second

            // 2. Read a key
            char key;
            if (in3D) {
                key = Blocks.readKey();
            } else {
                key = Screen.readKey();
            }
            boolean playOneFrame = false;

            if (key == 'w' || key == 'a' || key == 's' || key == 'd') {
                steer = key;
            }
            if (key == 'p') {
                paused = !paused;  // ! means "not", so this flips it
            }
            if (key == '.') {
                paused = true;
                playOneFrame = true;
            }
            if (key == ',' && moves.length() > 0) {
                // Time travel! Rub out the last move, then replay all the others.
                paused = true;
                moves = moves.substring(0, moves.length() - 1);
                game = new Game();
                for (int i = 0; i < moves.length(); i++) {
                    game.playFrame(moves.charAt(i));
                }
            }
            if (key == 'r') {
                game = new Game();
                moves = "";
                steer = ' ';
                paused = false;
            }
            if (key == 'q') {
                running = false;
            }

            // 3. Play one frame
            if (!paused) {
                playOneFrame = true;
            }
            if (steer == ' ' || game.isOver()) {
                playOneFrame = false;   // not started yet, or finished
            }
            if (playOneFrame) {
                game.playFrame(steer);
                moves = moves + steer;
            }
        }

        System.exit(0);
    }
}
