export const preferenceName = "ms_cookie_preferences";

export function cookiePreference(header: string) {
  return /(?:^|;\s*)ms_cookie_preferences=(v1\.[01][01])(?:;|$)/.exec(header)?.[1] ?? "";
}
