/** One page for all thirty-six scale questions.
 *
 *  The URL carries two facts: the scale slug and which question is being asked.
 *  `App.tsx` renders this component with those two props, and the component reads
 *  the matching row out of `scaleData.ts`. Previously there were twelve separate
 *  page files per question; the rendered output is identical.
 *
 *  Note the long-standing naming quirk in the routes: question 2 shows the
 *  illustration and question 3 shows the fingering. The step numbers below are
 *  what the learner sees, and they match the stepper in `QuizLayout`.
 */
import { IllustrationQuestion, BlackWhiteQuestion, FingeringQuestion } from "@/components/scales/QuizQuestions";
import { FINGERING_DATA, ILLUSTRATION_DATA, SCALE_ROWS, SCORE_DATA } from "@/components/scales/scaleData";

function rowFor(slug: string) {
  const row = SCALE_ROWS.find(candidate => candidate.slug === slug);
  if (!row) throw new Error(`Unknown scale: ${slug}`);
  return row;
}

export function ScalePlay({ slug }: { slug: string }) {
  const row = rowFor(slug);
  const data = SCORE_DATA[slug];
  return <BlackWhiteQuestion scale={row.label} basePath={row.basePath}
    notes={data.notes} dots={data.dots} image={data.image} />;
}

export function ScaleIllustration({ slug }: { slug: string }) {
  const row = rowFor(slug);
  return <IllustrationQuestion scale={row.label} basePath={row.basePath}
    options={ILLUSTRATION_DATA[slug]} />;
}

export function ScaleFingering({ slug }: { slug: string }) {
  const row = rowFor(slug);
  const data = FINGERING_DATA[slug];
  return <FingeringQuestion scale={row.label} basePath={row.basePath}
    options={data.options} image={data.image} cells={data.cells} enharmonicTags={data.enharmonicTags} />;
}
