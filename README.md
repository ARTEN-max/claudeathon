# 🌸 Cherry Blossom Explorer

An endless 3D cherry blossom explorer set in a serene Japanese tea garden. Wander through an infinite, procedurally generated landscape filled with blooming cherry blossom trees, stone lanterns, peaceful ponds, and gently falling petals.

## Features

- **Endless Exploration**: Procedurally generated world that extends infinitely in all directions
- **Cherry Blossom Trees**: Beautiful pink cherry blossom trees scattered throughout the garden
- **Falling Petals**: 500+ animated cherry blossom petals gently falling and swirling through the air
- **Japanese Garden Elements**:
  - Traditional stone lanterns with warm glowing lights
  - Peaceful ponds with rock borders
  - Stepping stone paths
  - Natural rock formations
- **Atmospheric Effects**:
  - Pink-tinted fog for dreamy atmosphere
  - Dynamic sky gradient
  - Multiple light sources for magical ambiance
- **First-Person Controls**: Smooth WASD movement with mouse look

## Controls

- **W/A/S/D** - Move forward/left/backward/right
- **Mouse** - Look around
- **Space** - Float upward
- **Shift** - Move downward
- **E** - Speed boost
- **Click** - Lock pointer and start exploring

## How to Run

### Local Server (Recommended)

Since the project uses ES6 modules, you need to run it through a local server:

#### Option 1: Python
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

#### Option 2: Node.js (http-server)
```bash
npx http-server -p 8000
```

#### Option 3: Node.js (serve)
```bash
npx serve
```

Then open your browser and navigate to:
```
http://localhost:8000
```

### Live Server (VS Code)

If you're using VS Code, you can use the "Live Server" extension:
1. Install the Live Server extension
2. Right-click on `index.html`
3. Select "Open with Live Server"

## Technical Details

### Technology Stack
- **Three.js** (v0.160.0) - 3D graphics library
- **Vanilla JavaScript** - No framework dependencies
- **ES6 Modules** - Modern JavaScript module system

### Procedural Generation
The world is divided into chunks (50x50 units) that are dynamically loaded and unloaded based on the player's position. Each chunk contains:
- 8-13 cherry blossom trees
- 2-5 stone lanterns
- 5-13 decorative rocks
- Occasional stepping stone paths
- Rare peaceful ponds

The generation uses a deterministic random seed based on chunk coordinates, ensuring the same chunk always generates the same content.

### Performance
- Chunks are only loaded within a 3-chunk radius of the player
- Distant chunks are automatically unloaded to maintain performance
- Shadow mapping is optimized for visual quality
- Petals are reused and repositioned rather than created/destroyed

## Browser Compatibility

Works best in modern browsers that support:
- WebGL
- ES6 Modules
- Pointer Lock API

Tested on:
- Chrome/Edge (Recommended)
- Firefox
- Safari

## Customization

You can easily customize various aspects by editing `main.js`:

- **Petal count**: Change `petalCount` variable (default: 500)
- **Chunk size**: Modify `chunkSize` variable (default: 50)
- **Load distance**: Adjust `loadDistance` variable (default: 3 chunks)
- **Movement speed**: Change the `speed` variable (default: 10, boost: 20)
- **Fog distance**: Modify `scene.fog` parameters
- **Colors**: Adjust various color values throughout the code

## Credits

Created with Three.js and lots of love for Japanese aesthetics.

---

Enjoy your peaceful journey through the endless cherry blossom garden! 🌸
