// THE GAME. The same classes as the Java version, in the same order, with the
// same names. If you change a rule in one, change it in the other.

// Java's own dice, copied exactly, so SillyDog makes the same choices here.
class Random {
  constructor(seed) {
    this.seed = (BigInt(seed) ^ 0x5DEECE66Dn) & ((1n << 48n) - 1n);
  }
  next31() {
    this.seed = (this.seed * 0x5DEECE66Dn + 0xBn) & ((1n << 48n) - 1n);
    return Number(this.seed >> 17n);
  }
  nextInt(bound) {
    let roll = this.next31();
    while (roll - (roll % bound) + (bound - 1) > 0x7fffffff) {
      roll = this.next31();
    }
    return roll % bound;
  }
}

const PICTURE = [
  "###################",
  "#........#........#",
  "#.##.###.#.###.##.#",
  "#.................#",
  "#.##.#.#####.#.##.#",
  "#....#...#...#....#",
  "####.###.#.###.####",
  "####.#.......#.####",
  "#......#####......#",
  "####.#.......#.####",
  "####.#.#####.#.####",
  "#........#........#",
  "#.##.###.#.###.##.#",
  "#..#...........#..#",
  "##.#.#.#####.#.#.##",
  "#....#...#...#....#",
  "#.######.#.######.#",
  "#.................#",
  "###################",
];

class Maze {
  constructor() {
    this.squares = PICTURE.map(row => [...row]);
    this.fishAtStart = this.squares.flat().filter(s => s === '.').length;
    this.fishLeft = this.fishAtStart;
  }
  isWall(x, y) { return (this.squares[y]?.[x] ?? '#') === '#'; }
  isFish(x, y) { return this.squares[y][x] === '.'; }
  eatFish(x, y) {
    this.squares[y][x] = ' ';
    this.fishLeft--;
  }
}

class Animal {
  constructor(maze, x, y) {
    this.maze = maze;
    this.x = this.homeX = x;
    this.y = this.homeY = y;
    this.direction = 'a';
  }
  nextX(way) { return way === 'a' ? this.x - 1 : way === 'd' ? this.x + 1 : this.x; }
  nextY(way) { return way === 'w' ? this.y - 1 : way === 's' ? this.y + 1 : this.y; }
  canGo(way) { return !this.maze.isWall(this.nextX(way), this.nextY(way)); }
  step(way) {
    if (this.canGo(way)) {
      this.x = this.nextX(way);
      this.y = this.nextY(way);
      this.direction = way;
    }
  }
  goHome() {
    this.x = this.homeX;
    this.y = this.homeY;
  }
  isTouching(other) { return this.x === other.x && this.y === other.y; }
}

class Cat extends Animal {
  getFace() { return "^_^"; }
  move(steer) { this.step(this.canGo(steer) ? steer : this.direction); }
}

class Dog extends Animal {
  constructor(maze, x, y, colour, nap) {
    super(maze, x, y);
    this.colour = colour;
    this.nap = this.homeNap = nap;
    this.turns = 0;
  }
  isAsleep() { return this.nap > 0; }
  getFace() { return "o.o"; }
  targetX(cat) { return cat.x; }
  targetY(cat) { return cat.y; }
  move(cat) {
    if (this.isAsleep()) {
      this.nap--;
      return;
    }
    this.turns++;
    if (this.turns % 3 === 0) return;
    const goalX = this.targetX(cat);
    const goalY = this.targetY(cat);
    this.step(this.bestWay(goalX, goalY));
  }
  bestWay(goalX, goalY) {
    let best = this.opposite();
    let bestDistance = 999999;
    for (const way of ['w', 'a', 's', 'd']) {
      if (this.canGo(way) && way !== this.opposite()) {
        const distance = Math.abs(this.nextX(way) - goalX) + Math.abs(this.nextY(way) - goalY);
        if (distance < bestDistance) {
          best = way;
          bestDistance = distance;
        }
      }
    }
    return best;
  }
  opposite() { return { w: 's', s: 'w', a: 'd', d: 'a' }[this.direction]; }
  goHome() {
    super.goHome();
    this.nap = this.homeNap;
  }
}

