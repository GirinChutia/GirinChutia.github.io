export const site = {
  name: "Girin Chutia",
  role: "AI Engineer",
  email: "girin.iitm@gmail.com",
  github: "https://github.com/GirinChutia",
  description:
    "Girin Chutia is an AI engineer working on computer vision and deep learning: object detection, segmentation, generative models and the tooling around them.",
};

export const facts = [
  { label: "Global rank, BMW SORDI.ai", value: "6 of 2,100+" },
  { label: "Hackathon podiums", value: "2" },
  { label: "Mean AUC, Capsule Vision 2024", value: "0.98" },
  { label: "IEEE publication", value: "2023" },
];

export const projects = [
  {
    title: "Stable Diffusion Fine-Tuning",
    href: "https://github.com/GirinChutia/StableDiffusion-FineTune-Dreambooth",
    summary:
      "Dreambooth and LoRA fine-tuning for personalized text-to-image generation, from data preparation to custom inference.",
    tags: ["Diffusion", "LoRA", "PyTorch"],
  },
  {
    title: "Object Detection Inference Interface",
    href: "https://github.com/GirinChutia/Object-Detection-Inference-Interface",
    summary:
      "One Python package to run YOLOX and YOLOv3, v4, v6 and v7 behind a single API, instead of five separate codebases.",
    tags: ["YOLO", "Python package", "Tooling"],
  },
  {
    title: "SAM-ONNX",
    href: "https://github.com/GirinChutia/SAM_ONNX/",
    summary:
      "A lightweight pip package for Segment Anything inference with minimal dependencies, built on ONNX Runtime.",
    tags: ["Segmentation", "ONNX"],
  },
  {
    title: "LIVECell Semantic Segmentation",
    href: "https://github.com/GirinChutia/LiveCell-Segmentation",
    summary:
      "CANet (Chained Context Aggregation Network) segmenting cells in LIVECell microscopy images.",
    tags: ["CANet", "Bio-imaging"],
  },
  {
    title: "Faster R-CNN on Custom COCO",
    href: "https://github.com/GirinChutia/FasterRCNN-Torchvision-FineTuning",
    summary:
      "A starting point for fine-tuning torchvision's Faster R-CNN on any COCO-format dataset.",
    tags: ["Detection", "COCO"],
  },
  {
    title: "Indian Currency Recognition",
    href: "https://github.com/GirinChutia/IndCurr",
    summary:
      "A CNN and Streamlit app that recognizes Indian currency denominations, built for assistive use and verification.",
    tags: ["CNN", "Streamlit"],
  },
];

export const awards = [
  {
    result: "6th of 2,100+",
    title: "BMW SORDI.ai Industrial AI Hackathon",
    meta: "Global · Microsoft, NVIDIA, BMW Group, QUT Design Academy",
    summary:
      "A four-month industrial AI build against more than 2,100 participants worldwide, solving real manufacturing vision problems.",
    links: [{ label: "Challenge", href: "https://sordi.ai/hackathon" }],
  },
  {
    result: "2nd nationally",
    title: "Summer Challenge on Writer Verification",
    meta: "NCVPRIPG 2023 · Team InkSq",
    summary:
      "Verifying whether offline handwritten texts and signatures come from the same writer, to flag potential fraud, while handling the natural variability of real handwriting.",
    links: [
      { label: "Challenge", href: "https://vl2g.github.io/challenges/wv2023/" },
      {
        label: "Solution code",
        href: "https://github.com/GirinChutia/NCVPRIPG2023_SummerChallengeOnWriterVerification_TeamInkSq",
      },
    ],
  },
  {
    result: "8th internationally",
    title: "Multi-class abnormality classification in capsule endoscopy",
    meta: "ICVIP · Capsule Vision Challenge 2024",
    summary:
      "A deep learning classification pipeline over video capsule endoscopy frames, built for reliable performance under strong class imbalance. 37,607 training and 16,132 validation frames; mean AUC 0.98, balanced accuracy 0.83.",
    links: [{
        label: "Solution write-up",
        href: "https://github.com/GirinChutia/Misahub-Capsule-Vision-2024-Solution-eAI",
      }],
  },
];
