import { describe, expect, it } from "vitest";
import { advanceLaunchSequence, isLaunchSequenceComplete } from "./calculator-launch";

describe("calculator launch sequence", () => {
  it("opens only after 1, 2, and the fourth consecutive Clear", () => {
    let progress = 0;
    for (const key of ["1", "2", "Clear", "Clear", "Clear"]) {
      progress = advanceLaunchSequence(progress, key);
      expect(isLaunchSequenceComplete(progress)).toBe(false);
    }
    progress = advanceLaunchSequence(progress, "Clear");
    expect(isLaunchSequenceComplete(progress)).toBe(true);
  });

  it("does not open with the old four-zero sequence or interrupted input", () => {
    for (const keys of [
      ["0", "0", "0", "0"],
      ["1", "2", "Clear", "3", "Clear", "Clear", "Clear", "Clear"],
      ["2", "1", "Clear", "Clear", "Clear", "Clear"],
    ]) {
      let progress = 0;
      for (const key of keys) {
        progress = advanceLaunchSequence(progress, key);
        expect(isLaunchSequenceComplete(progress)).toBe(false);
      }
    }
  });
});