class SneakyDog extends Dog {
  getFace() { return ">.>"; }
  targetX(cat) { return cat.direction === 'a' ? cat.x - 4 : cat.direction === 'd' ? cat.x + 4 : cat.x; }
  targetY(cat) { return cat.direction === 'w' ? cat.y - 4 : cat.direction === 's' ? cat.y + 4 : cat.y; }
}

class SillyDog extends Dog {
  dice = new Random(1);
  getFace() { return "@.@"; }
  targetX() { return this.dice.nextInt(19); }
  targetY() { return this.dice.nextInt(19); }
}

// The console's colour numbers, and what they look like on a web page.
const COLOURS = {
  19: '#0000af', 208: '#ff8700', 196: '#ff0000', 213: '#ff87ff', 220: '#ffd700',
  46: '#00ff00', 80: '#5fd7d7', 37: '#00afaf',
};

class Game {
  constructor() {
    this.maze = new Maze();
    this.cat = new Cat(this.maze, 9, 13);
    this.dogs = [
      new Dog(this.maze, 9, 7, 196, 15),
      new SneakyDog(this.maze, 8, 9, 213, 30),
      new SillyDog(this.maze, 10, 9, 220, 45),
    ];
    this.score = 0;
    this.lives = 3;
    this.message = "Eat every fish! Steer with the arrow keys.";
  }
  playFrame(steer) {
    const { maze, cat, dogs } = this;
    cat.move(steer);
    if (maze.isFish(cat.x, cat.y)) {
      maze.eatFish(cat.x, cat.y);
      this.score += 10;
    }
    for (const dog of dogs) {
      if (!this.catIsCaught()) dog.move(cat);
    }
    if (maze.fishLeft === 0) {
      this.message = "YOU WIN! Not one fish left. Press R to play again.";
    } else if (this.catIsCaught()) {
      this.loseLife();
    }
  }
  catIsCaught() { return this.dogs.some(dog => !dog.isAsleep() && dog.isTouching(this.cat)); }
  loseLife() {
    this.lives--;
    if (this.lives === 0) {
      this.message = "GAME OVER! Press R to try again.";
    } else {
      this.message = "Caught! Watch out for those dogs.";
      this.cat.goHome();
      this.dogs.forEach(dog => dog.goHome());
    }
  }
  isOver() { return this.lives === 0 || this.maze.fishLeft === 0; }

  // The same picture in 3D. Matches draw3D in Game.java, line for line.
  draw3D() {
    for (let y = 0; y < 19; y++) {
      for (let x = 0; x < 19; x++) {
        if (this.maze.isWall(x, y)) {
          Blocks.put(x, y, "stone");
        } else {
          Blocks.put(x, y, -1, "sand");
        }
        if (this.maze.isFish(x, y)) Blocks.put(x, y, "fish");
      }
    }
    if (this.maze.fishLeft === 0) {
      Blocks.cat(this.cat.x, this.cat.y, 46, "^o^");
    } else {
      Blocks.cat(this.cat.x, this.cat.y, 208, this.cat.getFace());
    }
    for (const dog of this.dogs) {
      Blocks.dog(dog.x, dog.y, dog.colour, dog.isAsleep() ? "zzz" : dog.getFace());
    }
    Blocks.say("<3 ".repeat(this.lives) + "  score " + this.score + "   " + this.maze.fishLeft + " fish to go");
    Blocks.say(this.message);
  }

  // What is on this square: its 3 letters, its colour, and whether the colour
  // fills the square (a block) or just the letters (ink).
  square(x, y) {
    for (const dog of this.dogs) {
      if (dog.x === x && dog.y === y) {
        return { text: dog.isAsleep() ? "zzz" : dog.getFace(), colour: dog.colour, block: true };
      }
    }
    if (this.cat.x === x && this.cat.y === y) {
      if (this.maze.fishLeft === 0) return { text: "^o^", colour: 46, block: true };
      return { text: this.cat.getFace(), colour: 208, block: true };
    }
    if (this.maze.isWall(x, y)) return { text: "   ", colour: 19, block: true };
    if (this.maze.isFish(x, y)) return { text: "><>", colour: (x + y) % 2 === 0 ? 80 : 37, block: false };
    return { text: "   ", colour: null, block: false };
  }
}
