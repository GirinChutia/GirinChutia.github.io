import test from "node:test";
import assert from "node:assert/strict";
import {
  computeIoU,
  greedyMatch,
  computePRCurve,
  computeMonotonicEnvelope,
  computeAP,
  computeMultiClassMAP,
  computeCocoMAP,
  computeAR,
  computeOperatingPoint,
  inScaleBucket,
  scaleBucketOf,
  prPointsFromMatches,
  type GTBox,
  type PredBox,
} from "../src/lib/map-math.ts";

const approx = (actual: number, expected: number, eps = 1e-9) => {
  assert.ok(Math.abs(actual - expected) <= eps, `Expected ${expected}, got ${actual}`);
};

test("computeIoU handles identity, disjoint, partial shift, containment, and small-object shift", () => {
  const a = { x: 100, y: 100, w: 100, h: 100 };
  approx(computeIoU(a, a).iou, 1.0);
  approx(computeIoU(a, { x: 250, y: 100, w: 100, h: 100 }).iou, 0.0);

  // 50% horizontal shift: inter = 50*100 = 5000, union = 10000+10000-5000 = 15000 -> 1/3
  approx(computeIoU(a, { x: 150, y: 100, w: 100, h: 100 }).iou, 1 / 3);

  // Giant box containing a 40x40 target inside a 160x160 prediction -> 1600/25600 = 1/16
  const smallTarget = { x: 60, y: 60, w: 40, h: 40 };
  const giantPred = { x: 0, y: 0, w: 160, h: 160 };
  approx(computeIoU(smallTarget, giantPred).iou, 1 / 16);

  // Identical 4px shift hurts a 16x16 sign much more than a 160x160 car
  const signIoU = computeIoU({ x: 0, y: 0, w: 16, h: 16 }, { x: 4, y: 0, w: 16, h: 16 }).iou;
  const carIoU = computeIoU({ x: 0, y: 0, w: 160, h: 160 }, { x: 4, y: 0, w: 160, h: 160 }).iou;
  approx(signIoU, (12 * 16) / (256 + 256 - 192)); // 192 / 320 = 0.6
  approx(carIoU, (156 * 160) / (25600 + 25600 - 24960)); // ~0.9512
  assert.ok(signIoU < 0.65 && carIoU > 0.95);
});

test("greedyMatch enforces duplicate penalty, threshold rescue, wrong_class, background, and maxDets", () => {
  const gts: GTBox[] = [
    { id: "g1", cls: "car", box: { x: 10, y: 10, w: 100, h: 60 } },
    { id: "g2", cls: "cyclist", box: { x: 200, y: 10, w: 40, h: 80 } },
  ];
  const preds: PredBox[] = [
    // Higher confidence sloppy car box (25px shift: 75*60 / (6000+6000-4500) = 4500/7500 = 0.6)
    { id: "p1", cls: "car", score: 0.88, box: { x: 35, y: 10, w: 100, h: 60 } },
    // Lower confidence tight car box (IoU 1.0)
    { id: "p2", cls: "car", score: 0.72, box: { x: 10, y: 10, w: 100, h: 60 } },
    // Wrong class on cyclist
    { id: "p3", cls: "car", score: 0.65, box: { x: 200, y: 10, w: 40, h: 80 } },
    // Pure background
    { id: "p4", cls: "car", score: 0.4, box: { x: 400, y: 200, w: 50, h: 40 } },
  ];

  // At IoU 0.50: p1 claims g1, p2 becomes duplicate FP despite IoU 1.0
  const m50 = greedyMatch(gts, preds, 0.5);
  assert.equal(m50.decisions[0].isTP, true);
  assert.equal(m50.decisions[1].isTP, false);
  assert.equal(m50.decisions[1].fpReason, "duplicate");
  assert.equal(m50.decisions[2].fpReason, "wrong_class");
  assert.equal(m50.decisions[3].fpReason, "background");
  assert.equal(m50.tp, 1);
  assert.equal(m50.fp, 3);
  assert.equal(m50.fn, 1);

  // At IoU 0.75: p1 fails with low_iou, rescuing p2 to claim g1 as TP
  const m75 = greedyMatch(gts, preds, 0.75);
  assert.equal(m75.decisions[0].isTP, false);
  assert.equal(m75.decisions[0].fpReason, "low_iou");
  assert.equal(m75.decisions[1].isTP, true);
  assert.equal(m75.decisions[1].matchedGTId, "g1");

  // maxDets truncates evaluation to top 1 prediction
  const mCap = greedyMatch(gts, preds, 0.5, 1);
  assert.equal(mCap.decisions.length, 1);
  assert.equal(mCap.tp, 1);
  assert.equal(mCap.fp, 0);
  assert.equal(mCap.fn, 1);
});

