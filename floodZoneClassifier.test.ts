// floodZoneClassifier.test.ts

import { FloodZoneClassifier } from "./floodZoneClassifier";

describe("FloodZoneClassifier", () => {
  let classifier: FloodZoneClassifier;

  beforeEach(() => {
    classifier = new FloodZoneClassifier();
  });

  describe("Sample Test Cases", () => {
    test("Case #1 from problem statement", () => {
      const input = `FLOODZONE X 15,7 15,11 22,11 22,7
FLOODZONE AE 0,20 0,24 20,24 20,20
FLOODZONE AE 12,14 12,20 18,20 18,14
FLOODZONE VE 0,0 0,20 12,20 12,0
PARCEL 1 8,17 8,22 15,22 15,17
PARCEL 2 16,8 16,15 25,15 25,8
PARCEL 3 16,3 16,5 20,5 20,3`;

      const expected = `Parcel 1 should be insured against a VE zone
Parcel 2 should be insured against a AE zone`;

      const result = classifier.processInput(input);
      expect(result).toBe(expected);
    });

    test("Case #2 from problem statement", () => {
      const input = `FLOODZONE X 12,10 12,15 30,15 30,10
FLOODZONE AE 0,5 0,15 12,15 12,5
FLOODZONE AE 20,0 20,10 30,10 30,0
FLOODZONE VE 0,0 0,5 12,5 12,0
FLOODZONE VE 12,0 12,10 20,10 20,0
PARCEL 1 2,2 2,11 9,11 9,2
PARCEL 2 23,8 23,13 29,13 29,8
PARCEL 3 14,12 14,14 16,14 16,12
PARCEL 4 10,8 10,9 22,9 22,8`;

      const expected = `Parcel 1 should be insured against a VE zone
Parcel 2 should be insured against a AE zone
Parcel 3 should be insured against a X zone
Parcel 4 should be insured against a VE zone`;

      const result = classifier.processInput(input);
      expect(result).toBe(expected);
    });
  });

  describe("Edge Cases", () => {
    test("Parcel with no overlapping flood zones should be omitted", () => {
      const input = `FLOODZONE VE 0,0 0,5 5,5 5,0
PARCEL 1 10,10 10,15 15,15 15,10`;

      const result = classifier.processInput(input);
      expect(result).toBe("");
    });

    test("Parcel completely inside one flood zone", () => {
      const input = `FLOODZONE AE 0,0 0,10 10,10 10,0
PARCEL 1 2,2 2,8 8,8 8,2`;

      const expected = "Parcel 1 should be insured against a AE zone";
      const result = classifier.processInput(input);
      expect(result).toBe(expected);
    });

    test("Multiple parcels overlapping same zones with different risk priorities", () => {
      const input = `FLOODZONE X 0,0 0,10 10,10 10,0
FLOODZONE AE 5,0 5,10 15,10 15,0
FLOODZONE VE 10,0 10,10 20,10 20,0
PARCEL 1 2,2 2,8 8,8 8,2
PARCEL 2 7,2 7,8 13,8 13,2
PARCEL 3 12,2 12,8 18,8 18,2`;

      const expected = `Parcel 1 should be insured against a AE zone
Parcel 2 should be insured against a VE zone
Parcel 3 should be insured against a VE zone`;

      const result = classifier.processInput(input);
      expect(result).toBe(expected);
    });

    test("Parcel overlapping multiple zones - should return riskiest", () => {
      const input = `FLOODZONE X 0,0 0,10 10,10 10,0
FLOODZONE AE 5,0 5,10 15,10 15,0
FLOODZONE VE 10,0 10,10 20,10 20,0
PARCEL 1 3,2 3,8 17,8 17,2`;

      const expected = "Parcel 1 should be insured against a VE zone";
      const result = classifier.processInput(input);
      expect(result).toBe(expected);
    });

    test("Single point overlap (minimal overlap case)", () => {
      const input = `FLOODZONE VE 0,0 0,5 5,5 5,0
PARCEL 1 4,4 4,9 9,9 9,4`;

      const expected = "Parcel 1 should be insured against a VE zone";
      const result = classifier.processInput(input);
      expect(result).toBe(expected);
    });

    test("Adjacent rectangles (no overlap)", () => {
      const input = `FLOODZONE VE 0,0 0,5 5,5 5,0
PARCEL 1 5,0 5,5 10,5 10,0`;

      const result = classifier.processInput(input);
      expect(result).toBe("");
    });
  });

  describe("Input Parsing", () => {
    test("Handles empty input", () => {
      const result = classifier.processInput("");
      expect(result).toBe("");
    });

    test("Handles whitespace and empty lines", () => {
      const input = `
      
FLOODZONE VE 0,0 0,5 5,5 5,0

PARCEL 1 1,1 1,4 4,4 4,1
      
      `;

      const expected = "Parcel 1 should be insured against a VE zone";
      const result = classifier.processInput(input);
      expect(result).toBe(expected);
    });

    test("Handles different coordinate formats", () => {
      const input = `FLOODZONE AE 0,0 0,10 10,10 10,0
PARCEL test123 2,2 2,8 8,8 8,2`;

      const expected = "Parcel test123 should be insured against a AE zone";
      const result = classifier.processInput(input);
      expect(result).toBe(expected);
    });
  });

  describe("Risk Level Priority", () => {
    test("VE has higher priority than AE", () => {
      const input = `FLOODZONE AE 0,0 0,10 10,10 10,0
FLOODZONE VE 5,0 5,10 15,10 15,0
PARCEL 1 3,3 3,7 12,7 12,3`;

      const expected = "Parcel 1 should be insured against a VE zone";
      const result = classifier.processInput(input);
      expect(result).toBe(expected);
    });

    test("AE has higher priority than X", () => {
      const input = `FLOODZONE X 0,0 0,10 10,10 10,0
FLOODZONE AE 5,0 5,10 15,10 15,0
PARCEL 1 3,3 3,7 12,7 12,3`;

      const expected = "Parcel 1 should be insured against a AE zone";
      const result = classifier.processInput(input);
      expect(result).toBe(expected);
    });

    test("All three zones - VE should win", () => {
      const input = `FLOODZONE X 0,0 0,10 10,10 10,0
FLOODZONE AE 3,0 3,10 13,10 13,0
FLOODZONE VE 6,0 6,10 16,10 16,0
PARCEL 1 2,2 2,8 14,8 14,2`;

      const expected = "Parcel 1 should be insured against a VE zone";
      const result = classifier.processInput(input);
      expect(result).toBe(expected);
    });
  });
});
