export const site = {
  name: "Girin Chutia",
  role: "AI Engineer",
  email: "girin.iitm@gmail.com",
  github: "https://github.com/GirinChutia",
  description:
    "Girin Chutia is an AI engineer working on computer vision: finding and outlining things in images, generating images, and fitting models onto small devices.",
};

export const facts = [
  { label: "BMW SORDI.ai hackathon rank", value: "6 of 2,100+" },
  { label: "Competition podiums", value: "2" },
  { label: "Capsule Vision 2024, mean AUC", value: "0.98" },
  { label: "IEEE paper", value: "2023" },
];

export const projects = [
  {
    title: "Stable Diffusion Fine-Tuning",
    href: "https://github.com/GirinChutia/StableDiffusion-FineTune-Dreambooth",
    summary:
      "Code for teaching an image generation model a new subject or style from a few photos, using Dreambooth and LoRA. It covers preparing the data through to generating images.",
    tags: ["Diffusion", "LoRA", "PyTorch"],
  },
  {
    title: "Object Detection Inference Interface",
    href: "https://github.com/GirinChutia/Object-Detection-Inference-Interface",
    summary:
      "One Python package for running YOLOX and YOLOv3, v4, v6 and v7 with the same code, so you don't need a separate repository for each.",
    tags: ["YOLO", "Python package"],
  },
  {
    title: "SAM-ONNX",
    href: "https://github.com/GirinChutia/SAM_ONNX/",
    summary:
      "A small Python package that runs the Segment Anything model with ONNX Runtime and few dependencies.",
    tags: ["Segmentation", "ONNX"],
  },
  {
    title: "LIVECell Semantic Segmentation",
    href: "https://github.com/GirinChutia/LiveCell-Segmentation",
    summary:
      "Outlines individual cells in microscope images from the LIVECell dataset, using the CANet model.",
    tags: ["CANet", "Microscopy"],
  },
  {
    title: "Faster R-CNN on a custom COCO dataset",
    href: "https://github.com/GirinChutia/FasterRCNN-Torchvision-FineTuning",
    summary:
      "Example code for fine-tuning torchvision's Faster R-CNN on any dataset in COCO format.",
    tags: ["Detection", "COCO"],
  },
  {
    title: "Indian Currency Recognition",
    href: "https://github.com/GirinChutia/IndCurr",
    summary:
      "A Streamlit app that looks at a photo of an Indian banknote and says which denomination it is. Built to help people check notes.",
    tags: ["CNN", "Streamlit"],
  },
];

export const awards = [
  {
    result: "6th of 2,100+",
    title: "BMW SORDI.ai Industrial AI Hackathon",
    meta: "Global · Microsoft, NVIDIA, BMW Group, QUT Design Academy",
    summary:
      "A four-month hackathon with more than 2,100 participants worldwide, on computer vision problems from manufacturing.",
    links: [{ label: "Challenge", href: "https://sordi.ai/hackathon" }],
  },
  {
    result: "2nd nationally",
    title: "Summer Challenge on Writer Verification",
    meta: "NCVPRIPG 2023 · Team InkSq",
    summary:
      "The task: decide whether two handwritten texts or signatures were written by the same person, to help catch fraud. Handwriting varies a lot between samples, even from one writer.",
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
      "Sort frames from capsule endoscopy videos into types of abnormality. Some types are far rarer than others, which makes it hard. Trained on 37,607 frames and validated on 16,132. Mean AUC 0.98, balanced accuracy 0.83.",
    links: [
      {
        label: "Solution write-up",
        href: "https://github.com/GirinChutia/Misahub-Capsule-Vision-2024-Solution-eAI",
      },
    ],
  },
];