test("AP matches hand-computed VOC all-point, VOC 11-point, and COCO 101-point formulas", () => {
  const matches = [true, false, true, true, false, false, true, false];
  const points = prPointsFromMatches(matches, 5);
  const env = computeMonotonicEnvelope(points);

  // Raw precisions: [1, 1/2, 2/3, 3/4, 3/5, 3/6, 4/7, 4/8]
  // Envelope:       [1, 3/4, 3/4, 3/4, 3/5, 4/7, 4/7, 4/8]
  approx(env[0].precision, 1);
  approx(env[1].precision, 0.75);
  approx(env[4].precision, 0.6);
  approx(env[5].precision, 4 / 7);
  approx(env[7].precision, 0.5);

  const apAll = computeAP(points, "all");
  approx(apAll.ap, 0.2 * 1 + 0.2 * 0.75 + 0.2 * 0.75 + 0.2 * (4 / 7));

  const ap11 = computeAP(points, "11pt");
  // Recall thresholds 0.0, 0.1, 0.2 -> 1; 0.3, 0.4, 0.5, 0.6 -> 0.75; 0.7, 0.8 -> 4/7; 0.9, 1.0 -> 0
  approx(ap11.ap, (3 * 1 + 4 * 0.75 + 2 * (4 / 7)) / 11);

  const ap101 = computeAP(points, "101pt");
  // k=0..20 (21 pts) -> 1; k=21..60 (40 pts) -> 0.75; k=61..80 (20 pts) -> 4/7; k=81..100 (20 pts) -> 0
  approx(ap101.ap, (21 * 1 + 40 * 0.75 + 20 * (4 / 7)) / 101);
});

test("PR curve and AP are strictly invariant to monotonic confidence rescaling", () => {
  const gts: GTBox[] = [
    { id: "g1", cls: "car", box: { x: 0, y: 0, w: 50, h: 50 } },
    { id: "g2", cls: "car", box: { x: 100, y: 0, w: 50, h: 50 } },
    { id: "g3", cls: "car", box: { x: 200, y: 0, w: 50, h: 50 } },
  ];
  const base: PredBox[] = [
    { id: "p1", cls: "car", score: 0.94, box: { x: 0, y: 0, w: 50, h: 50 } },
    { id: "p2", cls: "car", score: 0.81, box: { x: 300, y: 0, w: 50, h: 50 } },
    { id: "p3", cls: "car", score: 0.64, box: { x: 100, y: 0, w: 50, h: 50 } },
    { id: "p4", cls: "car", score: 0.42, box: { x: 200, y: 0, w: 50, h: 50 } },
  ];
  const halved = base.map((p) => ({ ...p, score: p.score * 0.5 }));
  const squared = base.map((p) => ({ ...p, score: p.score * p.score }));

  for (const method of ["all", "11pt", "101pt"] as const) {
    const a = computeAP(computePRCurve(greedyMatch(gts, base, 0.5).decisions, gts.length), method).ap;
    const b = computeAP(computePRCurve(greedyMatch(gts, halved, 0.5).decisions, gts.length), method).ap;
    const c = computeAP(computePRCurve(greedyMatch(gts, squared, 0.5).decisions, gts.length), method).ap;
    assert.equal(a, b);
    assert.equal(a, c);
  }
});

