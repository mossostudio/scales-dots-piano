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
    "One pip marks the single black key in A harmonic minor: the raised seventh, G\u266f. All seven other notes stay on white keys.",
  "e-harmonic-minor":
    "Two pips mark the two black keys in E harmonic minor: F\u266f from the key signature and the raised seventh, D\u266f.",
  "b-harmonic-minor":
    "The house with a 4 in its smoke stands for the Big Group / Small Group rule: use the 4th finger on F\u266f\u2013G\u2013A\u266f\u2013B and avoid it on C\u266f\u2013D\u2013E.",
  "fsharp-harmonic-minor":
    "The keyboard house shows the Big Group / Small Group rule: the 4th finger lands in F\u266f\u2013G\u266f\u2013A\u2013B (big group) and stays out of C\u266f\u2013D\u2013E (small group), while E\u266f is played on the F key.",
  "csharp-harmonic-minor":
    "The UFO lists the three white keys in C\u266f harmonic minor \u2014 A, C (spelled B\u266f) and E \u2014 while its antenna marks B as the white key you skip.",
  "gsharp-harmonic-minor":
    "The UFO shows the three white keys in G\u266f harmonic minor \u2014 E, G (spelled F\ud834\udd2a) and B \u2014 and marks F on the antenna as the white key you skip.",
  "eb-harmonic-minor":
    "The UFO marks the three white keys in E\u266d harmonic minor \u2014 B (spelled C\u266d), D and F \u2014 with C on the antenna as the white key you skip.",
  "d-harmonic-minor":
    "Two pips mark the two black keys in D harmonic minor: B\u266d from the key signature and the raised seventh, C\u266f.",
  "g-harmonic-minor":
    "Three pips count the three black keys in G harmonic minor: B\u266d and E\u266d from the key signature plus the raised seventh, F\u266f.",
  "c-harmonic-minor":
    "Two pips mark the two black keys in C harmonic minor: E\u266d and A\u266d. Because the seventh is raised to B\u266e, the third flat from the key signature becomes a white key.",
  "f-harmonic-minor":
    "The keyboard house with a 4 in its smoke marks F harmonic minor: the right hand uses 1-2-3-4 on F\u2013G\u2013A\u266d\u2013B\u266d and 1-2-3-4 again on C\u2013D\u266d\u2013E\u266e\u2013F, never reaching for 5.",
  "bb-harmonic-minor":
    "The keyboard house marks the Big Group / Small Group rule: both hands keep the 4th finger in the big group (F\u2013G\u266d\u2013A\u266e\u2013B\u266d) and avoid it on the small group (C\u2013D\u266d\u2013E\u266d).",
  "a-melodic-minor":
    "Two pips mark the two raised black keys ascending in A melodic minor (F\u266f and G\u266f). On the way down, both return to natural, so all descending notes are white keys.",
  "e-melodic-minor":
    "Three pips count the three black keys going up in E melodic minor: F\u266f, C\u266f and D\u266f. Descending lowers C\u266f and D\u266f back to natural, leaving only F\u266f black.",
  "b-melodic-minor":
    "B melodic minor follows the same keyboard-house rule as B harmonic minor: keep the 4th finger in the big group (F\u266f\u2013G\u266f\u2013A\u266f\u2013B up, B\u2013A\u266e\u2013G\u266e\u2013F\u266f down) and out of C\u266f\u2013D\u2013E.",
  "fsharp-melodic-minor":
    "Four pips mark the four black keys ascending in F\u266f melodic minor (F\u266f, G\u266f, C\u266f and D\u266f), while E\u266f is played on the white F key. Descending lowers E\u266f and D\u266f back to E\u266e and D\u266e.",
  "csharp-melodic-minor":
    "The keyboard house guides C\u266f melodic minor ascending: no 4th finger on the small group (C\u266f\u2013D\u266f\u2013E), and 4th finger on the big group (F\u266f\u2013G\u266f\u2013A\u266f), before thumb on B\u266f (C).",
  "gsharp-melodic-minor":
    "The B\u2013E glasses match G\u266f melodic minor descending: lowering F\ud834\udd2a and E\u266f leaves only B and E as white keys plus all five black keys \u2014 the exact key set of its relative major, B major.",
  "eb-melodic-minor":
    "The keyboard house guides E\u266d melodic minor ascending: use 4 on the three black keys G\u266d\u2013A\u266d\u2013B\u266d (big group) and omit 4 on C\u266e\u2013D\u266e\u2013E\u266d (small group), then lower to D\u266d and C\u266d (B) going down.",
  "d-melodic-minor":
    "One pip fits both directions of D melodic minor: going up there is one black key (C\u266f, since B is raised to B\u266e), and coming down there is one black key (B\u266d, since C\u266f returns to C\u266e).",
  "g-melodic-minor":
    "Two pips match both halves of G melodic minor: ascending uses two black keys (B\u266d and F\u266f, with E\u266e white), and descending also uses two black keys (E\u266d and B\u266d, with F\u266e white).",
  "c-melodic-minor":
    "One pip marks the single black key ascending in C melodic minor: only E\u266d is black because A and B are both raised to natural. Coming down adds B\u266d and A\u266d for three black keys.",
  "f-melodic-minor":
    "F melodic minor shares the keyboard-house pattern with F major and F harmonic minor: the right hand runs 1-2-3-4 twice so the 4th finger always lands on B\u266d.",
  "bb-melodic-minor":
    "The keyboard house stands for the Big Group / Small Group fingering shared with B\u266d harmonic minor: use the 4th finger on F\u2013G\u2013A\u2013B\u266d (and F\u2013G\u266d\u2013A\u266d\u2013B\u266d down) and avoid it on C\u2013D\u266d\u2013E\u266d.",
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
    "Standard white-key fingering: right hand 1-2-3 then thumb under on D (1-2-3-4-5), with 4 on G\u266f; left hand 5-4-3-2-1 then 3 crosses over on F.",
  "e-harmonic-minor":
    "Right hand plays 1-2-3 with 2 on F\u266f, thumb under on A, and 4 on D\u266f; left hand runs 5-4-3-2-1 and crosses 3 over onto C.",
  "b-harmonic-minor":
    "Left hand starts on 4 (4-3-2-1) and crosses 4 over onto F\u266f so the 4th finger stays in the big group (F\u2013G\u2013A\u2013B); right hand uses 1-2-3-1-2-3-4-5.",
  "fsharp-harmonic-minor":
    "Right hand starts 3-4 on F\u266f and G\u266f, thumb under on A (1-2-3), then thumb under on E\u266f (F) to finish 1-2-3. Left hand runs 4-3-2-1, crosses 3 onto C\u266f, and turns on 2.",
  "csharp-harmonic-minor":
    "Right hand starts 3-4 on C\u266f and D\u266f, thumb on E (1-2-3), then thumb on B\u266f (C) to finish 1-2-3. Left hand runs 3-2-1, crosses 4 over onto F\u266f, and finishes 3-2-1-2.",
  "gsharp-harmonic-minor":
    "Same fingering layout as C\u266f harmonic minor: right hand 3-4-1-2-3-1-2-3 (thumbs on B and E, with 2 on F\ud834\udd2a/G); left hand 3-2-1-4-3-2-1-2 (4 crosses over onto C\u266f).",
  "eb-harmonic-minor":
    "Both hands start 2-1 on E\u266d and F, then use 2-3-4 (RH) and 4-3-2 (LH) across the three black keys G\u266d\u2013A\u266d\u2013B\u266d, thumbs on C\u266d (B), and finish on D\u2013E\u266d.",
  "d-harmonic-minor":
    "Standard 1-2-3-1-2-3-4-5 in the right hand (3 on B\u266d, 4 on C\u266f) and 5-4-3-2-1-3-2-1 in the left hand (3 crosses over onto B\u266d, 2 on C\u266f).",
  "g-harmonic-minor":
    "Right hand plays 1-2-3 (3 on B\u266d), thumb under on C, then 2-3-4-5 (3 on E\u266d, 4 on F\u266f). Left hand uses 5-4-3-2-1, crossing 3 over onto E\u266d.",
  "c-harmonic-minor":
    "Identical fingering to C major: right hand 1-2-3-1-2-3-4-5 (3 lands on E\u266d and A\u266d) and left hand 5-4-3-2-1-3-2-1 (3 crosses over onto A\u266d).",
  "f-harmonic-minor":
    "Just like F major: right hand 1-2-3-4 then thumb under on C for 1-2-3-4 (so B\u266d stays under 4); left hand 5-4-3-2-1 then 3 crosses over onto D\u266d.",
  "bb-harmonic-minor":
    "Both hands start 2-1 on B\u266d and C. Right hand plays 2-3 on D\u266d\u2013E\u266d, thumb on F, then 2-3-4; left hand crosses 3 onto D\u266d\u2013E\u266d\u2013F (3-2-1), then 4 over onto G\u266d (4-3-2).",
  "a-melodic-minor":
    "Ascending and descending use the same white-key pattern as A harmonic minor: right hand 1-2-3-1-2-3-4-5 (3 and 4 on F\u266f and G\u266f going up) and left hand 5-4-3-2-1-3-2-1.",
  "e-melodic-minor":
    "Right hand plays 1-2-3-1-2-3-4-5 (3 and 4 take C\u266f and D\u266f ascending, then C\u266e and D\u266e descending); left hand plays 5-4-3-2-1-3-2-1 with 3 crossing over onto C\u266f.",
  "b-melodic-minor":
    "Left hand begins on 4 (4-3-2-1) and crosses 4 over onto F\u266f (4-3-2-1), while the right hand keeps 1-2-3-1-2-3-4-5 both ascending and descending.",
  "fsharp-melodic-minor":
    "Unlike F\u266f harmonic minor, the right hand starts 2-3 on F\u266f\u2013G\u266f and puts 3-4 on C\u266f\u2013D\u266f, thumb on E\u266f (F), finishing on 3 (2-3-1-2-3-4-1-3). Going down, right hand shifts to 2-1-3-2-1-4-3.",
  "csharp-melodic-minor":
    "Right hand starts 2-3 on C\u266f\u2013D\u266f, thumb on E, then 2-3-4 across F\u266f\u2013G\u266f\u2013A\u266f, thumb on B\u266f (C) and 3 on top C\u266f. Left hand runs 3-2-1-4-3-2-1-2, then descends 1-2-3-4-1-2-3.",
  "gsharp-melodic-minor":
    "Ascending matches G\u266f harmonic minor: right hand 3-4-1-2-3-1-2-3 (thumbs on B and E\u266f/F) and left hand 3-2-1-4-3-2-1-2. Descending shifts to RH 2-1-3-2-1-4-3 and LH 3-1-2-3-1-2-3.",
  "eb-melodic-minor":
    "Ascending matches E\u266d harmonic minor: RH 2-1-2-3-4-1-2-3 (thumbs on F and C\u266e) and LH 2-1-4-3-2-1-3-2. Descending shifts to RH 2-1-4-3-2-1-2 and LH 3-1-2-3-4-1-2.",
  "d-melodic-minor":
    "Right hand plays 1-2-3-1-2-3-4-5 (3 on B\u266e, 4 on C\u266f going up; 4 on C\u266e, 3 on B\u266d coming down); left hand plays 5-4-3-2-1-3-2-1.",
  "g-melodic-minor":
    "Standard 1-2-3-1-2-3-4-5 in the right hand and 5-4-3-2-1-3-2-1 in the left hand \u2014 the crossings stay on C and E/E\u266d in both directions.",
  "c-melodic-minor":
    "Both hands keep the C-major fingering (RH 1-2-3-1-2-3-4-5, LH 5-4-3-2-1-3-2-1) while raising A and B going up and lowering them to B\u266d and A\u266d coming down.",
  "f-melodic-minor":
    "Right hand plays 1-2-3-4 (ending on B\u266d) then 1-2-3-4 on C\u2013D\u266e\u2013E\u266e\u2013F up and F\u2013E\u266d\u2013D\u266d\u2013C down; left hand plays 5-4-3-2-1-3-2-1 throughout.",
  "bb-melodic-minor":
    "Both hands start 2-1 on B\u266d\u2013C: right hand 2-1-2-3-1-2-3-4 (thumbs on C and F), left hand 2-1-3-2-1-4-3-2 (4 crosses onto G\u266e going up and covers G\u266d coming down).",
};
