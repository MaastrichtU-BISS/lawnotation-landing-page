import assert from "node:assert/strict";
import test from "node:test";
import { calculateAgreement } from "./agreement.mjs";

const categories = ["Duty", "Condition", "Exception", "No label"];

function getLabelCombinations() {
  return Array.from({ length: categories.length ** 3 }, (_, value) =>
    Array.from({ length: 3 }, (__, index) => {
      const categoryIndex =
        Math.floor(value / categories.length ** index) % categories.length;
      return categories[categoryIndex];
    }),
  );
}

function calculateExpectedResults(labelsA, labelsB) {
  let matches = 0;
  const countsA = new Map();
  const countsB = new Map();

  labelsA.forEach((label, index) => {
    if (label === labelsB[index]) {
      matches += 1;
    }
    countsA.set(label, (countsA.get(label) ?? 0) + 1);
    countsB.set(labelsB[index], (countsB.get(labelsB[index]) ?? 0) + 1);
  });

  const exactAgreement = matches / labelsA.length;
  const expectedAgreement = [...categories].reduce(
    (sum, category) =>
      sum +
      ((countsA.get(category) ?? 0) * (countsB.get(category) ?? 0)) /
        labelsA.length ** 2,
    0,
  );

  return {
    exactAgreement,
    expectedAgreement,
    kappa:
      expectedAgreement === 1
        ? null
        : (exactAgreement - expectedAgreement) / (1 - expectedAgreement),
  };
}

test("calculates the prefilled sample as 67% agreement and kappa 0.50", () => {
  const result = calculateAgreement(
    ["Duty", "Condition", "Exception"],
    ["Duty", "Condition", "Duty"],
  );

  assert.equal(result.exactAgreement, 2 / 3);
  assert.equal(result.expectedAgreement, 1 / 3);
  assert.equal(result.kappa, 0.5);
});

test("returns undefined kappa when there is no variation in labels", () => {
  const result = calculateAgreement(
    ["Duty", "Duty", "Duty"],
    ["Duty", "Duty", "Duty"],
  );

  assert.equal(result.exactAgreement, 1);
  assert.equal(result.expectedAgreement, 1);
  assert.equal(result.kappa, null);
});

test("calculates valid results for all 4,096 label combinations", () => {
  const combinations = getLabelCombinations();
  let checkedCombinations = 0;

  for (const labelsA of combinations) {
    for (const labelsB of combinations) {
      const actual = calculateAgreement(labelsA, labelsB);
      const expected = calculateExpectedResults(labelsA, labelsB);

      assert.equal(actual.exactAgreement, expected.exactAgreement);
      assert.ok(
        Math.abs(actual.expectedAgreement - expected.expectedAgreement) < 1e-12,
      );
      if (expected.kappa === null) {
        assert.equal(actual.kappa, null);
      } else {
        assert.ok(Math.abs(actual.kappa - expected.kappa) < 1e-12);
      }

      checkedCombinations += 1;
    }
  }

  assert.equal(checkedCombinations, 4096);
});

test("rejects malformed or empty label arrays", () => {
  assert.throws(() => calculateAgreement("Duty", ["Duty"]), TypeError);
  assert.throws(() => calculateAgreement([], []), RangeError);
  assert.throws(() => calculateAgreement(["Duty"], ["Duty", "Condition"]), RangeError);
  assert.throws(() => calculateAgreement([""], ["Duty"]), TypeError);
});