test("computeMultiClassMAP macro-averages equally across imbalanced classes and computeCocoMAP averages 10 thresholds", () => {
  const gts: GTBox[] = [];
  const preds: PredBox[] = [];
  for (let i = 0; i < 50; i++) {
    gts.push({ id: `c${i}`, cls: "car", box: { x: i * 100, y: 0, w: 60, h: 40 }, areaPx: 12000 });
    preds.push({ id: `pc${i}`, cls: "car", score: 0.9, box: { x: i * 100, y: 0, w: 60, h: 40 }, areaPx: 12000 });
  }
  // 2 rare signs, both completely missed
  gts.push({ id: "s1", cls: "sign", box: { x: 0, y: 200, w: 20, h: 20 }, areaPx: 400 });
  gts.push({ id: "s2", cls: "sign", box: { x: 60, y: 200, w: 20, h: 20 }, areaPx: 400 });

  const macro = computeMultiClassMAP(gts, preds, 0.5, "101pt");
  approx(macro.map, 0.5);

  const coco = computeCocoMAP(gts, preds);
  approx(coco.ap50, 0.5);
  approx(coco.ap75, 0.5);
  approx(coco.mAP, 0.5);
  approx(coco.byScale.large!, 1.0);
  approx(coco.byScale.small!, 0.0);
  assert.equal(coco.byScale.medium, null);
});

test("greedyMatch breaks score ties by original input order, not id localeCompare", () => {
  const gts: GTBox[] = [{ id: "g1", cls: "car", box: { x: 0, y: 0, w: 50, h: 50 } }];
  // "z-first" appears before "a-second" with the exact same score
  const preds: PredBox[] = [
    { id: "z-first", cls: "car", score: 0.8, box: { x: 0, y: 0, w: 50, h: 50 } },
    { id: "a-second", cls: "car", score: 0.8, box: { x: 0, y: 0, w: 50, h: 50 } },
  ];
  const res = greedyMatch(gts, preds, 0.5);
  assert.equal(res.decisions[0].pred.id, "z-first");
  assert.equal(res.decisions[0].isTP, true);
  assert.equal(res.decisions[1].pred.id, "a-second");
  assert.equal(res.decisions[1].isTP, false);
  assert.equal(res.decisions[1].fpReason, "duplicate");
});

test("greedyMatch scopes matching and maxDets per (imageId, cls)", () => {
  const gts: GTBox[] = [
    { id: "g1", imageId: "img1", cls: "car", box: { x: 0, y: 0, w: 50, h: 50 } },
    { id: "g2", imageId: "img2", cls: "car", box: { x: 0, y: 0, w: 50, h: 50 } },
    { id: "g3", imageId: "img1", cls: "sign", box: { x: 0, y: 0, w: 20, h: 20 } },
  ];
  const preds: PredBox[] = [
    // img1 car: 2 predictions; cap=1 keeps only highest
    { id: "p1", imageId: "img1", cls: "car", score: 0.95, box: { x: 0, y: 0, w: 50, h: 50 } },
    { id: "p2", imageId: "img1", cls: "car", score: 0.9, box: { x: 0, y: 0, w: 50, h: 50 } },
    // img2 car: lower score than p2, must still be kept because maxDets is per (imageId, cls)
    { id: "p3", imageId: "img2", cls: "car", score: 0.7, box: { x: 0, y: 0, w: 50, h: 50 } },
    // img1 sign: separate class in img1, must also be kept
    { id: "p4", imageId: "img1", cls: "sign", score: 0.6, box: { x: 0, y: 0, w: 20, h: 20 } },
  ];

  const m = greedyMatch(gts, preds, 0.5, 1);
  assert.deepEqual(
    m.decisions.map((d) => d.pred.id),
    ["p1", "p3", "p4"],
  );
  assert.equal(m.tp, 3);
  assert.equal(m.fp, 0);
  assert.equal(m.fn, 0);

  // Predictions in img1 must not match GTs in img2
  const cross = greedyMatch(
    [{ id: "g2", imageId: "img2", cls: "car", box: { x: 0, y: 0, w: 50, h: 50 } }],
    [{ id: "p1", imageId: "img1", cls: "car", score: 0.95, box: { x: 0, y: 0, w: 50, h: 50 } }],
    0.5,
  );
  assert.equal(cross.tp, 0);
  assert.equal(cross.fp, 1);
  assert.equal(cross.fn, 1);
  assert.equal(cross.decisions[0].fpReason, "background");
});

