/**
 * Mock fixtures for the hackathon MVP.
 * In Phase I, these are replaced by responses from the Hermes Skill via the API route.
 */

const aida = (id: string) => `https://lh3.googleusercontent.com/aida-public/${id}`;

export const images = {
  // Avatars
  learnerProfile: aida(
    "AB6AXuCM4W2RFnOE0IqV5G9UuNHwkvJu9SxVgigjFDrk9ABpY_UzVN67lGmgUFCKd0I--b6tE6aZGW-rVMgfpk0x16mmKSbFsDvQ123mlxdFUFibtdIdiiKignw40mzeALkJ9giTTiFEEhK_XV1Zb5kUsrKBBPvzaMqA1J-m0-P8PEfcVNdH_8d9EvuqsZnHskPDoU7Uyx3v7b9UfqL3WQ4PgneK0NkDIXc72TKA_OxoUTsTU-HYVZ9fzw9P_0bLk3v8dvkyqYhxOfVB1Wj_"
  ),
  sherlockPortrait: aida(
    "AB6AXuAUUu-vhqes_TYw4CKS8TuzPs8pBzmpMe1hPos1c3cvozrthcwT4biZoBgHds1C38LSHDoxgBoNFK3i6br5QrUVeMecIL30PGlhAy4R9q3dW3e1zZqD1fIriXGlIVDQDpN5BAzYMHNT2M2KjpcVB5BSIvL_8dX-sEyysjs2W3S3qJBpVw2hDivooEmbkxzXHgexrKHEWf4oqnIZSETJYr6Q5pFQ0us6LYiXIlFU8PzAb8Fmw10pRDaZSRz_aZI3vLVi4Kl8qB5tOPfQ"
  ),
  sherlockAvatar: aida(
    "AB6AXuC_q9tGuPETBKQSTajX4qGchOx9qKR8fnyar_KdebnJ24gV6EVuz0OiYZpsDz0p9S0g6IG6F31MN65X7GCahJL4lFNgXbF2dC9eNaJzuuXqpR813eZ-cG3ENAdpVVBTrSEypUd_SjlrBNdOeziqKDGMg0htiF4Kq9CFtElscvenIyLJVxpkOaaUOPx1CsPm1vichdMGKBDGw7pSKy8p5eT3XhxeE_sSvUfjpLInCal-0XUfd7vf881Kjgj_70wEWUMPHS4kOPA39SCX"
  ),
  // Scenes
  victorianLondon: aida(
    "AB6AXuBWROrc5NBnHSZwTB3xte87xw_Gb8WpVEYEB7MF1knYCUiyDKhP4jse4bm5JQs-ZB3mHhRDuQICv-bOTiMYvTqmfxm7Jf83Ph7iKYKnYPye1Mvn-oG9oozM3rXL8mSOdSdbDHYpor6Z6OIyT2tryqKfGDru3Omo0JyxrdjCdojO-dPnyYOwWBqsw3Q_GbehbSXRZ6IRj92aOUC8M8Ip5eauv9FhZTHm-tqsaCDaleN3Az9dnrx9erA46o9QKw9zgZ209-v2qsiz0wti"
  ),
  bakerStreetFog: aida(
    "AB6AXuAjN1Y_GB2vI_9n0BgkOYtsvhWal4djsfDEwkfqwxKcFlhOrlz4qIcHZFwBkWLyHXfyIwO0fjE5oWBLnTBdRhDGyTfLWdJVlIpd-MMV-LYhf29OyWqaBV_9fHdqGHv6YpDtSxrgHCEudVQf9u9mr9SQUX7dPWd56sfmRCdFgg4e1tmC3kYl1HsUciTYoedZfqhc2L459Py9YLg7_jR1y5tiqXIQBMcTjHzYzJSwFNh0JoGpZAfNCqpqt0rptCB0HOlWyqrCr7JDXidQ"
  ),
  // Book covers
  prideAndPrejudice: aida(
    "AB6AXuC34uFgvL4m5t26zwt6xnLRiLv8PCsYdBN5anEmwosAPLm89QKvGB-YkV0f3Fr40gpD9I-FsftDNLBF14lTEq2QvqSCTUMN5O1HgXE6D4137WqoNlT4dWAU7Q5MC18tfjbtEbjNKIUo_gnI4J1qRqFNrnFhM2VDCNqvfh3rqgPX7pBMGG2j-Jf8A2d_6EelKZ7-VntIkv2u-BQHn3cYft4sFZVSM49s2_5KAKeFARmHDabbpCRXHVBdml-y95a4HPCqiecIQNMqMMUF"
  ),
  greatGatsby: aida(
    "AB6AXuCFdcQZiegich_rLBxjs_92e2WJnnnQHoplQ8oabEnbTTiovF0YFdrjvRVE8TvVVeWdBS7tnw0qPGRMCVgaY5hfmuRYr1wm-OeNoZwFXxw1ZYTbjFPtIeNrcozqtZx3Z0quDEblUBSuPn1K5Wyddh2AORZGZbrfRbsqQQmUr4S2fT878N9s_wKYrt9bQMMWnA-2FYKMx8TRs7ntcXLsCoQ0H2hMR9Q33uu1Tg7_O-ZgkUSXsfV8tyg0iBuQyPjQIIZS_4TisUzBN8s2"
  ),
  aliceInWonderland: aida(
    "AB6AXuDyEPnMx3MXm3u3kejSrkrLAIE495g09ehs9_PpGlTlW7P8LO4WIyqrO_l_zPqs-rT-LHLQ7LTjCqPlfVwQkFrX-jMlLYlY8K8uKFgxQJd1CzeBbdLBWUPOfHB0LOFyg3Vfg0CRVktEW3tcVfgkUM718NaJlG7FXKUrO0OvUYIU4r8C4W7vKslqLs-AqkOizoI9G0qQEcclf1SzrDZ4f33myVBiDjr4DuE1NQV9rdUpvM3127Lr22k0WygOU2CoRq84jIihNLhXbDZP"
  ),
  // Completed story thumbnails (from progress screen)
  completedSilentThames: aida(
    "AB6AXuAL2lfl5r4EXrtUAZOERCh-N6iDOzObeo8c2yeAoEjO0_ipZ3VI-gNbFRnjyO9vXcFxx6TKvav0kHUP9gU3Ve6QbkpKpJx7eamZ0XXBg8vySaup64nJ9dnutTP66rhwncb9Lxm_y5nemW5Iv0cAheREeoXtw6I1fPoWEy4q6RfDIpcXAXqdI4_l9ydCJv46BbKu9dlXrVfZcZbSKZVfZ7wb6dIGg7SeDvsNsPZPyUvifh0WRLk5duOvJYPUJ4LiPxUAssAnLA2DX53r"
  ),
  completedWestEgg: aida(
    "AB6AXuAMGijFrXdw1MLFPoDTuWKBtn6dkR4NU90KfCfdi_MjtgTFXcULOdV9wbPYyqH5MGNzCsstUMm4pKN3oItZrq-c5GW42TLG63ZnaHSurzGTlXy2Ym7wbQX1_fZt1dt1xoniS6szl6rgXPffPVg3G_xe3jvbUCdXPUX2HzIhCes0eZpT-dvd-fUZOjE_J72gE4mq3Z5ieBciJddqgoqPZHERDMG5MRhCDlodkB-yLGt00aArRwp0wRyDNVuFzIlcPgQhwh61cU5Y8GPZ"
  ),
  completedScholarsKey: aida(
    "AB6AXuC4S8AASWoxfFRsxXo-STDFFeUWvJ1QDQ4wItjIaJh7ZyrVvi7zHRqBm7ChZUxV1_DiCGrG1ej2nDeBX50uM7MPGPU7KMaojQs-L1sioF3SqpIDxlxlxSR7z9CUT4Ep8ua7gunEqyHvYsSmVtUo7scC4MxlW5LXI9EI_2NMkrLc0ucffh3xCDsQ4kCLSZfpUhTo60g8dT4eXYiMJ_T5K_tjsnfe6q8bDSmJyeIqPSuD6Aa85xcVO4ZyHaWRM_EShd_I1Dp-iBcgYleD"
  ),
};

