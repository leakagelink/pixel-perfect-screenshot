/** Play Store review login. This number signs in without an SMS OTP. */
export const PLAY_REVIEW_PHONE = "9111122222";

export function normalizeLoginPhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits === "919111122222" || digits === PLAY_REVIEW_PHONE) return PLAY_REVIEW_PHONE;
  return digits;
}

export function isPlayReviewPhone(value: string): boolean {
  return normalizeLoginPhone(value) === PLAY_REVIEW_PHONE;
}