test("isCrowd GTs allow multiple matches without locking and score overlap via IoA", () => {
  // Large crowd GT (100x100) containing two small 20x20 predictions:
  // IoU is 400/10000 = 0.04, while IoA (inter / areaPred) is 400/400 = 1.0
  const gts: GTBox[] = [
    { id: "crowd", cls: "car", box: { x: 0, y: 0, w: 100, h: 100 }, isCrowd: true },
  ];
  const preds: PredBox[] = [
    { id: "p1", cls: "car", score: 0.9, box: { x: 10, y: 10, w: 20, h: 20 } },
    { id: "p2", cls: "car", score: 0.8, box: { x: 60, y: 60, w: 20, h: 20 } },
    // Half inside crowd GT: IoA = 200/400 = 0.5 -> passes >= 0.5 threshold; fails at 0.51
    { id: "p3", cls: "car", score: 0.7, box: { x: 90, y: 10, w: 20, h: 20 } },
  ];

  const m50 = greedyMatch(gts, preds, 0.5);
  assert.equal(m50.tp, 3);
  assert.equal(m50.fp, 0);
  assert.equal(m50.fn, 0);
  approx(m50.recall, 1.0);
  approx(m50.decisions[0].bestSameClassIoU, 1.0);
  approx(m50.decisions[2].bestSameClassIoU, 0.5);
  assert.ok(m50.decisions.every((d) => d.isTP && d.matchedGTId === "crowd"));

  const m51 = greedyMatch(gts, preds, 0.51);
  assert.equal(m51.tp, 2);
  assert.equal(m51.fp, 1);
  assert.equal(m51.decisions[2].fpReason, "low_iou");

  // Unmatched non-crowd GT takes priority over crowd GT when both clear threshold
  const mixed = greedyMatch(
    [
      { id: "crowd", cls: "car", box: { x: 0, y: 0, w: 100, h: 100 }, isCrowd: true },
      { id: "reg", cls: "car", box: { x: 10, y: 10, w: 20, h: 20 } },
    ],
    [{ id: "p1", cls: "car", score: 0.9, box: { x: 10, y: 10, w: 20, h: 20 } }],
    0.5,
  );
  assert.equal(mixed.decisions[0].matchedGTId, "reg");

  // computeMultiClassMAP ignores crowd-matched predictions in AP
  const mapMixed = computeMultiClassMAP(
    [
      { id: "crowd", cls: "car", box: { x: 0, y: 0, w: 100, h: 100 }, isCrowd: true },
      { id: "reg", cls: "car", box: { x: 200, y: 0, w: 40, h: 40 } },
    ],
    [
      { id: "pc1", cls: "car", score: 0.95, box: { x: 10, y: 10, w: 20, h: 20 } },
      { id: "pc2", cls: "car", score: 0.9, box: { x: 50, y: 50, w: 20, h: 20 } },
      { id: "pr", cls: "car", score: 0.8, box: { x: 200, y: 0, w: 40, h: 40 } },
    ],
    0.5,
  );
  assert.equal(mapMixed.perClass[0].gtCount, 1);
  approx(mapMixed.map, 1.0);
});

test("inScaleBucket uses inclusive overlapping COCO boundaries at 1024 and 9216", () => {
  const b = (areaPx: number) => ({ box: { x: 0, y: 0, w: 1, h: 1 }, areaPx });
  assert.equal(inScaleBucket(b(1023), "small"), true);
  assert.equal(inScaleBucket(b(1023), "medium"), false);

  assert.equal(inScaleBucket(b(1024), "small"), true);
  assert.equal(inScaleBucket(b(1024), "medium"), true);
  assert.equal(inScaleBucket(b(1024), "large"), false);

  assert.equal(inScaleBucket(b(9216), "small"), false);
  assert.equal(inScaleBucket(b(9216), "medium"), true);
  assert.equal(inScaleBucket(b(9216), "large"), true);

  assert.equal(inScaleBucket(b(9217), "medium"), false);
  assert.equal(inScaleBucket(b(9217), "large"), true);

  // Backward compatibility for scaleBucketOf
  assert.equal(scaleBucketOf(b(400)), "small");
  assert.equal(scaleBucketOf(b(2500)), "medium");
  assert.equal(scaleBucketOf(b(12000)), "large");
});

