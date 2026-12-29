import { normalizeMuscleLoads, parseLoadInput } from "./normalizeMuscleLoads";

describe("parseLoadInput", () => {
  it("parses a plain decimal number", () => {
    expect(parseLoadInput("0.8")).toBe(0.8);
  });

  it("accepts a localised decimal comma", () => {
    expect(parseLoadInput("0,8")).toBe(0.8);
  });

  it("accepts integer input", () => {
    expect(parseLoadInput("1")).toBe(1);
  });

  it("returns null for garbage input", () => {
    expect(parseLoadInput("abc")).toBeNull();
  });

  it("returns null for empty or whitespace-only input", () => {
    expect(parseLoadInput("")).toBeNull();
    expect(parseLoadInput("   ")).toBeNull();
  });
});

describe("normalizeMuscleLoads", () => {
  it("returns an empty list for empty input", () => {
    expect(normalizeMuscleLoads([])).toEqual([]);
  });

  it("drops zero, negative, NaN and infinite loads", () => {
    const result = normalizeMuscleLoads([
      { muscle: "chest", load: 0 },
      { muscle: "biceps", load: -0.5 },
      { muscle: "abs", load: Number.NaN },
      { muscle: "quads", load: Number.POSITIVE_INFINITY },
      { muscle: "calves", load: 0.6 },
    ]);
    expect(result).toEqual([{ muscle: "calves", load: 0.6 }]);
  });

  it("drops loads that round to zero", () => {
    expect(normalizeMuscleLoads([{ muscle: "traps", load: 0.004 }])).toEqual(
      [],
    );
  });

  it("clamps loads above 1 to 1", () => {
    expect(
      normalizeMuscleLoads([{ muscle: "triceps", load: 2.5 }]),
    ).toEqual([{ muscle: "triceps", load: 1 }]);
  });

  it("rounds loads to two decimal places", () => {
    expect(normalizeMuscleLoads([{ muscle: "lats", load: 0.456 }])).toEqual([
      { muscle: "lats", load: 0.46 },
    ]);
  });

  it("keeps the highest load when a muscle is duplicated", () => {
    const result = normalizeMuscleLoads([
      { muscle: "chest", load: 0.4 },
      { muscle: "chest", load: 0.9 },
      { muscle: "chest", load: 0.6 },
    ]);
    expect(result).toEqual([{ muscle: "chest", load: 0.9 }]);
  });

  it("preserves insertion order of muscles", () => {
    const result = normalizeMuscleLoads([
      { muscle: "glutes", load: 0.7 },
      { muscle: "quads", load: 1 },
      { muscle: "hamstrings", load: 0.4 },
    ]);
    expect(result.map((load) => load.muscle)).toEqual([
      "glutes",
      "quads",
      "hamstrings",
    ]);
  });
});