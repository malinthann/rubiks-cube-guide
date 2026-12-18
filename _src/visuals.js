const STEP_VISUALS = {
  1: {
    slideNum: 2,
    html: `<div class="gv-photos"><img src="assets/step1_daisy.jpg" alt="Daisy"/></div>
`
  },
  2: {
    slideNum: 3,
    html: `<div class="gv-photos"><img src="assets/s2_match.jpg" alt="Match"/><span class="gv-arr">→</span><img src="assets/step2_white_cross.jpg" alt="White Cross"/></div>
`
  },
  3: {
    slideNum: 4,
    html: `<div class="gv-photos"><img src="assets/s3_sandwich.jpg" alt="Sandwich"/><span class="gv-arr">→</span><img src="assets/step3_white_layer.jpg" alt="White Layer"/></div>
`
  },
  4: {
    slideNum: 5,
    html: `<div class="gv-photos"><img src="assets/s4_match.jpg" alt="Match edge"/><span class="gv-arr">→</span><img src="assets/step4_second_layer.jpg" alt="2nd Layer"/></div>
`
  },
  5: {
    slideNum: 6,
    html: `<div class="gv-photos"><img src="assets/s5_L.jpg" alt="L top-left"/><span class="gv-arr">→</span><img src="assets/step5_yellow_cross.jpg" alt="Yellow Cross"/></div>
`
  },
  6: {
    slideNum: 7,
    html: `<div class="gv-photos"><img src="assets/s6_adj.jpg" alt="Back and Right"/><span class="gv-arr">→</span><img src="assets/step6_sune_aligned.jpg" alt="Aligned Cross"/></div>
`
  },
  7: {
    slideNum: 8,
    html: `<div class="gv-pair">
             <div class="gv-mini ok">
               <svg viewBox="0 0 220 155"><polygon points="110,16 168,45 110,74 52,45" fill="#fef08a" stroke="#0f172a" stroke-width="2"/><polygon points="52,45 110,74 110,136 52,107" fill="#ef4444" stroke="#0f172a" stroke-width="2"/><polygon points="110,74 168,45 168,107 110,136" fill="#22c55e" stroke="#0f172a" stroke-width="2"/><polygon points="110,54 134,66 110,78 86,66" fill="#22c55e" stroke="#0f172a" stroke-width="2.5"/><polygon points="86,66 110,78 110,104 86,92" fill="#fde047" stroke="#0f172a" stroke-width="2.5"/><polygon points="110,78 134,66 134,92 110,104" fill="#ef4444" stroke="#0f172a" stroke-width="2.5"/><circle cx="110" cy="79" r="30" fill="none" stroke="#16a34a" stroke-width="3.5" stroke-dasharray="5 3"/></svg>
               <strong>✓ Good</strong><br/>Red and green fit here.
             </div>
             <div class="gv-mini no">
               <svg viewBox="0 0 220 155"><polygon points="110,16 168,45 110,74 52,45" fill="#fef08a" stroke="#0f172a" stroke-width="2"/><polygon points="52,45 110,74 110,136 52,107" fill="#22c55e" stroke="#0f172a" stroke-width="2"/><polygon points="110,74 168,45 168,107 110,136" fill="#f97316" stroke="#0f172a" stroke-width="2"/><polygon points="110,54 134,66 110,78 86,66" fill="#fde047" stroke="#0f172a" stroke-width="2.5"/><polygon points="86,66 110,78 110,104 86,92" fill="#f97316" stroke="#0f172a" stroke-width="2.5"/><polygon points="110,78 134,66 134,92 110,104" fill="#2563eb" stroke="#0f172a" stroke-width="2.5"/><circle cx="110" cy="79" r="30" fill="none" stroke="#dc2626" stroke-width="3.5" stroke-dasharray="5 3"/></svg>
               <strong>✕ Wrong spot</strong><br/>Blue belongs elsewhere.
             </div>
           </div>
`
  },
  8: {
    slideNum: 11,
    html: `<div class="gv-photos"><img src="assets/step8_flip_white_up.jpg" alt="Flip White Up"/><span class="gv-arr">→</span><img src="assets/step8_cube_solved.jpg" alt="Solved"/></div>
`
  }
};
module.exports = STEP_VISUALS;