test("computeCocoMAP scale buckets apply ignore logic for out-of-range, duplicate, and crowd GTs", () => {
  const gts: GTBox[] = [
    // Target small GT (exact boundary 1024 belongs to both small and medium)
    { id: "gs", cls: "car", box: { x: 0, y: 0, w: 32, h: 32 }, areaPx: 1024 },
    // Out-of-range large GT (ignored in small/medium)
    { id: "gl", cls: "car", box: { x: 200, y: 0, w: 100, h: 100 }, areaPx: 10000 },
    // Crowd GT (ignored in all buckets, non-locking via IoA)
    { id: "gc", cls: "car", box: { x: 400, y: 0, w: 100, h: 100 }, areaPx: 10000, isCrowd: true },
  ];
  const preds: PredBox[] = [
    // Matches small/medium target GT
    { id: "ps", cls: "car", score: 0.95, box: { x: 0, y: 0, w: 32, h: 32 }, areaPx: 1024 },
    // Two preds inside crowd GT: both ignored in every bucket
    { id: "pc1", cls: "car", score: 0.9, box: { x: 410, y: 10, w: 20, h: 20 }, areaPx: 400 },
    { id: "pc2", cls: "car", score: 0.85, box: { x: 450, y: 50, w: 20, h: 20 }, areaPx: 400 },
    // Matches large GT: ignored in small/medium, TP in large
    { id: "pl1", cls: "car", score: 0.8, box: { x: 200, y: 0, w: 100, h: 100 }, areaPx: 10000 },
    // Duplicate on already-claimed large GT with large area: ignored in small/medium, FP in large
    { id: "pl2", cls: "car", score: 0.7, box: { x: 200, y: 0, w: 100, h: 100 }, areaPx: 10000 },
  ];

  const report = computeCocoMAP(gts, preds);
  // In small and medium, ps is TP, pc1/pc2 match crowd (ignored), pl1 claims gl (ignored),
  // pl2 is unmatched with areaPx=10000 (outside small/medium, ignored) -> AP_S = AP_M = 1.0
  approx(report.byScale.small!, 1.0);
  approx(report.byScale.medium!, 1.0);
  // In large, ps claims gs (out-of-range, ignored), pc1/pc2 match crowd (ignored),
  // pl1 is TP (rank 1), pl2 is FP (rank 2) -> AP_L = 1.0
  approx(report.byScale.large!, 1.0);

  // Now put an out-of-range duplicate carrying a small areaPx: once gl is locked by pl1,
  // pl2 falls through unmatched with small areaPx -> becomes FP in small!
  const dupSmall = computeCocoMAP(gts, [
    ...preds.slice(0, 4),
    { id: "pl2-small", cls: "car", score: 0.7, box: { x: 200, y: 0, w: 100, h: 100 }, areaPx: 400 },
  ]);
  // Rank 1 (ps, TP) -> p=1.0, r=1.0; rank 2 (pl2-small, FP) -> AP stays 1.0 because recall already hit 1.0.
  approx(dupSmall.byScale.small!, 1.0);

  // Reverse score order so the small-area duplicate precedes ps: rank 1 FP, rank 2 TP -> AP_S = 0.5
  const dupBefore = computeCocoMAP(gts, [
    { id: "pl1", cls: "car", score: 0.99, box: { x: 200, y: 0, w: 100, h: 100 }, areaPx: 10000 },
    { id: "pl2-small", cls: "car", score: 0.9, box: { x: 200, y: 0, w: 100, h: 100 }, areaPx: 400 },
    { id: "ps", cls: "car", score: 0.5, box: { x: 0, y: 0, w: 32, h: 32 }, areaPx: 1024 },
  ]);
  // Envelope at r=0..1 is 0.5 across all 101 recall thresholds
  approx(dupBefore.byScale.small!, 0.5);
});

