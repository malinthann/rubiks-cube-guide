# How to solve a 3×3 Rubik’s Cube

[Open the interactive cube guide](https://malinthann.github.io/rubiks-cube-guide/) to follow the arrows, hear each move, or replay a turn at half speed. Choose **Guide** on any step for pictures and troubleshooting.

[Illustrated slides](https://malinthann.github.io/rubiks-cube-guide/slides.html) · [Printable formulas and fixes](https://malinthann.github.io/rubiks-cube-guide/Rubiks_Cube_Easy_Formulas_Guide.pdf) · [Original tutorial by SoupTimmy](https://www.youtube.com/watch?v=iAa7_mDgjTw)

1. [Make the white daisy](https://malinthann.github.io/rubiks-cube-guide/white-daisy.html)
2. [Match the white cross to the centers](https://malinthann.github.io/rubiks-cube-guide/white-cross.html)
3. [Solve the white corners](https://malinthann.github.io/rubiks-cube-guide/white-corners.html)
4. [Fill the middle layer and fix stuck edges](https://malinthann.github.io/rubiks-cube-guide/middle-layer.html)
5. [Make the yellow cross from a dot, L or line](https://malinthann.github.io/rubiks-cube-guide/yellow-cross.html)
6. [Match yellow edges with Sune](https://malinthann.github.io/rubiks-cube-guide/sune-yellow-edges.html)
7. [Place yellow corners with Niklas](https://malinthann.github.io/rubiks-cube-guide/niklas-corners.html)
8. [Twist the final corners and align the bottom row](https://malinthann.github.io/rubiks-cube-guide/finish-yellow-corners.html)

## Updating the guide

Edit the lessons and template in `_src/`, the animations in `steps.js` and `tutor.js`, or the troubleshooting text in `fixes.js`. Run `node _src/build.js` and commit the generated HTML, `routes.js` and [sitemap](https://malinthann.github.io/rubiks-cube-guide/sitemap.xml) with your source changes. The slide content lives in `slides.html`. The build updates its metadata, image descriptions and lesson links.

## Using the coach

Use **Tools → My cube** on Steps 4–7 for guided color pickers, or **Tools → Rescue** to copy all six faces of a standard 3×3. For the side faces keep yellow above. For yellow keep blue above, and for white keep green above. Rescue checks the pieces, plans beginner moves locally, and pauses between groups. Resume a rescue in the same browser tab.

**Tools** also includes practice, timing, color letters, playback settings and offline installation. The microphone starts only on request and browser speech recognition may require internet. Timer records and preferences stay in this browser. Share cards are created locally.

## Verification

Run these commands from the repository root with Node 22.

```sh
node _src/test-coach.js
node _src/test-rescue.js 1000
node _src/build.js
```

The build regenerates the service worker cache list. Rebuild after changing scripts, styles, pages or assets. Close old tabs to activate an updated offline version.
