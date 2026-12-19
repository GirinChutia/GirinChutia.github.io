export const site = {
  name: "Girin Chutia",
  role: "AI Engineer",
  email: "girin.iitm@gmail.com",
  github: "https://github.com/GirinChutia",
  description:
    "Girin Chutia is an AI engineer working on computer vision: finding and outlining things in images, generating images, and fitting models onto small devices.",
};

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
      { label: "Paper", href: "https://doi.org/10.1007/978-981-97-5212-6_15" },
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
      { label: "Preprint", href: "https://doi.org/10.22541/au.172971575.56633106/v1" },
    ],
  },
];

// Newest first. Author names are shown in order; site.name is highlighted.
export const papers = [
  {
    venue: "Springer LNEE",
    year: "2025",
    title: "NCVPRIPG 2023 Summer Challenge on Writer Verification",
    href: "https://doi.org/10.1007/978-981-97-5212-6_15",
    authors: [
      "Gyan Prabhat", "Abu Shahid", "Prajwal Gatti", "Manan Shah",
      "Girin Chutia", "Arvind Kumar Sharma", "Anand Mishra",
    ],
    published: "Computer Vision, Pattern Recognition, Image Processing, and Graphics (NCVPRIPG 2023), pp. 129–139",
    summary:
      "The paper on the writer verification challenge, where my team, InkSq, placed 2nd. I'm one of seven authors.",
    linkLabel: "Read on Springer",
  },
  {
    venue: "Preprint",
    year: "2024",
    title:
      "Multi-Class Abnormality Detection for Video Capsule Endoscopy Using EfficientViT, Weighted Loss, and Weighted Sampling Techniques",
    href: "https://doi.org/10.22541/au.172971575.56633106/v1",
    authors: ["Girin Chutia"],
    published: "Authorea, for the Capsule Vision 2024 Challenge",
    summary:
      "My entry for the Capsule Vision 2024 Challenge: sorting frames from capsule endoscopy videos into ten types of abnormality. Weighting the loss and the sampling keeps the model from ignoring the rare types. Mean AUC 0.98 and balanced accuracy 0.83 on the validation set.",
    linkLabel: "Read the preprint",
  },
  {
    venue: "IEEE iSES",
    year: "2022",
    title:
      "LW-μDCNN: A Lightweight CNN Model for Human Activity Classification using Radar micro-Doppler Signatures",
    href: "https://ieeexplore.ieee.org/document/10027123",
    authors: ["Girin Chutia", "Soumen Biswas", "Dhevendra Alagan Palanivel", "Sainarayanan Gopalakrishnan"],
    published: "2022 IEEE International Symposium on Smart Electronic Systems (iSES)",
    summary:
      "A 7-layer convolutional neural network with 438,998 parameters that identifies human activity from radar signals. Quantization-aware training cut the model from 5.2 MB to 0.43 MB, about 12 times smaller, while it reached 97% accuracy and better F1 scores than earlier models. I also tried transfer learning with InceptionV3 and MobileNetV1.",
    linkLabel: "Read on IEEE Xplore",
  },
];
