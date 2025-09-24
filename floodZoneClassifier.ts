interface Point {
  x: number;
  y: number;
}

enum ZoneIdentifier {
  PARCEL = "parcel",
  FLOOD_ZONE = "floodzone",
}

enum FloodZoneEnum {
  VE = "VE",
  AE = "AE",
  X = "X",
}

type FloodZoneType = `${FloodZoneEnum}`;

interface Rectangle {
  bottomLeft: Point;
  topLeft: Point;
  topRight: Point;
  bottomRight: Point;
}

interface FloodZone extends Rectangle {
  type: FloodZoneType;
}

interface Parcel extends Rectangle {
  id: string;
}

enum RiskLevel {
  VE = 3,
  AE = 2,
  X = 1,
}

/**
 * example input: 
 *  FLOODZONE X 15,7 15,11 22,11 22,7
    FLOODZONE AE 0,20 0,24 20,24 20,20
    FLOODZONE AE 12,14 12,20 18,20 18,14
    FLOODZONE VE 0,0 0,20 12,20 12,0
    PARCEL 1 8,17 8,22 15,22 15,17
    PARCEL 2 16,8 16,15 25,15 25,8
    PARCEL 3 16,3 16,5 20,5 20,3
 */

class FloodZoneClassifier {
  //state
  private parcels: Parcel[] = [];
  private floodZones: FloodZone[] = [];

  private parsePoint(coordinates: string) {
    const [x, y] = coordinates.split(",").map(Number);
    return { x, y };
  }

  // parse each line of input and populate floodZones and parcels
  private parseLine(line: string) {
    const parts = line.trim().split(" ");
    const identifier: `${ZoneIdentifier}` = parts[0] as `${ZoneIdentifier}`;
    const points = parts.slice(2).map((part) => this.parsePoint(part));

    // coordinates are in a clockwise order starting from bottom-left
    const rectangle: Rectangle = {
      bottomLeft: points[0],
      topLeft: points[1],
      topRight: points[2],
      bottomRight: points[3],
    };

    if (identifier.toLowerCase() === ZoneIdentifier.FLOOD_ZONE) {
      this.floodZones.push({
        type: parts[1] as FloodZoneType,
        ...rectangle,
      });
    }

    if (identifier.toLowerCase() === ZoneIdentifier.PARCEL) {
      this.parcels.push({
        id: parts[1],
        ...rectangle,
      });
    }
  }

  //algorithm: both x and y axes must overlap for two rectangles to overlap
  private rectanglesOverlap(rect1: Rectangle, rect2: Rectangle) {
    const r1Left = rect1.bottomLeft.x;
    const r1Right = rect1.bottomRight.x;
    const r1Bottom = rect1.bottomLeft.y;
    const r1Top = rect1.topLeft.y;

    const r2Left = rect2.bottomLeft.x;
    const r2Right = rect2.bottomRight.x;
    const r2Bottom = rect2.bottomLeft.y;
    const r2Top = rect2.topLeft.y;

    const xOverlap = r1Left < r2Right && r1Right > r2Left;
    const yOverlap = r1Bottom < r2Top && r1Top > r2Bottom;

    return xOverlap && yOverlap;
  }

  // get riskiest flood zone that overlaps with a parcel
  private getRiskiestZone(parcel: Parcel) {
    let riskiestZone: FloodZoneType | null = null;
    let highestRisk = 0;
    for (const zone of this.floodZones) {
      if (this.rectanglesOverlap(zone, parcel)) {
        const risk = RiskLevel[zone.type];
        //keep looking for higher risk zones until we find the riskiest one
        if (risk > highestRisk) {
          highestRisk = risk;
          riskiestZone = zone.type;
        }
      }
    }

    return riskiestZone;
  }

  public processInput(input: string) {
    const lines = input.trim().split("\n");

    //reset state
    this.floodZones = [];
    this.parcels = [];

    lines.forEach((line) => this.parseLine(line));

    const results: string[] = [];

    for (const parcel of this.parcels) {
      //get the riskiest flood zone for each parcel
      const riskiestZone = this.getRiskiestZone(parcel);
      if (riskiestZone) {
        results.push(
          `Parcel ${parcel.id} should be insured against a ${riskiestZone} zone`
        );
      }
    }

    return results.join("\n");
  }
}

export { FloodZoneClassifier };
