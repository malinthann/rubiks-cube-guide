const STEPS = [
  {
    id: 1, pill: "1. Daisy", title: "Make a daisy",
    goal: "Bring four white edges around the yellow center. Ignore corners.",
    check: "Repeat until four white petals surround yellow.",
    hold: "Yellow on top", ytStart: 0, ytEnd: 191,
    cases: [
      { label: "Side", cues: {"0": "Make sure there’s room above the edge."},    mask: "daisy", moves: ["R"] },
      { label: "Front", cues: {"0": "Move the white edge to the right."},   mask: "daisy", moves: ["F", "R"] },
      { label: "Bottom", cues: {"0": "Bring the bottom edge to the top."},  mask: "daisy", moves: ["F2"] },
      { label: "Blocked", cues: {"0": "Clear the spot above the edge."}, mask: "daisy",
        setup(st) {
          // Put white edge on front-right (waiting to go up) while top-right ALREADY has a white petal!
          applyMoveInstant(st, "R'");
          applyMoveInstant(st, "U'");
        },
        moves: ["U", "R"]
      }
    ]
  },
  {
    id: 2, pill: "2. White cross", title: "Make the white cross",
    goal: "Match a white petal’s side color to its center. Turn that face halfway.",
    check: "Repeat until the white cross is underneath and all four sides match.",
    hold: "Yellow on top", ytStart: 191, ytEnd: 281,
    cases: [
      {
        label: "Match and turn", cues: {"0": "Line up the green sticker with its center."}, mask: "white_cross", moves: ["U", "F2"]
      },
      {
        label: "No white on top", cues: {"0": "Skip edges without white on top.", "1": "Look for white on top and green in front."}, mask: "white_cross", moves: ["U", "U", "F2"]
      }
    ]
  },
  {
    id: 3, pill: "3. White corners", title: "Solve the white corners",
    goal: "Line up a white corner with its centers at <strong>front-right</strong>. Repeat Righty until white faces down.",
    check: "Check the bottom row on every side. Repeat for any unfinished corner.",
    hold: "Yellow on top", ytStart: 281, ytEnd: 530,
    cases: [
      { label: "Righty ×1", cues: {"0": "White corner at the top front-right."}, mask: "white_layer", moves: ["R","U","R'","U'"] },
      { label: "Righty ×3", cues: {"0": "Check white after each group of four.", "4": "Second Righty", "8": "Third Righty"}, mask: "white_layer", moves: ["R","U","R'","U'","R","U","R'","U'","R","U","R'","U'"] },
      { label: "Stuck below", cues: {"0": "Lift the misplaced corner.", "4": "Check both side colors before you repeat."}, mask: "white_layer", moves: ["R","U","R'","U'","R","U","R'","U'"]
      }
    ]
  },
  {
    id: 4, pill: "4. Middle layer", title: "Fill the middle layer",
    goal: "Match a top edge with <strong>no yellow</strong> to its side center. Its top color tells you which way to go.",
    check: "Repeat until the bottom two rows match on all four sides.",
    hold: "Yellow on top", ytStart: 530, ytEnd: 761,
    cases: [
      {
        label: "Going right", cues: {"0": "Push the edge away from the right center.", "1": "Start Righty.", "6": "Start Lefty."}, mask: "second_layer",
        moves: ["U","R","U","R'","U'","y","L'","U'","L","U"]
      },
      {
        label: "Going left", cues: {"0": "Push the edge away from the left center.", "1": "Start Lefty.", "6": "Start Righty."}, mask: "second_layer",
        moves: ["U'","L'","U'","L","U","y'","R","U","R'","U'"]
      },
      {
        label: "Stuck edge", cues: {"0": "Use any top edge to push the stuck one out.", "1": "Start Righty.", "6": "Start Lefty."}, mask: "second_layer",
        overrideHold: "Edge at front-right",
        setup(st) {
          // Flip the Front-Right 2nd-layer edge in place so it's visibly stuck/backwards in the 2nd layer!
          const fr = st.find(c => c.pos[0] === 1 && c.pos[1] === 0 && c.pos[2] === 1);
          if (fr && fr.faces.length === 2) {
            const tmp = fr.faces[0].c;
            fr.faces[0].c = fr.faces[1].c;
            fr.faces[1].c = tmp;
          }
        },
        moves: ["U","R","U","R'","U'","y","L'","U'","L","U"]
      }
    ]
  },
  {
    id: 5, pill: "5. Yellow cross", title: "Make the yellow cross",
    goal: "Ignore corners. Hold the yellow edges as shown, then do <strong>Front ↻ · Righty · Front ↺</strong>.",
    check: "Check the four yellow edges.",
    hold: "Yellow on top", ytStart: 761, ytEnd: 860,
    cases: [
      {
        label: "Dot", cues: {"0": "Open the front.", "1": "Start Righty.", "5": "Close the front."}, mask: "yellow_cross",
        setup(st) {
          // Flip all 4 top edges so ONLY the yellow center dot shows on top!
          for (const c of st) {
            if (c.pos[1] === 1 && (Math.abs(c.pos[0]) + Math.abs(c.pos[2]) === 1) && c.faces.length === 2) {
              const tmp = c.faces[0].c;
              c.faces[0].c = c.faces[1].c;
              c.faces[1].c = tmp;
            }
          }
        },
        moves: ["F","R","U","R'","U'","F'"],
        overrideHold: "Yellow on top"
      },
      {
        label: "L shape", cues: {"0": "Open the front.", "1": "Start Righty.", "5": "Close the front."}, mask: "yellow_cross",
        extraUndo: ["F","R","U","R'","U'","F'"],
        moves: ["F","R","U","R'","U'","F'"],
        overrideHold: "Back and left"
      },
      {
        label: "Line", cues: {"0": "Open the front.", "1": "Start Righty.", "5": "Close the front."}, mask: "yellow_cross",
        moves: ["F","R","U","R'","U'","F'"],
        overrideHold: "Line across"
      }
    ]
  },
  {
    id: 6, pill: "6. Sune", title: "Match the side colors",
    goal: "Turn only the top. Count how many top edges match the side centers. <strong>Four matches?</strong> Go to Step 7.",
    check: "Each top edge should match its side center.",
    hold: "Match back + right", ytStart: 860, ytEnd: 972,
    cases: [
      { label: "Neighbors", cues: {"0": "Start Sune with yellow on top."}, mask: "align_cross", moves: ["R","U","R'","U","R","U2","R'","U"] },
      {
        label: "Opposite", cues: {"8": "Turn the top until two neighbors match.", "9": "Put the matches at back and right.", "10": "Repeat Sune."}, mask: "align_cross",
        overrideHold: "Match front + back",
        moves: [
          "R","U","R'","U","R","U2","R'","U",
          "U'", "y'",
          "R","U","R'","U","R","U2","R'","U"
        ]
      },
      {
        label: "One match", cues: {"0": "Check all four sides after each turn."}, mask: "align_cross",
        overrideHold: "Yellow on top",
        extraUndo: ["R","U","R'","U","R","U2","R'","U"],
        moves: ["U"]
      }
    ]
  },
  {
    id: 7, pill: "7. Niklas", title: "Place the corners",
    defaultCase: 1, caseOrder: [1, 2, 3, 0],
    goal: "Hold a good corner at <strong>front-left</strong> (other two colors match the walls below). Repeat Niklas until all four fit.",
    check: "All four fit? Go to Step 8. If only one fits, keep it at front-left and repeat once.",
    hold: "Yellow on top", ytStart: 972, ytEnd: 1078,
    cases: [
      {
        label: "Good vs bad", mask: "full",
        overrideHold: "Yellow on top",
        infoOnly: true,
        cornerBadges: [
          { pos: [-1, 1, 1], text: "✓ GOOD", color: "#16a34a" },
          { pos: [ 1, 1, 1], text: "✕ BAD",  color: "#dc2626" }
        ],
        setup(st) {
          const invNik = ["U'","L'","U","R","U'","L","U","R'"];
          for (const t of invNik) applyMoveInstant(st, t);
          const ulf = st.find(c => c.pos[0] === -1 && c.pos[1] === 1 && c.pos[2] === 1);
          if (ulf && ulf.faces.length === 3) {
            const tmp = ulf.faces[0].c;
            ulf.faces[0].c = ulf.faces[1].c;
            ulf.faces[1].c = ulf.faces[2].c;
            ulf.faces[2].c = tmp;
          }
        },
        moves: [],
        infoGlyph: "goodbad",
        infoTitle: "The left corner fits.",
        infoSub: "Red and green fit on the left. Blue doesn’t belong on the right. If all four fit, go to Step 8.",
      },
      {
        label: "1 good", cues: {"0": "Good corner at front-left. Top alternates right, left, right, left."}, mask: "full",
        cornerBadges: [{ pos: [-1, 1, 1], text: "✓ GOOD", color: "#16a34a" }],
        moves: ["R","U'","L'","U","R'","U'","L","U"]
      },
      {
        label: "2 rounds", cues: {"0": "Round 1 of 2", "8": "Round 2 of 2 · Keep the same hold."}, mask: "full",
        cornerBadges: [{ pos: [-1, 1, 1], text: "✓ GOOD", color: "#16a34a" }],
        moves: [
          "R","U'","L'","U","R'","U'","L","U",
          "R","U'","L'","U","R'","U'","L","U"
        ]
      },
      {
        label: "0 good", cues: {"8": "Bring the new good corner to front-left.", "9": "Repeat Niklas."}, mask: "full",
        overrideHold: "Yellow on top",
        moves: [
          "R","U'","L'","U","R'","U'","L","U",
          "y",
          "R","U'","L'","U","R'","U'","L","U"
        ]
      }
    ]
  },
  {
    id: 8, pill: "8. Finish", title: "Finish the yellow corners",
    caseOrder: [0, 1, 2],
    goal: "Flip <strong>white on top</strong>. Repeat Righty at <strong>front-right</strong>, then turn <strong>only the bottom</strong>.",
    check: "All six faces should be one color each.",
    hold: "White on top", holdWarn: true, ytStart: 1078, ytEnd: 1266,
    cases: [
      {
        label: "2 corners",
        cues: {
          "0": "Corner 1 · Righty (1 of 2). Finish all four moves.",
          "4": "Corner 1 · Righty (2 of 2) — yellow goes underneath.",
          "8": "Yellow is down! Keep the same front face and turn only the bottom.",
          "9": "Corner 2 · Righty (1 of 4). Ignore the scrambled top.",
          "13": "Corner 2 · Righty (2 of 4). Keep the same grip.",
          "17": "Corner 2 · Righty (3 of 4). Keep going.",
          "21": "Corner 2 · Righty (4 of 4) — yellow goes underneath.",
          "25": "Turn only the bottom to match the sides."
        },
        mask: "full_white_top",
        moves: [
          "R","U","R'","U'","R","U","R'","U'",
          "D",
          "R","U","R'","U'","R","U","R'","U'","R","U","R'","U'","R","U","R'","U'",
          "D'"
        ]
      },
      {
        label: "3 corners",
        cues: {
          "0": "Corner 1 · Righty (1 of 2). Finish all four moves.",
          "4": "Corner 1 · Righty (2 of 2) — yellow goes underneath.",
          "8": "Keep the same front face. Turn only the bottom for corner 2.",
          "9": "Corner 2 · Righty (1 of 2). Ignore the scrambled top.",
          "13": "Corner 2 · Righty (2 of 2) — yellow goes underneath.",
          "17": "Keep the same front face. Turn only the bottom for corner 3.",
          "18": "Corner 3 · Righty (1 of 2).",
          "22": "Corner 3 · Righty (2 of 2) — yellow goes underneath.",
          "26": "Turn only the bottom to match the sides.",
          "27": "One more bottom turn to finish."
        },
        mask: "full_white_top",
        moves: [
          "R","U","R'","U'","R","U","R'","U'",
          "D",
          "R","U","R'","U'","R","U","R'","U'",
          "D",
          "R","U","R'","U'","R","U","R'","U'",
          "D","D"
        ]
      },
      {
        label: "Align base",
        cues: {"0": "Turn only the bottom until each side matches its center."},
        mask: "full_white_top",
        overrideHold: "White on top",
        moves: ["D"]
      },
      {
        label: "1 twisted", mask: "full_white_top",
        overrideHold: "White on top",
        infoOnly: true,
        setup(st) {
          const dfr = st.find(c => c.pos[0] === 1 && c.pos[1] === -1 && c.pos[2] === 1);
          if (dfr && dfr.faces.length === 3) {
            const c0 = dfr.faces[0].c;
            dfr.faces[0].c = dfr.faces[1].c;
            dfr.faces[1].c = dfr.faces[2].c;
            dfr.faces[2].c = c0;
          }
        },
        moves: [],
        infoTitle: "Check the other pieces first.",
        infoSub: "If everything else is solved, a single twist needs an assembly check. Don’t force the corner."
      }
    ]
  }
];

if (typeof module !== "undefined") module.exports = STEPS;
