// 5. THE CAT WALKS
//
// Nothing on a screen really moves. It is a flipbook:
// draw a picture, change a number, draw the next picture.
// Do it fast and your eyes do the rest.
public class Walk {
    public static void main(String[] args) {
        int x = 0;

        while (x < 38) {
            Wall.draw();

            // Two pictures stepping, two pictures
            // standing, and round again. x % 4 is what is
            // left over after sharing x into fours.
            if (x % 4 < 2) {
                Cat.step(x, 12);
            } else {
                Cat.stand(x, 12);
            }

            World.say("x is " + x);
            // Keep this picture up for 90 thousandths of a second
            World.show(90);

            x = x + 1;  // this is what makes her walk
        }

        Wall.draw();
        Cat.sit(x, 12);
        World.say("Phew. Time for a sit.");
        World.show();
    }
}

// She walks! But she goes where the program says, not
// where YOU say. That is what comes next.
//
// TRY THIS: change 90 to 500 and watch the flipbook
// slowly. Then change x + 1 to x + 2. What if you leave
// out Wall.draw() in the loop?
