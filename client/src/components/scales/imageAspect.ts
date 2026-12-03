/** Intrinsic pixel sizes of every score, fingering and illustration image.
 *  Measured from the delivered WebP files so a placeholder box reserves the
 *  final layout before the bitmap decodes: no white flash, no layout shift. */
export const IMAGE_SIZE: Record<string, { w: number; h: number }> = {
  "/media/d_major_fingering.webp": { w: 826, h: 326 },
  "/media/d_major_score.webp": { w: 1156, h: 480 },
  "/media/fing_a_major.webp": { w: 992, h: 380 },
  "/media/fing_ab_major.webp": { w: 998, h: 382 },
  "/media/fing_b_major.webp": { w: 986, h: 376 },
  "/media/fing_bb_major.webp": { w: 998, h: 388 },
  "/media/fing_c_major.webp": { w: 988, h: 366 },
  "/media/fing_db_major.webp": { w: 992, h: 386 },
  "/media/fing_e_major.webp": { w: 984, h: 378 },
  "/media/fing_eb_major.webp": { w: 994, h: 388 },
  "/media/fing_f_major.webp": { w: 980, h: 414 },
  "/media/fing_fsharp_major.webp": { w: 1000, h: 436 },
  "/media/fing_g_major.webp": { w: 978, h: 374 },
  "/media/illus_a_major.webp": { w: 800, h: 317 },
  "/media/illus_ab_major.webp": { w: 800, h: 293 },
  "/media/illus_b_major.webp": { w: 800, h: 297 },
  "/media/illus_bb_major.webp": { w: 800, h: 288 },
  "/media/illus_c_major.webp": { w: 800, h: 340 },
  "/media/illus_d_major.webp": { w: 800, h: 349 },
  "/media/illus_e_major.webp": { w: 800, h: 319 },
  "/media/illus_eb_major.webp": { w: 800, h: 328 },
  "/media/illus_f_major.webp": { w: 800, h: 347 },
  "/media/illus_fsharp_major.webp": { w: 800, h: 330 },
  "/media/illus_g_major.webp": { w: 800, h: 355 },
  "/media/opt_a_major.webp": { w: 630, h: 568 },
  "/media/opt_ab_major.webp": { w: 652, h: 660 },
  "/media/opt_b_major.webp": { w: 664, h: 594 },
  "/media/opt_bb_major.webp": { w: 584, h: 552 },
  "/media/opt_c_major.webp": { w: 638, h: 592 },
  "/media/opt_d_major.webp": { w: 650, h: 606 },
  "/media/opt_db_major.webp": { w: 662, h: 606 },
  "/media/opt_e_major.webp": { w: 662, h: 552 },
  "/media/opt_eb_major.webp": { w: 618, h: 590 },
  "/media/opt_f_major.webp": { w: 680, h: 580 },
  "/media/opt_fsharp_major.webp": { w: 604, h: 552 },
  "/media/opt_g_major.webp": { w: 626, h: 574 },
};

export function imageAspect(src: string): number | undefined {
  const size = IMAGE_SIZE[src];
  return size ? size.w / size.h : undefined;
}