export interface Book {
  id: string;
  title: string;
  author: string;
  coverSrc: string;
  cefrRange: string;
  badgeVariant: "amber" | "secondary" | "tertiary";
  totalChapters: number;
  currentChapter: number;
  progressPct: number;
  active: boolean;
}

// Library catalogue. None of these are pre-marked as "currently reading" —
// active state is derived from real progress (lastReadDate, readDays, etc.)
// at render time, not baked in here.
export const books: Book[] = [
  {
    id: "sherlock-bohemia",
    title: "The Adventures of Sherlock Holmes",
    author: "Sir Arthur Conan Doyle",
    coverSrc: images.victorianLondon,
    cefrRange: "A2 → B1 (B2 ch.3)",
    badgeVariant: "amber",
    totalChapters: 4,
    currentChapter: 0,
    progressPct: 0,
    active: false,
  },
  {
    id: "pride-and-prejudice",
    title: "Pride and Prejudice",
    author: "Jane Austen",
    coverSrc: images.prideAndPrejudice,
    cefrRange: "A2 → B1",
    badgeVariant: "tertiary",
    totalChapters: 3,
    currentChapter: 0,
    progressPct: 0,
    active: false,
  },
  {
    id: "great-gatsby",
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    coverSrc: images.greatGatsby,
    cefrRange: "A2 → B1",
    badgeVariant: "secondary",
    totalChapters: 2,
    currentChapter: 0,
    progressPct: 0,
    active: false,
  },
  {
    id: "alice-wonderland",
    title: "Alice's Adventures in Wonderland",
    author: "Lewis Carroll",
    coverSrc: images.aliceInWonderland,
    cefrRange: "A2 → B1",
    badgeVariant: "amber",
    totalChapters: 3,
    currentChapter: 0,
    progressPct: 0,
    active: false,
  },
  // pride-and-prejudice and great-gatsby keep their fixture totals at 3 / 2
  // respectively now that the registry chapter counts match.
  {
    id: "poe-tell-tale-heart",
    title: "The Tell-Tale Heart",
    author: "Edgar Allan Poe",
    coverSrc: images.completedSilentThames,
    cefrRange: "B1",
    badgeVariant: "secondary",
    totalChapters: 2,
    currentChapter: 0,
    progressPct: 0,
    active: false,
  },
];

// "Stories Completed" is empty until the learner finishes one. The thumbnail
// images stay in `images` for future use.
export const completedStories: Array<{
  id: string;
  title: string;
  badge: string;
  thumbnailSrc: string;
}> = [];

export interface Chapter {
  id: string;
  bookId: string;
  number: number;
  title: string;
  status: "completed" | "in-progress" | "locked";
}

// Sherlock chapter list — chapter 1 is the only one in-progress on fresh
// install; subsequent chapters unlock as the learner advances. All four
// chapters are fully authored (A2 + B1 variants) in
// `content/stories/sherlock-bohemia/chapters.ts`.
export const sherlockChapters: Chapter[] = [
  { id: "ch-1", bookId: "sherlock-bohemia", number: 1, title: "The King's Arrival", status: "in-progress" },
  { id: "ch-2", bookId: "sherlock-bohemia", number: 2, title: "A Delicate Mission", status: "locked" },
  { id: "ch-3", bookId: "sherlock-bohemia", number: 3, title: "A Scandal in Bohemia", status: "locked" },
  { id: "ch-4", bookId: "sherlock-bohemia", number: 4, title: "The Final Deduction", status: "locked" },
];
