/** AdMob identifiers and placement rules. App-open and app-close ads are not used. */
export const ADMOB = {
  publisherId: "pub-1475323931624357",
  appId: "ca-app-pub-1475323931624357~8178753084",
  units: {
    banner: "ca-app-pub-1475323931624357/3890501206",
    native: "ca-app-pub-1475323931624357/2142305261",
    rewarded: "ca-app-pub-1475323931624357/3056940843",
    interstitial: "ca-app-pub-1475323931624357/5698406893",
  },
} as const;

/** Official Google sample units. Used in local/dev so live ads are never clicked by accident. */
export const ADMOB_TEST_UNITS = {
  banner: "ca-app-pub-3940256099942544/6300978111",
  native: "ca-app-pub-3940256099942544/2247696110",
  rewarded: "ca-app-pub-3940256099942544/5224354917",
  interstitial: "ca-app-pub-3940256099942544/1033173712",
} as const;

export const AD_PLACEMENTS = {
  candidateTopBanner: "candidate-top-banner",
  jobsListBanner: "jobs-list-banner",
  gigsListBanner: "gigs-list-banner",
  jobsListNative: "jobs-list-native",
  gigsListNative: "gigs-list-native",
  jobDetailNative: "job-detail-native",
  communityFeedNative: "community-feed-native",
  communitySideNative: "community-side-native",
  overviewRewarded: "overview-rewarded",
  postApplyInterstitial: "post-apply-interstitial",
} as const;

export const AD_RULES = {
  nativeEvery: 6,
  interstitialEveryApplies: 3,
  rewardedDailyCap: 5,
  rewardedReward: "one extra job application today",
} as const;

export type AdFormat = keyof typeof ADMOB.units;
