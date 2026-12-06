/** One short English explanation per scale, shown after Question 2.
 *
 *  Each line points at the cue that actually appears in that scale's
 *  illustration: the pip count on the dice characters, the two letters in the
 *  glasses, or the landmark of the one-off characters (house, ghost, mushroom).
 *  The musical facts were checked against the scale spellings used in Question 1.
 */
export const ILLUSTRATION_NOTES: Record<string, string> = {
  "c-major":
    "The dice character has no pips at all: C major is the one scale here that uses only white keys, so there is no black key to mark. On every other dice, the pips count the black keys.",
  "g-major":
    "One pip means one black key: G major needs F♯ only. Count the pips on the dice and you have the number of sharps in the key signature.",
  "d-major":
    "Two pips for two sharps: D major uses F♯ and C♯. Those are exactly the two black keys you tapped in Question 1.",
  "a-major":
    "Three pips for three sharps: A major uses F♯, C♯ and G♯, so three of its eight notes are black keys.",
  "e-major":
    "Four pips for four sharps: E major uses F♯, C♯, G♯ and D♯. Only E, A, B and E stay on white keys.",
  "b-major":
    "The two lenses spell the only white keys in B major: B and E. The other notes of the scale — C♯, D♯, F♯, G♯ and A♯ — are all black keys.",
  "fsharp-major":
    "The lenses read B and F. In F♯ major only B and E♯ are white, and E♯ is played on the F key, so the two lenses show B and F while F♯, G♯, A♯, C♯ and D♯ are black.",
  "f-major":
    "The little house is built as a piano keyboard, and the smoke from its chimney curls into a 4. F major is the scale whose right hand runs 1-2-3-4 and crosses to 4 again instead of reaching for 5.",
  "bb-major":
    "The ghost is the one character that does not count anything — it simply stands for B♭ major, the first flat key in this set. B♭ major has two flats, B♭ and E♭, so five of its notes stay on white keys: C, D, F, G and A.",
  "eb-major":
    "The mushroom wears four gold pins. E♭ major has three flats (B♭, E♭ and A♭), leaving four white keys — F, G, C and D — which is what the pins count.",
  "ab-major":
    "Four pips for four flats: A♭ major needs B♭, E♭, A♭ and D♭, so the white keys you play are C, F and G.",
  "db-major":
    "The lenses read F and C — the only two white keys in D♭ major. Its other five notes, D♭, E♭, G♭, A♭ and B♭, are all black keys.",
  "a-harmonic-minor":
    "One pip marks the single black key in A harmonic minor: the raised seventh, G♯. All seven other notes stay on white keys.",
  "e-harmonic-minor":
    "Two pips mark the two black keys in E harmonic minor: F♯ from the key signature and the raised seventh, D♯.",
  "b-harmonic-minor":
    "The house with a 4 in its smoke stands for the Big Group / Small Group rule: use the 4th finger on F♯–G–A♯–B and avoid it on C♯–D–E.",
  "fsharp-harmonic-minor":
    "The keyboard house shows the Big Group / Small Group rule: the 4th finger lands in F♯–G♯–A–B (big group) and stays out of C♯–D–E (small group), while E♯ is played on the F key.",
  "csharp-harmonic-minor":
    "The UFO lists the three white keys in C♯ harmonic minor — A, C (spelled B♯) and E — while its antenna marks B as the white key you skip.",
  "gsharp-harmonic-minor":
    "The UFO shows the three white keys in G♯ harmonic minor — E, G (spelled F×) and B — and marks F on the antenna as the white key you skip.",
  "eb-harmonic-minor":
    "The UFO marks the three white keys in E♭ harmonic minor — B (spelled C♭), D and F — with C on the antenna as the white key you skip.",
  "d-harmonic-minor":
    "Two pips mark the two black keys in D harmonic minor: B♭ from the key signature and the raised seventh, C♯.",
  "g-harmonic-minor":
    "Three pips count the three black keys in G harmonic minor: B♭ and E♭ from the key signature plus the raised seventh, F♯.",
  "c-harmonic-minor":
    "Two pips mark the two black keys in C harmonic minor: E♭ and A♭. Because the seventh is raised to B♮, the third flat from the key signature becomes a white key.",
  "f-harmonic-minor":
    "The keyboard house with a 4 in its smoke marks F harmonic minor: the right hand uses 1-2-3-4 on F–G–A♭–B♭ and 1-2-3-4 again on C–D♭–E♮–F, never reaching for 5.",
  "bb-harmonic-minor":
    "The keyboard house marks the Big Group / Small Group rule: both hands keep the 4th finger in the big group (F–G♭–A♮–B♭) and avoid it on the small group (C–D♭–E♭).",
  "a-melodic-minor":
    "Two pips mark the two raised black keys ascending in A melodic minor (F♯ and G♯). On the way down, both return to natural, so all descending notes are white keys.",
  "e-melodic-minor":
    "Three pips count the three black keys going up in E melodic minor: F♯, C♯ and D♯. Descending lowers C♯ and D♯ back to natural, leaving only F♯ black.",
  "b-melodic-minor":
    "B melodic minor follows the same keyboard-house rule as B harmonic minor: keep the 4th finger in the big group (F♯–G♯–A♯–B up, B–A♮–G♮–F♯ down) and out of C♯–D–E.",
  "fsharp-melodic-minor":
    "Four pips mark the four black keys ascending in F♯ melodic minor (F♯, G♯, C♯ and D♯), while E♯ is played on the white F key. Descending lowers E♯ and D♯ back to E♮ and D♮.",
  "csharp-melodic-minor":
    "The keyboard house guides C♯ melodic minor ascending: no 4th finger on the small group (C♯–D♯–E), and 4th finger on the big group (F♯–G♯–A♯), before thumb on B♯ (C).",
  "gsharp-melodic-minor":
    "The B–E glasses match G♯ melodic minor descending: lowering F× and E♯ leaves only B and E as white keys plus all five black keys — the exact key set of its relative major, B major.",
  "eb-melodic-minor":
    "The keyboard house guides E♭ melodic minor ascending: use 4 on the three black keys G♭–A♭–B♭ (big group) and omit 4 on C♮–D♮–E♭ (small group), then lower to D♭ and C♭ (B) going down.",
  "d-melodic-minor":
    "One pip fits both directions of D melodic minor: going up there is one black key (C♯, since B is raised to B♮), and coming down there is one black key (B♭, since C♯ returns to C♮).",
  "g-melodic-minor":
    "Two pips match both halves of G melodic minor: ascending uses two black keys (B♭ and F♯, with E♮ white), and descending also uses two black keys (E♭ and B♭, with F♮ white).",
  "c-melodic-minor":
    "One pip on the left face marks the single black key in the first half of C melodic minor ascending: only E♭ is black because A and B are raised to natural. Coming down adds B♭ and A♭ for three black keys.",
  "f-melodic-minor":
    "F melodic minor shares the keyboard-house pattern with F major and F harmonic minor: the right hand runs 1-2-3-4 twice so the 4th finger always lands on B♭.",
  "bb-melodic-minor":
    "The keyboard house stands for the Big Group / Small Group fingering shared with B♭ harmonic minor: use the 4th finger on F–G–A–B♭ (and F–G♭–A♭–B♭ down) and avoid it on C–D♭–E♭.",
};

