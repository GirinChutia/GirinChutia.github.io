export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type ObjectClass = "car" | "cyclist" | "sign";

export interface GTBox {
  id: string;
  cls: ObjectClass;
  box: Box;
  /** Optional real image-space pixel area for COCO AP_S / AP_M / AP_L bucketing. */
  areaPx?: number;
  /** Optional image identifier so matching and maxDets stay scoped per image. Defaults to "img0". */
  imageId?: string;
  /** COCO crowd region: allows multiple matches without locking and scores overlap via IoA (inter / areaPred). */
  isCrowd?: boolean;
  label?: string;
}

export interface PredBox {
  id: string;
  cls: ObjectClass;
  score: number;
  box: Box;
  areaPx?: number;
  /** Optional image identifier so matching and maxDets stay scoped per image. Defaults to "img0". */
  imageId?: string;
  label?: string;
}

export type FPReason = "duplicate" | "wrong_class" | "low_iou" | "background";

export interface IoUResult {
  iou: number;
  interArea: number;
  unionArea: number;
  areaA: number;
  areaB: number;
  interBox: Box | null;
}

export interface MatchDecision {
  rank: number;
  pred: PredBox;
  isTP: boolean;
  matchedGTId: string | null;
  bestIoU: number;
  bestSameClassIoU: number;
  fpReason: FPReason | null;
}

export interface MatchResult {
  decisions: MatchDecision[];
  matchedGTIds: Set<string>;
  missedGTs: GTBox[];
  tp: number;
  fp: number;
  fn: number;
  precision: number;
  recall: number;
}

export interface PRPoint {
  rank: number;
  predId: string;
  score: number;
  isTP: boolean;
  cumTP: number;
  cumFP: number;
  precision: number;
  recall: number;
}

export type APMethod = "all" | "11pt" | "101pt";

export interface APResult {
  ap: number;
  rawPoints: PRPoint[];
  envelope: PRPoint[];
  samples: { r: number; p: number }[];
  segments: { r0: number; r1: number; p: number }[];
}

export interface ClassAP {
  cls: ObjectClass;
  gtCount: number;
  predCount: number;
  ap: number;
}

export interface CocoReport {
  thresholds: number[];
  apByThreshold: { threshold: number; map: number; perClass: ClassAP[] }[];
  mAP: number;
  ap50: number;
  ap75: number;
  perClassMean: Record<ObjectClass, number>;
  byScale: { small: number | null; medium: number | null; large: number | null };
}

export interface OperatingPointMetrics {
  tp: number;
  fp: number;
  fn: number;
  precision: number;
  recall: number;
  f1: number;
  meanAbsScoreError: number;
  brier: number;
  ece: number;
}

export const COCO_THRESHOLDS = [0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95] as const;

export function boxArea(b: Box): number {
  return Math.max(0, b.w) * Math.max(0, b.h);
}

export function computeIoU(a: Box, b: Box): IoUResult {
  const areaA = boxArea(a);
  const areaB = boxArea(b);
  const x1 = Math.max(a.x, b.x);
  const y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + Math.max(0, a.w), b.x + Math.max(0, b.w));
  const y2 = Math.min(a.y + Math.max(0, a.h), b.y + Math.max(0, b.h));
  const iw = Math.max(0, x2 - x1);
  const ih = Math.max(0, y2 - y1);
  const interArea = iw * ih;
  const unionArea = areaA + areaB - interArea;
  const iou = unionArea > 0 ? interArea / unionArea : 0;
  const interBox = iw > 0 && ih > 0 ? { x: x1, y: y1, w: iw, h: ih } : null;
  return { iou, interArea, unionArea, areaA, areaB, interBox };
}

function imageKey(item: { imageId?: string }): string {
  return item.imageId ?? "img0";
}

function sortAndLimitPreds(preds: PredBox[], maxDets: number): PredBox[] {
  const sorted = preds
    .map((pred, idx) => ({ pred, idx }))
    .sort((a, b) => (b.pred.score !== a.pred.score ? b.pred.score - a.pred.score : a.idx - b.idx))
    .map((entry) => entry.pred);

  if (!Number.isFinite(maxDets)) return sorted;
  const cap = Math.max(0, maxDets);
  const counts = new Map<string, number>();
  const limited: PredBox[] = [];
  for (const pred of sorted) {
    const key = `${imageKey(pred)}\0${pred.cls}`;
    const count = counts.get(key) ?? 0;
    if (count < cap) {
      counts.set(key, count + 1);
      limited.push(pred);
    }
  }
  return limited;
}

