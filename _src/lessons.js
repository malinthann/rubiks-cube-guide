const righty = '<strong>Righty</strong> · Right ↑ · Top ← · Right ↓ · Top →';
const lefty = '<strong>Lefty</strong> · Left ↑ · Top → · Left ↓ · Top ←';

module.exports = [
  {
    path: 'white-daisy.html',
    title: 'How to Make the White Daisy on a 3×3 Rubik’s Cube',
    description: 'Start with yellow on top. Learn to lift each white edge into the daisy, including edges facing down and petals blocked by another white piece.',
    image: 'step1_daisy',
    overview: 'Bring four white edges around the yellow center.',
    instructions: [
      'Keep the yellow center on top. Look for pieces with two stickers, one of them white. Each one makes a petal.',
      'If white faces you in the middle row, lift that side. If white faces you at the top, turn the front clockwise first, then lift the right side.',
      'If white faces down, bring that edge to the front and turn the front face halfway. Clear the destination on top before lifting an edge.'
    ]
  },
  {
    path: 'white-cross.html',
    title: 'How to Solve the White Cross on a 3×3 Rubik’s Cube',
    description: 'Turn the daisy into a white cross with matching side colors. See when to turn the front face and how to fix a white edge under the wrong center.',
    image: 'step2_white_cross',
    overview: 'Move the daisy underneath to form a white cross.',
    instructions: [
      'Keep yellow on top. Pick one white petal and read the color on its side.',
      'Turn only the top until that color sits above its matching center. For example, line up a red sticker with the red center.',
      'Face the matching side. Turn that face halfway to send white underneath. Repeat for all four petals.'
    ]
  },
  {
    path: 'white-corners.html',
    title: 'Rubik’s Cube White Corners | Solve the First Layer',
    description: 'Learn the four Righty moves to solve white corners on a 3×3 cube. See how to lift a corner stuck in the bottom row and line it up with the correct centers.',
    image: 'step3_white_layer',
    overview: 'Insert white corners to finish the first layer.',
    instructions: [
      'With yellow on top, find a corner with a white sticker. Turn the top until the corner sits between the centers matching its other two colors.',
      'Turn the whole cube so that corner is at the top front-right. Keep the same side facing you.',
      righty,
      'Finish all four turns before checking. It takes 1, 3 or 5 rounds to put white underneath. Repeat for each white corner.'
    ]
  },
  {
    path: 'middle-layer.html',
    title: 'Rubik’s Cube Middle Layer | Left, Right and Stuck Edges',
    description: 'Solve the second layer of a 3×3 Rubik’s Cube. Choose the left or right insertion and see how to remove a flipped or stuck middle edge.',
    image: 'step4_second_layer',
    overview: 'Slide edges left or right into the middle layer.',
    instructions: [
      'Keep yellow on top. Choose a top edge with no yellow. Match its side color to the front center. Look at its top sticker.',
      '<strong>Matches the right center</strong> · Top ← · Righty · Turn the whole cube left · Lefty',
      '<strong>Matches the left center</strong> · Top → · Lefty · Turn the whole cube right · Righty',
      righty, lefty,
      'If an edge is stuck, put it between the front and right centers. Run the right sequence once to bring it up, then match it again.'
    ]
  },
  {
    path: 'yellow-cross.html',
    title: 'Yellow Cross on a 3×3 Rubik’s Cube | Dot, L and Line',
    description: 'Learn the six turns for the yellow cross. See how to hold the dot, L shape or horizontal line, and when to stop before matching the side colors.',
    image: 'step5_yellow_cross',
    overview: 'Turn the yellow dot, L or line into a cross.',
    instructions: [
      'Look down at the yellow center. Ignore corners. With a <strong>dot</strong>, any side can face you. For an <strong>L</strong>, put the yellow edges at the back and left. Hold a <strong>line</strong> left to right.',
      'Turn the front clockwise, do Righty, then turn the front counterclockwise.',
      righty,
      'Check the shape after each round. Rotate the whole cube to set up the next shape. Stop when all four edges show yellow on top.'
    ]
  },
  {
    path: 'sune-yellow-edges.html',
    title: 'Match Yellow Cross Edges with Sune | 3×3 Rubik’s Cube',
    description: 'Line up the yellow cross with the side centers. Follow Sune for neighboring or opposite matches and learn what to do when only one side matches.',
    image: 'step6_sune_aligned',
    overview: 'Use Sune to match the yellow edges to the side centers.',
    instructions: [
      'Keep yellow on top. Check each side’s top middle sticker against its center. Turn the top one quarter turn at a time until two or four sides match.',
      '<strong>Two neighbors</strong> · Put the matches at the back and right. Do Sune once.',
      '<strong>Opposite sides</strong> · Put the matches at front and back. Do Sune, turn the top to find two neighbors, then use the first case.',
      '<strong>Sune</strong> · Right ↑ · Top ← · Right ↓ · Top ← · Right ↑ · Top ← twice · Right ↓ · Top ←',
      'When all four sides match, leave the top in place.'
    ]
  },
  {
    path: 'niklas-corners.html',
    title: 'Rubik’s Cube Niklas Algorithm | Position Yellow Corners',
    description: 'Find a good corner by checking two colors. Learn how to hold the cube for Niklas and what to do if zero, one or all four yellow corners fit.',
    image: 'step7_good_corner',
    overview: 'Use Niklas to put each yellow corner in the right spot.',
    instructions: [
      '<strong>Ignore yellow.</strong> Compare the other two stickers with the side centers below the corner. Red and green belong between the red and green centers, even when twisted.',
      '<strong>0 fit</strong> · Keep yellow on top. Do Niklas once from any side, then count again.',
      '<strong>1 fits</strong> · Put it at the top front-left. Do Niklas once. If only one still fits, repeat once without changing your hold.',
      '<strong>Niklas</strong> · Right ↑ · Top → · Left ↑ · Top ← · Right ↓ · Top → · Left ↓ · Top ←',
      '<strong>4 fit</strong> · Go to Step 8 even if yellow faces sideways.'
    ]
  },
  {
    path: 'finish-yellow-corners.html',
    title: 'How to Twist the Last Yellow Corners on a 3×3 Rubik’s Cube',
    description: 'Finish the last layer with Righty. Learn when to turn only the bottom, why the top looks mixed between corners and how to align the final row.',
    image: 'step8_cube_solved',
    overview: 'Turn the final yellow corners and align the bottom row.',
    instructions: [
      'Flip the cube so white is on top. Hold a twisted yellow corner at the bottom front-right.',
      righty,
      'In <strong>My cube</strong>, choose where yellow faces. Tap <strong>One move</strong> to go at your pace, or <strong>Play 4</strong> for one round.',
      '<strong>Yellow on the right</strong> · 2 rounds. <strong>Yellow facing you</strong> · 4 rounds. Finish all four moves each time, even when the corner moves to the top.',
      'When that sticker faces down, keep the same front face. Turn <strong>only the bottom</strong> to bring the next twisted corner to the front-right.',
      'When the whole bottom is yellow, turn just that layer until the sides match their centers.'
    ]
  }
];
