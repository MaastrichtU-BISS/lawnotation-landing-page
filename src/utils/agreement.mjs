export function calculateAgreement(labelsA, labelsB) {
  if (!Array.isArray(labelsA) || !Array.isArray(labelsB)) {
    throw new TypeError("Both annotator labels must be arrays.");
  }

  if (labelsA.length === 0 || labelsA.length !== labelsB.length) {
    throw new RangeError("Annotator label arrays must have the same non-zero length.");
  }

  if (
    [...labelsA, ...labelsB].some(
      (label) => typeof label !== "string" || label.length === 0,
    )
  ) {
    throw new TypeError("Every annotator label must be a non-empty string.");
  }

  const countsA = new Map();
  const countsB = new Map();
  let matches = 0;

  for (let index = 0; index < labelsA.length; index += 1) {
    const labelA = labelsA[index];
    const labelB = labelsB[index];

    countsA.set(labelA, (countsA.get(labelA) ?? 0) + 1);
    countsB.set(labelB, (countsB.get(labelB) ?? 0) + 1);

    if (labelA === labelB) {
      matches += 1;
    }
  }

  const length = labelsA.length;
  const exactAgreement = matches / length;
  const expectedMatches = [...countsA].reduce(
    (sum, [label, countA]) => sum + countA * (countsB.get(label) ?? 0),
    0,
  );
  const expectedAgreement = expectedMatches / (length * length);
  const kappa =
    expectedAgreement === 1
      ? null
      : (matches * length - expectedMatches) /
        (length * length - expectedMatches);

  return { exactAgreement, expectedAgreement, kappa };
}