export function greedyMatch(
  gts: GTBox[],
  preds: PredBox[],
  iouThreshold: number,
  maxDets: number = Infinity,
): MatchResult {
  const limited = sortAndLimitPreds(preds, maxDets);
  const gtsByImage = new Map<string, GTBox[]>();
  for (const gt of gts) {
    const key = imageKey(gt);
    const list = gtsByImage.get(key);
    if (list) list.push(gt);
    else gtsByImage.set(key, [gt]);
  }

  const gtKey = (gt: GTBox) => `${imageKey(gt)}::${gt.id}`;
  const claimed = new Set<string>();
  const matchedGTKeys = new Set<string>();
  const matchedGTIds = new Set<string>();
  const decisions: MatchDecision[] = [];
  let tp = 0;
  let fp = 0;

  for (let i = 0; i < limited.length; i++) {
    const pred = limited[i];
    const pImg = imageKey(pred);
    const imgGts = gtsByImage.get(pImg) ?? [];
    let bestUnmatchedIoU = -1;
    let bestUnmatchedGt: GTBox | null = null;
    let bestCrowdIoA = -1;
    let bestCrowdGt: GTBox | null = null;
    let bestClaimedIoU = -1;
    let bestSameClassIoU = 0;
    let bestOtherClassIoU = 0;

    for (const gt of imgGts) {
      const { iou, interArea, areaA } = computeIoU(pred.box, gt.box);
      if (gt.cls === pred.cls) {
        if (gt.isCrowd) {
          const ioa = areaA > 0 ? interArea / areaA : 0;
          if (ioa > bestSameClassIoU) bestSameClassIoU = ioa;
          if (ioa > bestCrowdIoA) {
            bestCrowdIoA = ioa;
            bestCrowdGt = gt;
          }
        } else {
          if (iou > bestSameClassIoU) bestSameClassIoU = iou;
          if (claimed.has(gtKey(gt))) {
            if (iou > bestClaimedIoU) bestClaimedIoU = iou;
          } else if (iou > bestUnmatchedIoU) {
            bestUnmatchedIoU = iou;
            bestUnmatchedGt = gt;
          }
        }
      } else if (iou > bestOtherClassIoU) {
        bestOtherClassIoU = iou;
      }
    }

    const bestIoU = Math.max(bestSameClassIoU, bestOtherClassIoU);
    if (bestUnmatchedGt !== null && bestUnmatchedIoU >= iouThreshold) {
      claimed.add(gtKey(bestUnmatchedGt));
      matchedGTKeys.add(gtKey(bestUnmatchedGt));
      matchedGTIds.add(bestUnmatchedGt.id);
      tp++;
      decisions.push({
        rank: i + 1,
        pred,
        isTP: true,
        matchedGTId: bestUnmatchedGt.id,
        bestIoU,
        bestSameClassIoU,
        fpReason: null,
      });
    } else if (bestCrowdGt !== null && bestCrowdIoA >= iouThreshold) {
      // Crowd GTs stay unlockable so multiple detections can match via IoA.
      matchedGTKeys.add(gtKey(bestCrowdGt));
      matchedGTIds.add(bestCrowdGt.id);
      tp++;
      decisions.push({
        rank: i + 1,
        pred,
        isTP: true,
        matchedGTId: bestCrowdGt.id,
        bestIoU,
        bestSameClassIoU,
        fpReason: null,
      });
    } else {
      fp++;
      let fpReason: FPReason;
      if (bestClaimedIoU >= iouThreshold) {
        fpReason = "duplicate";
      } else if (bestOtherClassIoU >= iouThreshold) {
        fpReason = "wrong_class";
      } else if (bestSameClassIoU > 0) {
        fpReason = "low_iou";
      } else {
        fpReason = "background";
      }
      decisions.push({
        rank: i + 1,
        pred,
        isTP: false,
        matchedGTId: null,
        bestIoU,
        bestSameClassIoU,
        fpReason,
      });
    }
  }

  const missedGTs = gts.filter((gt) => !matchedGTKeys.has(gtKey(gt)));
  const fn = missedGTs.length;
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = gts.length > 0 ? matchedGTKeys.size / gts.length : 0;
  return { decisions, matchedGTIds, missedGTs, tp, fp, fn, precision, recall };
}

