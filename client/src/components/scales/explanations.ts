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
};
