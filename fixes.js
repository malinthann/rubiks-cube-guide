// The tutor and slides share these fixes. Demo numbers index the step's cases.
const STUCK_GUIDES = {
  1: [
    { q: "Another petal is in the way", a: "Turn the top until the spot above your edge is free. Then lift the edge.", demo: 3 },
    { q: "White faces me at the top", a: "Turn the front clockwise. Make space above the right side, then turn the right side up.", demo: 1 },
    { q: "One petal is missing", a: "Check the back and underside. If white faces down, bring that edge to the front and turn the front halfway.", demo: 2 },
    { q: "Extra white squares on top", a: "Ignore corners. Count only the four squares touching the yellow center." }
  ],
  2: [
    { q: "The side matches but white isn’t on top", a: "Skip that edge. Choose a white petal and line up its side color with its center.", demo: 1 },
    { q: "A petal disappeared", a: "Check underneath. A white edge that already matches its side center can stay there." },
    { q: "A bottom edge has the wrong side color", a: "Face that edge. Turn the front halfway to lift it, match its color, then turn the matching face halfway." },
    { q: "Another petal moved", a: "Turn just the matching face halfway. Leave the bottom layer still." }
  ],
  3: [
    { q: "A white corner is stuck or the side colors are wrong", a: "Hold that corner at the bottom front-right. Do Righty once to lift it, then line it up between its two centers.", demo: 2 },
    { q: "The corner is still out after three rounds", a: "It can take five rounds. Finish all four turns each time, including top right.", demo: 1 },
    { q: "The same corner keeps coming back", a: "Check its two non-white colors. Their centers must face front and right, with the corner above them." },
    { q: "The white cross broke", a: "Finish the current Righty. If the cross is still broken, restore it in Step 2." }
  ],
  4: [
    { q: "A middle edge is stuck or flipped", a: "Hold it between the front and right centers. Do Going right once to lift it. Match its side color, then insert it again.", demo: 2 },
    { q: "Every top edge has yellow", a: "If the middle layer is unfinished, use the stuck edge fix on a wrong slot.", demo: 2 },
    { q: "The white layer broke", a: "Check the whole-cube turn. After Righty, face the right side and do Lefty. After Lefty, face the left side and do Righty." }
  ],
  5: [
    { q: "I see a different shape", a: "Ignore corners. Look at the four edges touching the yellow center. If all four show yellow, go to Step 6." },
    { q: "The L or line didn’t change as expected", a: "Look down from above. Put the L’s yellow edges at the back and left, or turn the line horizontally. Repeat the six turns.", demo: 1 },
    { q: "Only one or three yellow edges face up", a: "Check the first two layers and recount without corners. If the count stays odd, an edge may have been reassembled upside down." }
  ],
  6: [
    { q: "Only one side matches", a: "Check the back too. Turn only the top a quarter turn and check all four sides again. Try all four positions.", demo: 2 },
    { q: "The matches are opposite each other", a: "Put them at front and back. Do Sune once. Turn the top to find two neighboring matches, then follow the next fix.", demo: 1 },
    { q: "Two neighboring sides match", a: "Rotate the whole cube to put the matches at back and right. Do Sune once, including the final top left.", demo: 0 },
    { q: "All four sides match", a: "Go to Step 7. Leave the top aligned." }
  ],
  7: [
    { q: "Yellow faces sideways", a: "Ignore yellow. Compare the other two stickers with the two side centers below the corner. Either order counts.", demo: 0 },
    { q: "No corners match", a: "Keep yellow on top. Do Niklas once from any side, then look for a matching corner.", demo: 3 },
    { q: "One corner still matches after Niklas", a: "Keep that corner at the top front-left. Repeat all eight moves once with the same side facing you.", demo: 2 },
    { q: "Two or three corners seem to match", a: "Check all four side edges in Step 6. Count again using both non-yellow stickers on each corner." },
    { q: "All four corners match", a: "Go to Step 8, even if some yellow stickers face sideways." },
    { q: "The cross or white layer changed", a: "Finish all eight turns. The top moves right, left, right, left. If a layer is still broken, return to the first unfinished step.", demo: 1 }
  ],
  8: [
    { q: "My corner moved to the top", a: "Keep the same grip. After the next four moves, the corner comes back down. Leave the bottom still until that sticker faces down.", demo: 4 },
    { q: "The top looks scrambled halfway through", a: "Keep the same front face. Finish each Righty before checking yellow. The top comes back after the last corner.", demo: 1 },
    { q: "Three or four corners need turning", a: "Work on one at a time. When yellow faces down, turn only the bottom to bring the next corner to the front-right.", demo: 1 },
    { q: "Yellow is down but the sides don’t match", a: "Turn just the bottom until each row matches its center.", demo: 2 },
    { q: "Only one corner is twisted", a: "Check every other piece. If all are solved, normal turns cannot fix a single twist. Check the cube’s assembly instructions.", demo: 3 },
    { q: "The cube is still scrambled at the end", a: "Check that you finished the last top-right turn. If the layers still don’t match, resume at the first unfinished step." }
  ]
};

if (typeof module !== "undefined") module.exports = STUCK_GUIDES;
