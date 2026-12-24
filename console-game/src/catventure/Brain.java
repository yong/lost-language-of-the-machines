package catventure;

/**
 * Polymorphism: every dog asks its brain the same question, "where should I
 * head?", and each brain gives a different answer.
 *
 * An interface with one method can also be written as a lambda:
 *     Brain homesick = (me, world) -> new Position(1, 1);
 */
@FunctionalInterface
public interface Brain {
    Position target(Dog me, World world);
}