export function computePRCurve(decisions: MatchDecision[], totalGT: number): PRPoint[] {
  let cumTP = 0;
  let cumFP = 0;
  return decisions.map((d) => {
    if (d.isTP) cumTP++;
    else cumFP++;
    return {
      rank: d.rank,
      predId: d.pred.id,
      score: d.pred.score,
      isTP: d.isTP,
      cumTP,
      cumFP,
      precision: cumTP / (cumTP + cumFP),
      recall: totalGT > 0 ? cumTP / totalGT : 0,
    };
  });
}

/** Convenience helper to build PR points directly from a boolean match sequence. */
export function prPointsFromMatches(matches: boolean[], totalGT: number, scores?: number[]): PRPoint[] {
  let cumTP = 0;
  let cumFP = 0;
  return matches.map((isTP, i) => {
    if (isTP) cumTP++;
    else cumFP++;
    return {
      rank: i + 1,
      predId: `p${i + 1}`,
      score: scores ? scores[i] : Number((0.96 - i * 0.08).toFixed(2)),
      isTP,
      cumTP,
      cumFP,
      precision: cumTP / (cumTP + cumFP),
      recall: totalGT > 0 ? cumTP / totalGT : 0,
    };
  });
}

export function computeMonotonicEnvelope(points: PRPoint[]): PRPoint[] {
  if (points.length === 0) return [];
  const env = points.map((p) => ({ ...p }));
  let runningMax = 0;
  for (let i = env.length - 1; i >= 0; i--) {
    runningMax = Math.max(runningMax, env[i].precision);
    env[i].precision = runningMax;
  }
  return env;
}

export function computeAP(points: PRPoint[], method: APMethod = "101pt"): APResult {
  const envelope = computeMonotonicEnvelope(points);
  if (envelope.length === 0) {
    return { ap: 0, rawPoints: points, envelope: [], samples: [], segments: [] };
  }

  // Exact VOC 2010+ segments where recall strictly increases
  const segments: { r0: number; r1: number; p: number }[] = [];
  let prevR = 0;
  for (const pt of envelope) {
    if (pt.recall > prevR) {
      segments.push({ r0: prevR, r1: pt.recall, p: pt.precision });
      prevR = pt.recall;
    }
  }

  if (method === "all") {
    const ap = segments.reduce((sum, seg) => sum + (seg.r1 - seg.r0) * seg.p, 0);
    return { ap, rawPoints: points, envelope, samples: [], segments };
  }

  const steps = method === "11pt" ? 10 : 100;
  const samples: { r: number; p: number }[] = [];
  let sum = 0;
  for (let k = 0; k <= steps; k++) {
    const r = k / steps;
    let p = 0;
    for (let i = 0; i < envelope.length; i++) {
      if (envelope[i].recall >= r - 1e-12) {
        p = envelope[i].precision;
        break;
      }
    }
    samples.push({ r, p });
    sum += p;
  }
  return { ap: sum / (steps + 1), rawPoints: points, envelope, samples, segments };
}

export function computeMultiClassMAP(
  gts: GTBox[],
  preds: PredBox[],
  iouThreshold: number,
  method: APMethod = "101pt",
  maxDets: number = Infinity,
): { map: number; perClass: ClassAP[] } {
  const classes = Array.from(new Set(gts.filter((g) => !g.isCrowd).map((g) => g.cls)));
  if (classes.length === 0) return { map: 0, perClass: [] };

  const perClass: ClassAP[] = classes.map((cls) => {
    const cGts = gts.filter((g) => g.cls === cls);
    const cPreds = preds.filter((p) => p.cls === cls);
    const crowdIds = new Set(cGts.filter((g) => g.isCrowd).map((g) => g.id));
    const nonCrowdCount = cGts.length - crowdIds.size;
    const match = greedyMatch(cGts, cPreds, iouThreshold, maxDets);
    const prDecisions =
      crowdIds.size > 0
        ? match.decisions.filter((d) => d.matchedGTId === null || !crowdIds.has(d.matchedGTId))
        : match.decisions;
    const pr = computePRCurve(prDecisions, nonCrowdCount);
    const { ap } = computeAP(pr, method);
    return { cls, gtCount: nonCrowdCount, predCount: cPreds.length, ap };
  });

  const map = perClass.reduce((sum, c) => sum + c.ap, 0) / perClass.length;
  return { map, perClass };
}

export type ScaleBucket = "small" | "medium" | "large";

export function scaleBucketOf(item: { box: Box; areaPx?: number }): ScaleBucket {
  const area = item.areaPx ?? boxArea(item.box);
  if (area < 32 * 32) return "small";
  if (area < 96 * 96) return "medium";
  return "large";
}

