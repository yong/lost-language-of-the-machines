// The smallest 3D program. Run it with:   ./play3d.sh HelloBlocks
public class HelloBlocks {
    public static void main(String[] args) {
        // A tower, 4 blocks high
        for (int height = 0; height < 4; height++) {
            Blocks.put(2, 0, height, "brick");
        }
        Blocks.put(2, 0, 4, "gold");

        Blocks.cat(0, 2, 208, "^_^");
        Blocks.dog(4, 2, 196, "o.o");
        Blocks.say("Hello, world!");
        Blocks.show();
    }
}
