import { describe, it } from "vitest";
import { getStaticDataReport } from "@/lib/data-validation";

describe("debug transition statuses (temporary)", () => {
  it("prints per-resort lift/rental/shuttle statuses", () => {
    const report = getStaticDataReport(new Date("2026-08-11T00:00:00Z"));
    for (const resort of report.seasonTransition.resorts) {
      console.log(
        `STATUS ${resort.resortId} lift=${resort.lift.status} rental=${resort.rental.status} shuttle=${resort.shuttle.status} ` +
        `liftTargets=${resort.lift.targetCount} rentalTargets=${resort.rental.targetCount} ` +
        `liftCompleted=${resort.lift.completedTargetCount}/${resort.lift.sourceCount} rentalCompleted=${resort.rental.completedTargetCount}/${resort.rental.sourceCount}`
      );
    }
  });
});
