package catventure;

/**
 * Things that can happen in one frame. "sealed" means this is the whole list,
 * so if you add an event, the compiler points at every switch that forgot it.
 */
public sealed interface GameEvent {
    record FishEaten() implements GameEvent {
    }

    record CatnipEaten() implements GameEvent {
    }

    record DogBooped(String dogName) implements GameEvent {
    }

    record CatCaught(String dogName) implements GameEvent {
    }

    record MazeCleared() implements GameEvent {
    }
}