/** One short English fingering point per scale, shown after Question 3. */
export const FINGERING_NOTES: Record<string, string> = {
  "c-major":
    "Right hand crosses to 1 after the third note (E–F), and again after B; the left hand crosses after the third note (E–F) and once more before the last C.",
  "g-major":
    "The pattern is the same as C major: 1-2-3, thumb under, 1-2-3-4-5. Let the thumb land on F♯, and keep the left hand's 3 on the E.",
  "d-major":
    "Thumb under on F♯ and on C♯, the two black keys. Both crossings happen on a black key, so the hand stays close to the keys.",
  "a-major":
    "Right hand: 1-2-3 then thumb under on D, 1-2-3-4-5. Left hand: 5-4-3-2-1, then 3 crosses over on the E.",
  "e-major":
    "Two black keys sit under the second and third fingers (F♯, G♯), then the thumb crosses to 1 on A and again on E.",
  "b-major":
    "The left hand is the unusual one here: 4-3-2-1, then 4 crosses over on F♯. The right hand keeps the familiar 1-2-3-1-2-3-4-5.",
  "fsharp-major":
    "Start the right hand on 2, not 1: 2-3-4, thumb crosses to 1 on B, then 2-3-1-2. The left hand ends 1-2, so the last two notes stay under 2 and 1.",
  "f-major":
    "F major is the one scale here that never uses 5 in the right hand: 1-2-3-4, then 1 again, then 2-3-4. B♭ falls under the fourth finger both times.",
  "bb-major":
    "Right hand starts 2-1-2-3, so that B♭ sits under the second finger, then the thumb crosses to 1 on the fourth note. Left hand: 3-2-1, 4 crosses over.",
  "eb-major":
    "Right hand begins on 3 for E♭, then 1-2-3-4, and the thumb crosses to 1 on the second E♭. Left hand: 3-2-1, then 4 over on A♭.",
  "ab-major":
    "Right hand starts 3-4 on A♭ and B♭, then the thumb crosses to 1 on C. The left hand crosses with 4 on D♭.",
  "db-major":
    "Right hand: 2-3 on D♭ and E♭, thumb under to 1 on F, then 2-3-4 and 1-2. The left hand ends on 2, so the last D♭ finishes under the second finger.",

  "a-harmonic-minor":
    "Standard white-key fingering: right hand 1-2-3 then thumb under on D (1-2-3-4-5), with 4 on G♯; left hand 5-4-3-2-1 then 3 crosses over on F.",
  "e-harmonic-minor":
    "Right hand plays 1-2-3 with 2 on F♯, thumb under on A, and 4 on D♯; left hand runs 5-4-3-2-1 and crosses 3 over onto C.",
  "b-harmonic-minor":
    "Left hand starts on 4 (4-3-2-1) and crosses 4 over onto F♯ so the 4th finger stays in the big group (F♯–G–A♯–B); right hand uses 1-2-3-1-2-3-4-5.",
  "fsharp-harmonic-minor":
    "Right hand starts 3-4 on F♯ and G♯, thumb under on A (1-2-3), then thumb under on D to finish 1-2-3 (with 2 on E♯/F). Left hand runs 4-3-2-1, crosses 3 onto C♯, and turns on 2.",
  "csharp-harmonic-minor":
    "Right hand starts 3-4 on C♯ and D♯, thumb on E (1-2-3), then thumb on A to finish 1-2-3 (with 2 on B♯/C). Left hand runs 3-2-1, crosses 4 over onto F♯, and finishes 3-2-1-2.",
  "gsharp-harmonic-minor":
    "Same fingering layout as C♯ harmonic minor: right hand 3-4-1-2-3-1-2-3 (thumbs on B and E, with 2 on F×/G); left hand 3-2-1-4-3-2-1-2 (4 crosses over onto C♯).",
  "eb-harmonic-minor":
    "Both hands start 2-1 on E♭ and F, then use 2-3-4 (RH) and 4-3-2 (LH) across the three black keys G♭–A♭–B♭, thumbs on C♭ (B), and finish on D–E♭.",
  "d-harmonic-minor":
    "Standard 1-2-3-1-2-3-4-5 in the right hand (3 on B♭, 4 on C♯) and 5-4-3-2-1-3-2-1 in the left hand (3 crosses over onto B♭, 2 on C♯).",
  "g-harmonic-minor":
    "Right hand plays 1-2-3 (3 on B♭), thumb under on C, then 2-3-4-5 (3 on E♭, 4 on F♯). Left hand uses 5-4-3-2-1, crossing 3 over onto E♭.",
  "c-harmonic-minor":
    "Identical fingering to C major: right hand 1-2-3-1-2-3-4-5 (3 lands on E♭ and A♭) and left hand 5-4-3-2-1-3-2-1 (3 crosses over onto A♭).",
  "f-harmonic-minor":
    "Just like F major: right hand 1-2-3-4 then thumb under on C for 1-2-3-4 (so B♭ stays under 4); left hand 5-4-3-2-1 then 3 crosses over onto D♭.",
  "bb-harmonic-minor":
    "Both hands start 2-1 on B♭ and C. Right hand plays 2-3 on D♭–E♭, thumb on F, then 2-3-4; left hand crosses 3 onto D♭–E♭–F (3-2-1), then 4 over onto G♭ (4-3-2).",
  "a-melodic-minor":
    "Ascending and descending use the same white-key pattern as A harmonic minor: right hand 1-2-3-1-2-3-4-5 (3 and 4 on F♯ and G♯ going up) and left hand 5-4-3-2-1-3-2-1.",
  "e-melodic-minor":
    "Right hand plays 1-2-3-1-2-3-4-5 (3 and 4 take C♯ and D♯ ascending, then C♮ and D♮ descending); left hand plays 5-4-3-2-1-3-2-1 with 3 crossing over onto C♯.",
  "b-melodic-minor":
    "Left hand begins on 4 (4-3-2-1) and crosses 4 over onto F♯ (4-3-2-1), while the right hand keeps 1-2-3-1-2-3-4-5 both ascending and descending.",
  "fsharp-melodic-minor":
    "Unlike F♯ harmonic minor, the right hand starts 2-3 on F♯–G♯ and puts 3-4 on C♯–D♯, thumb on E♯ (F), finishing on 3 (2-3-1-2-3-4-1-3). Going down, right hand shifts to 2-1-3-2-1-4-3.",
  "csharp-melodic-minor":
    "Right hand starts 2-3 on C♯–D♯, thumb on E, then 2-3-4 across F♯–G♯–A♯, thumb on B♯ (C) and 3 on top C♯. Left hand runs 3-2-1-4-3-2-1-2, then descends 1-2-3-4-1-2-3.",
  "gsharp-melodic-minor":
    "Ascending matches G♯ harmonic minor: right hand 3-4-1-2-3-1-2-3 (thumbs on B and E♯/F) and left hand 3-2-1-4-3-2-1-2. Descending shifts to RH 2-1-3-2-1-4-3 and LH 3-1-2-3-1-2-3.",
  "eb-melodic-minor":
    "Ascending matches E♭ harmonic minor: RH 2-1-2-3-4-1-2-3 (thumbs on F and C♮) and LH 2-1-4-3-2-1-3-2. Descending shifts to RH 2-1-4-3-2-1-2 and LH 3-1-2-3-4-1-2.",
  "d-melodic-minor":
    "Right hand plays 1-2-3-1-2-3-4-5 (3 on B♮, 4 on C♯ going up; 4 on C♮, 3 on B♭ coming down); left hand plays 5-4-3-2-1-3-2-1.",
  "g-melodic-minor":
    "Standard 1-2-3-1-2-3-4-5 in the right hand and 5-4-3-2-1-3-2-1 in the left hand — the crossings stay on C and E/E♭ in both directions.",
  "c-melodic-minor":
    "Both hands keep the C-major fingering (RH 1-2-3-1-2-3-4-5, LH 5-4-3-2-1-3-2-1) while raising A and B going up and lowering them to B♭ and A♭ coming down.",
  "f-melodic-minor":
    "Right hand plays 1-2-3-4 (ending on B♭) then 1-2-3-4 on C–D♮–E♮–F up and F–E♭–D♭–C down; left hand plays 5-4-3-2-1-3-2-1 throughout.",
  "bb-melodic-minor":
    "Both hands start 2-1 on B♭–C: right hand 2-1-2-3-1-2-3-4 (thumbs on C and F), left hand 2-1-3-2-1-4-3-2 (4 crosses onto G♮ going up and covers G♭ coming down).",
};
