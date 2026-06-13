export function createQuizSeed(themeId: string) {
  return `${themeId}-${Date.now()}-${Math.random()}`;
}
