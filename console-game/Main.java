// START HERE. The game goes round and round this loop, about 7 times a second.
class Main {
    public static void main(String[] args) throws Exception {
        Screen.open();

        Game game = new Game();
        String moves = "";       // every move so far, like "aaawwd"
        char steer = ' ';        // the last way you steered
        boolean paused = false;

        while (true) {
            // 1. Draw
            Screen.show(game.draw() + "arrows or WASD | P pause | . next frame | , go back | R again | Q quit");
            Thread.sleep(140);

            // 2. Read a key
            char key = Screen.readKey();
            boolean oneFrame = false;

            if (key == 'q') break;
            if (key == 'p') paused = !paused;
            if (key == 'w' || key == 'a' || key == 's' || key == 'd') steer = key;
            if (key == '.') {
                paused = true;
                oneFrame = true;
            }
            if (key == ',' && moves.length() > 0) {
                // Time travel! Rub out the last move, then replay all the others.
                paused = true;
                moves = moves.substring(0, moves.length() - 1);
                game = new Game();
                for (char move : moves.toCharArray()) {
                    game.playFrame(move);
                }
            }
            if (key == 'r') {
                game = new Game();
                moves = "";
                steer = ' ';
                paused = false;
            }

            // 3. Play one frame
            if ((!paused || oneFrame) && steer != ' ' && !game.isOver()) {
                game.playFrame(steer);
                moves += steer;
            }
        }

        Screen.close();
    }
}
