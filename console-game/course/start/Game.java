public class Game {
    static Animal cat = new Animal(7, 9);

    static void draw() {
        Maze.build();

        World.say("Where is the cat?");
    }
}
