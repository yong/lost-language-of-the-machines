package catventure;

/** The four personalities. Add your own here, then give it to a dog in Game. */
public final class Brains {
    private Brains() {
    }

    /** Runs straight at the cat. */
    public static final class Chaser implements Brain {
        @Override
        public Position target(Dog me, World world) {
            return world.catPosition();
        }
    }

    /** Aims in front of the cat, to cut her off. */
    public static final class Ambusher implements Brain {
        private static final int STEPS_AHEAD = 4;

        @Override
        public Position target(Dog me, World world) {
            return world.catPosition().ahead(world.catHeading(), STEPS_AHEAD);
        }
    }

    /** Smells something interesting. Somewhere. Everywhere. */
    public static final class Wanderer implements Brain {
        @Override
        public Position target(Dog me, World world) {
            return new Position(
                    world.random().nextInt(world.maze().width()),
                    world.random().nextInt(world.maze().height()));
        }
    }

    /** Brave from far away. Up close, remembers something to do in the corner. */
    public static final class Coward implements Brain {
        private static final int TOO_CLOSE = 5 * 5; // distances are squared
        private final Position corner;

        public Coward(Position corner) {
            this.corner = corner;
        }

        @Override
        public Position target(Dog me, World world) {
            boolean tooClose = me.position().distanceTo(world.catPosition()) < TOO_CLOSE;
            return tooClose ? corner : world.catPosition();
        }
    }
}
