export const SPACEX_TRUMP_ACCOUNTS_PATH = "/spacex-shares-trump-accounts";
export const SAVINGS_YIELD_CALCULATOR_PATH =
  "/tools/savings-yield-gap-calculator";

export const SPACEX_TRUMP_ACCOUNTS_TITLE =
  "SpaceX Shares in Trump Accounts: Dates & What Parents Need to Know";

export const SPACEX_TRUMP_ACCOUNTS_DESCRIPTION =
  "When SpaceX shares hit Trump Accounts, who received 2 shares, what parents should check in the app, and which dates are confirmed versus still unfolding.";

export const SPACEX_DIRECT_ANSWER =
  "SpaceX shares started landing in claimed Trump Accounts on Monday, December 21, 2026, a day earlier than the Tuesday Elon Musk had called most likely. Claimed accounts received two shares together, one from SpaceX and one from Elon, valued at $308.00 on the certificates. Newly claimed eligible kids are scheduled to get theirs in monthly batches.";

export const SPACEX_FAQS = [
  {
    question: "When did SpaceX shares hit Trump Accounts?",
    answer:
      "They started landing on Monday, December 21, 2026, in claimed Trump Accounts. That was a day earlier than the Tuesday Elon Musk had said was most likely. Treasury and SpaceX had not confirmed that Tuesday date in advance.",
  },
  {
    question: "How many SpaceX shares did kids receive?",
    answer:
      "Parents' certificates show 2 shares of SpaceX valued at $308.00. That figure is 2 times the Friday, December 18, 2026 close of $154.00. It is a snapshot, not a promise. One share came from SpaceX, and one was matched by Elon Musk.",
  },
  {
    question: "Who qualifies for the SpaceX shares?",
    answer:
      "Trump Accounts are for eligible U.S. children under 18. Elon's matching share is for eligible kids born on or before December 31, 2026, whose account has been claimed. He has committed to fund eligible accounts claimed through December 31, 2028. Claiming is the step only a parent or guardian can take.",
  },
  {
    question: "What if we just claimed the account?",
    answer:
      "Elon posted that newly claimed eligible kids, born on or before December 31, 2026, are scheduled to receive their two shares in monthly batches. That means newly signed-up kids, not extra shares every month for kids who already received theirs.",
  },
  {
    question: "Can we sell the SpaceX shares?",
    answer:
      "Donated shares generally cannot be sold for five years, or until December 31 of the year the child turns 17, whichever comes first. The money is generally locked until 18, when traditional IRA rules apply. This is a long game.",
  },
  {
    question: "What should parents watch for now?",
    answer:
      "Open the official Trump Accounts app and look for the certificate. If the account is newly claimed, watch for the monthly batch. SpaceX has not published a full definition of currently active for every later case, and Elon's yearly-share pledge still has no published schedule. Check the official app and TrumpAccounts.gov rather than social posts.",
  },
] as const;

export const SPACEX_RELATED_EPISODE_IDS = [
  "qTmoYc8J_00",
  "dJJXRErJwEc",
  "0l-u4Hmyudk",
  "cKBjxCr8Rgc",
  "lI5PNVuKODM",
  "pV_wdU7o1FU",
] as const;

export function isSpacexRelatedEpisode(videoId: string): boolean {
  return (SPACEX_RELATED_EPISODE_IDS as readonly string[]).includes(videoId);
}
