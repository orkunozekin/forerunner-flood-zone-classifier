import { FloodZoneClassifier } from "./floodZoneClassifier";

export function main(inputFilePath: string): void {
  const fs = require("fs");

  try {
    const input = fs.readFileSync(inputFilePath, "utf8");
    const classifier = new FloodZoneClassifier();
    const output = classifier.processInput(input);
    console.log(output);
  } catch (error) {
    console.error("Error reading file:", error);
    process.exit(1);
  }
}

if (require.main === module) {
  const inputFile = process.argv[2];
  if (!inputFile) {
    console.error("Usage: node main.js <input-file>");
    process.exit(1);
  }
  main(inputFile);
}