/** COCO inclusive overlapping area buckets: [0, 32²], [32², 96²], [96², ∞). */
export function inScaleBucket(item: { box: Box; areaPx?: number }, bucket: ScaleBucket): boolean {
  const area = item.areaPx ?? boxArea(item.box);
  if (bucket === "small") return area <= 1024;
  if (bucket === "medium") return area >= 1024 && area <= 9216;
  return area >= 9216;
}

/**
 * Computes class-averaged AP at one IoU threshold restricted to a COCO area bucket.
 * Crowd GTs and GTs outside the bucket act as ignored targets: predictions matched to them
 * are skipped from PR, non-crowd ignored GTs lock after one match, and crowd GTs stay
 * unlockable and score overlap via IoA (inter / areaPred).
 */
function computeScaleClassAP(
  gts: GTBox[],
  preds: PredBox[],
  iouThreshold: number,
  bucket: ScaleBucket,
  maxDets: number,
): number | null {
  const bucketGts = gts.filter((g) => !g.isCrowd && inScaleBucket(g, bucket));
  const classes = Array.from(new Set(bucketGts.map((g) => g.cls)));
  if (classes.length === 0) return null;

  let total = 0;
  for (const cls of classes) {
    const clsGts = gts.filter((g) => g.cls === cls);
    const clsBucketCount = clsGts.filter((g) => !g.isCrowd && inScaleBucket(g, bucket)).length;
    const gtsByImage = new Map<string, GTBox[]>();
    for (const gt of clsGts) {
      const key = imageKey(gt);
      const list = gtsByImage.get(key);
      if (list) list.push(gt);
      else gtsByImage.set(key, [gt]);
    }
    const limited = sortAndLimitPreds(
      preds.filter((p) => p.cls === cls),
      maxDets,
    );

    const claimed = new Set<string>();
    const keptMatches: boolean[] = [];
    const keptScores: number[] = [];

    for (const pred of limited) {
      const imgGts = gtsByImage.get(imageKey(pred)) ?? [];
      let bestBucketId: string | null = null;
      let bestBucketIoU = -1;
      let bestIgnoreGt: GTBox | null = null;
      let bestIgnoreOverlap = -1;

      for (const gt of imgGts) {
        if (!gt.isCrowd && claimed.has(gt.id)) continue;
        const { iou, interArea, areaA } = computeIoU(pred.box, gt.box);
        const isTarget = !gt.isCrowd && inScaleBucket(gt, bucket);
        if (isTarget) {
          if (iou >= iouThreshold && iou > bestBucketIoU) {
            bestBucketIoU = iou;
            bestBucketId = gt.id;
          }
        } else {
          const overlap = gt.isCrowd ? (areaA > 0 ? interArea / areaA : 0) : iou;
          if (overlap >= iouThreshold && overlap > bestIgnoreOverlap) {
            bestIgnoreOverlap = overlap;
            bestIgnoreGt = gt;
          }
        }
      }

      if (bestBucketId !== null) {
        claimed.add(bestBucketId);
        keptMatches.push(true);
        keptScores.push(pred.score);
      } else if (bestIgnoreGt !== null) {
        if (!bestIgnoreGt.isCrowd) {
          claimed.add(bestIgnoreGt.id);
        }
        // Matched to an ignored GT (out-of-range scale or crowd): skip from this bucket's PR curve.
      } else if (inScaleBucket(pred, bucket)) {
        keptMatches.push(false);
        keptScores.push(pred.score);
      }
    }

    const pr = prPointsFromMatches(keptMatches, clsBucketCount, keptScores);
    total += computeAP(pr, "101pt").ap;
  }

  return total / classes.length;
}

export function computeCocoMAP(
  gts: GTBox[],
  preds: PredBox[],
  maxDets: number = Infinity,
): CocoReport {
  const thresholds = [...COCO_THRESHOLDS];
  const apByThreshold = thresholds.map((threshold) => {
    const res = computeMultiClassMAP(gts, preds, threshold, "101pt", maxDets);
    return { threshold, map: res.map, perClass: res.perClass };
  });

  const mAP = apByThreshold.reduce((s, t) => s + t.map, 0) / apByThreshold.length;
  const ap50 = apByThreshold[0]?.map ?? 0;
  const ap75 = apByThreshold[5]?.map ?? 0;

  const perClassMean: Record<ObjectClass, number> = { car: 0, cyclist: 0, sign: 0 };
  for (const cls of ["car", "cyclist", "sign"] as ObjectClass[]) {
    const vals = apByThreshold
      .map((t) => t.perClass.find((c) => c.cls === cls)?.ap)
      .filter((v): v is number => v !== undefined);
    perClassMean[cls] = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  }

  const bucketMean = (bucket: ScaleBucket): number | null => {
    const vals = thresholds
      .map((t) => computeScaleClassAP(gts, preds, t, bucket, maxDets))
      .filter((v): v is number => v !== null);
    if (vals.length === 0) return null;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  };

  return {
    thresholds,
    apByThreshold,
    mAP,
    ap50,
    ap75,
    perClassMean,
    byScale: {
      small: bucketMean("small"),
      medium: bucketMean("medium"),
      large: bucketMean("large"),
    },
  };
}