test("computeAR averages recall across 10 IoUs, classes with GT, and per-(imageId, cls) maxDets", () => {
  const gts: GTBox[] = [
    // img1: 2 cars; img2: 2 cars
    { id: "c1", imageId: "img1", cls: "car", box: { x: 0, y: 0, w: 100, h: 100 } },
    { id: "c2", imageId: "img1", cls: "car", box: { x: 200, y: 0, w: 100, h: 100 } },
    { id: "c3", imageId: "img2", cls: "car", box: { x: 0, y: 0, w: 100, h: 100 } },
    { id: "c4", imageId: "img2", cls: "car", box: { x: 200, y: 0, w: 100, h: 100 } },
    // 1 crowd car (excluded from denominator)
    { id: "cc", imageId: "img2", cls: "car", box: { x: 400, y: 0, w: 100, h: 100 }, isCrowd: true },
    // 1 sign: shifted 20px on 100x100 -> IoU = 80*100 / (10000+10000-8000) = 2/3 ≈ 0.6667
    // Clears [0.50, 0.55, 0.60, 0.65] -> 4/10 thresholds = 0.4
    { id: "s1", imageId: "img1", cls: "sign", box: { x: 0, y: 200, w: 100, h: 100 } },
  ];
  const preds: PredBox[] = [
    { id: "pc1", imageId: "img1", cls: "car", score: 0.9, box: { x: 0, y: 0, w: 100, h: 100 } },
    { id: "pc2", imageId: "img1", cls: "car", score: 0.8, box: { x: 200, y: 0, w: 100, h: 100 } },
    { id: "pc3", imageId: "img2", cls: "car", score: 0.7, box: { x: 0, y: 0, w: 100, h: 100 } },
    { id: "pc4", imageId: "img2", cls: "car", score: 0.6, box: { x: 200, y: 0, w: 100, h: 100 } },
    { id: "ps1", imageId: "img1", cls: "sign", score: 0.5, box: { x: 20, y: 200, w: 100, h: 100 } },
  ];

  // maxDets=100: car AR = 1.0, sign AR = 0.4 -> macro AR = 0.7
  approx(computeAR(gts, preds, 100), 0.7);
  // maxDets=1: car keeps 1 per image -> 2/4 = 0.5 across all 10 IoUs; sign still 0.4 -> macro AR = 0.45
  approx(computeAR(gts, preds, 1), 0.45);
  // maxDets=0: no detections kept -> 0
  approx(computeAR(gts, preds, 0), 0);
});

test("computeOperatingPoint computes f1, meanAbsScoreError, brier, and 5-bin ECE", () => {
  const gts: GTBox[] = [
    { id: "g1", cls: "car", box: { x: 0, y: 0, w: 50, h: 50 } },
    { id: "g2", cls: "car", box: { x: 100, y: 0, w: 50, h: 50 } },
    { id: "g3", cls: "car", box: { x: 200, y: 0, w: 50, h: 50 } },
  ];
  const preds: PredBox[] = [
    // Bin 4 [0.8, 1.0]: 0.9 TP (y=1), 0.85 FP (y=0) -> meanScore=0.875, meanHit=0.5, |diff|=0.375
    { id: "p1", cls: "car", score: 0.9, box: { x: 0, y: 0, w: 50, h: 50 } },
    { id: "p2", cls: "car", score: 0.85, box: { x: 400, y: 0, w: 50, h: 50 } },
    // Bin 3 [0.6, 0.8): 0.7 TP (y=1) -> meanScore=0.7, meanHit=1.0, |diff|=0.3
    { id: "p3", cls: "car", score: 0.7, box: { x: 100, y: 0, w: 50, h: 50 } },
    // Bin 1 [0.2, 0.4): 0.3 FP (y=0) -> meanScore=0.3, meanHit=0.0, |diff|=0.3
    { id: "p4", cls: "car", score: 0.3, box: { x: 500, y: 0, w: 50, h: 50 } },
  ];

  const op = computeOperatingPoint(gts, preds, 0.5, 0.5);
  // At conf >= 0.5: p1 (TP), p2 (FP), p3 (TP) -> tp=2, fp=1, fn=1
  assert.equal(op.tp, 2);
  assert.equal(op.fp, 1);
  assert.equal(op.fn, 1);
  approx(op.precision, 2 / 3);
  approx(op.recall, 2 / 3);
  approx(op.f1, 2 / 3);

  // Across all 4 preds:
  approx(op.meanAbsScoreError, (0.1 + 0.85 + 0.3 + 0.3) / 4);
  approx(op.brier, (0.1 ** 2 + 0.85 ** 2 + 0.3 ** 2 + 0.3 ** 2) / 4);
  approx(op.ece, (2 / 4) * 0.375 + (1 / 4) * 0.3 + (1 / 4) * 0.3);
});

