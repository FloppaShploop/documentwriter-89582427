const LAUNCH_SEQUENCE = ["1", "2", "Clear", "Clear", "Clear", "Clear"];

export function advanceLaunchSequence(progress: number, key: string): number {
  return key === LAUNCH_SEQUENCE[progress] ? progress + 1 : key === LAUNCH_SEQUENCE[0] ? 1 : 0;
}

export function isLaunchSequenceComplete(progress: number): boolean {
  return progress === LAUNCH_SEQUENCE.length;
}