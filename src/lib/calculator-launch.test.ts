import { describe, expect, it } from "vitest";
import { advanceLaunchSequence, isLaunchSequenceComplete } from "./calculator-launch";

describe("calculator launch sequence", () => {
  it("opens only after typing the complete word lock", () => {
    let progress = 0;
    for (const key of ["l", "o", "c"]) {
      progress = advanceLaunchSequence(progress, key);
      expect(isLaunchSequenceComplete(progress)).toBe(false);
    }
    progress = advanceLaunchSequence(progress, "k");
    expect(isLaunchSequenceComplete(progress)).toBe(true);
  });

  it("does not open with either old calculator passcode or interrupted typing", () => {
    for (const keys of [
      ["0", "0", "0", "0"],
      ["1", "2", "Clear", "Clear", "Clear", "Clear"],
      ["l", "o", "x", "c", "k"],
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