test("edge cases: all-FP, zero-GT, and zero-pred return finite zeroed/expected metrics", () => {
  const sampleGt: GTBox[] = [{ id: "g1", cls: "car", box: { x: 0, y: 0, w: 50, h: 50 } }];
  const samplePred: PredBox[] = [
    { id: "p1", cls: "car", score: 0.8, box: { x: 300, y: 300, w: 50, h: 50 } },
    { id: "p2", cls: "car", score: 0.4, box: { x: 500, y: 500, w: 50, h: 50 } },
  ];

  // All-FP with GT present
  const allFP = greedyMatch(sampleGt, samplePred, 0.5);
  assert.equal(allFP.tp, 0);
  assert.equal(allFP.fp, 2);
  assert.equal(allFP.fn, 1);
  assert.equal(allFP.precision, 0);
  assert.equal(allFP.recall, 0);
  approx(computeAP(computePRCurve(allFP.decisions, sampleGt.length), "101pt").ap, 0);
  approx(computeAR(sampleGt, samplePred), 0);

  // Zero-GT with predictions present
  const zeroGT = greedyMatch([], samplePred, 0.5);
  assert.equal(zeroGT.tp, 0);
  assert.equal(zeroGT.fp, 2);
  assert.equal(zeroGT.fn, 0);
  assert.equal(zeroGT.precision, 0);
  assert.equal(zeroGT.recall, 0);
  assert.deepEqual(computeMultiClassMAP([], samplePred, 0.5), { map: 0, perClass: [] });
  assert.equal(computeAR([], samplePred), 0);
  const opZeroGT = computeOperatingPoint([], samplePred, 0.5, 0.5);
  assert.equal(opZeroGT.f1, 0);
  approx(opZeroGT.meanAbsScoreError, 0.6);
  approx(opZeroGT.brier, (0.8 ** 2 + 0.4 ** 2) / 2);
  approx(opZeroGT.ece, 0.6);

  // Zero-pred with GT present
  const zeroPred = greedyMatch(sampleGt, [], 0.5);
  assert.equal(zeroPred.tp, 0);
  assert.equal(zeroPred.fp, 0);
  assert.equal(zeroPred.fn, 1);
  assert.equal(zeroPred.precision, 0);
  assert.equal(zeroPred.recall, 0);
  assert.equal(computeAP(computePRCurve(zeroPred.decisions, sampleGt.length), "all").ap, 0);
  assert.equal(computeAR(sampleGt, []), 0);
  const opZeroPred = computeOperatingPoint(sampleGt, [], 0.5, 0.5);
  assert.equal(opZeroPred.meanAbsScoreError, 0);
  assert.equal(opZeroPred.brier, 0);
  assert.equal(opZeroPred.ece, 0);

  // Both empty
  const emptyCoco = computeCocoMAP([], []);
  assert.equal(emptyCoco.mAP, 0);
  assert.deepEqual(emptyCoco.byScale, { small: null, medium: null, large: null });
});

test("reused GT ids across images do not collide and operating-point metrics ignore crowd GTs", () => {
  const gts: GTBox[] = [
    { id: "1", imageId: "img1", cls: "car", box: { x: 0, y: 0, w: 50, h: 50 } },
    { id: "1", imageId: "img2", cls: "car", box: { x: 0, y: 0, w: 50, h: 50 } },
    { id: "crowd", imageId: "img1", cls: "car", box: { x: 200, y: 0, w: 100, h: 100 }, isCrowd: true },
  ];
  const preds: PredBox[] = [
    { id: "p1", imageId: "img1", cls: "car", score: 0.9, box: { x: 0, y: 0, w: 50, h: 50 } },
    { id: "p2", imageId: "img2", cls: "car", score: 0.8, box: { x: 0, y: 0, w: 50, h: 50 } },
    { id: "pc", imageId: "img1", cls: "car", score: 0.85, box: { x: 210, y: 10, w: 20, h: 20 } },
  ];

  const m = greedyMatch(gts, preds, 0.5);
  assert.equal(m.tp, 3);
  assert.equal(m.fp, 0);
  assert.equal(m.fn, 0);

  const op = computeOperatingPoint(gts, preds, 0.5, 0.5);
  assert.equal(op.tp, 2);
  assert.equal(op.fp, 0);
  assert.equal(op.fn, 0);
  approx(op.precision, 1.0);
  approx(op.recall, 1.0);

  // Floating-point 0.7 vs 70*0.01 tolerance case cited in the post: 7 TP, 10 FP, 3 TP (10 GT)
  const seq = [...Array(7).fill(true), ...Array(10).fill(false), ...Array(3).fill(true)];
  approx(computeAP(prPointsFromMatches(seq, 10), "101pt").ap, 0.8514851485, 1e-6);
});