/**
 * COCO Average Recall across the 10 IoU thresholds [0.50..0.95], capping predictions per
 * (imageId ?? "img0", cls) at maxDets and averaging across classes with non-crowd GT.
 */
export function computeAR(gts: GTBox[], preds: PredBox[], maxDets: number = 100): number {
  const classes = Array.from(new Set(gts.filter((g) => !g.isCrowd).map((g) => g.cls)));
  if (classes.length === 0) return 0;

  let classSum = 0;
  for (const cls of classes) {
    const cGts = gts.filter((g) => g.cls === cls);
    const cPreds = preds.filter((p) => p.cls === cls);
    const nonCrowdIds = new Set(cGts.filter((g) => !g.isCrowd).map((g) => g.id));
    let thresholdSum = 0;
    for (const threshold of COCO_THRESHOLDS) {
      const match = greedyMatch(cGts, cPreds, threshold, maxDets);
      let hits = 0;
      for (const id of match.matchedGTIds) {
        if (nonCrowdIds.has(id)) hits++;
      }
      thresholdSum += hits / nonCrowdIds.size;
    }
    classSum += thresholdSum / COCO_THRESHOLDS.length;
  }
  return classSum / classes.length;
}

export function computeOperatingPoint(
  gts: GTBox[],
  preds: PredBox[],
  iouThreshold: number,
  confThreshold: number,
  maxDets: number = Infinity,
): OperatingPointMetrics {
  const crowdKeys = new Set(gts.filter((g) => g.isCrowd).map((g) => `${imageKey(g)}::${g.id}`));
  const isCrowdDecision = (d: MatchDecision) =>
    d.isTP && d.matchedGTId !== null && crowdKeys.has(`${imageKey(d.pred)}::${d.matchedGTId}`);
  const nonCrowdGTCount = gts.filter((g) => !g.isCrowd).length;

  const filtered = preds.filter((p) => p.score >= confThreshold);
  const op = greedyMatch(gts, filtered, iouThreshold, maxDets);
  const opDecisions = op.decisions.filter((d) => !isCrowdDecision(d));
  const tp = opDecisions.filter((d) => d.isTP).length;
  const fp = opDecisions.filter((d) => !d.isTP).length;
  const fn = Math.max(0, nonCrowdGTCount - tp);
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = nonCrowdGTCount > 0 ? tp / nonCrowdGTCount : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;

  const full = greedyMatch(gts, preds, iouThreshold, maxDets);
  const evalDecisions = full.decisions.filter((d) => !isCrowdDecision(d));
  const n = evalDecisions.length;
  let meanAbsScoreError = 0;
  let brier = 0;
  let ece = 0;

  if (n > 0) {
    const binCount = 5;
    const binCounts = new Float64Array(binCount);
    const binScoreSums = new Float64Array(binCount);
    const binHitSums = new Float64Array(binCount);

    let absSum = 0;
    let sqSum = 0;
    for (const d of evalDecisions) {
      const y = d.isTP ? 1 : 0;
      const err = d.pred.score - y;
      absSum += Math.abs(err);
      sqSum += err * err;
      const clamped = Math.max(0, Math.min(1, d.pred.score));
      const b = Math.min(binCount - 1, Math.floor(clamped * binCount));
      binCounts[b]++;
      binScoreSums[b] += d.pred.score;
      binHitSums[b] += y;
    }

    meanAbsScoreError = absSum / n;
    brier = sqSum / n;
    for (let b = 0; b < binCount; b++) {
      if (binCounts[b] > 0) {
        ece += (binCounts[b] / n) * Math.abs(binScoreSums[b] / binCounts[b] - binHitSums[b] / binCounts[b]);
      }
    }
  }

  return {
    tp,
    fp,
    fn,
    precision,
    recall,
    f1,
    meanAbsScoreError,
    brier,
    ece,
  };
}
