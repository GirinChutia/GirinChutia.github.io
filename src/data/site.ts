export const site = {
  name: "Girin Chutia",
  role: "Machine Learning Engineer",
  email: "girin.iitm@gmail.com",
  github: "https://github.com/GirinChutia",
  linkedin: "https://linkedin.com/in/girin-c-62023a105",
  cv: "/Girin_Chutia_CV.pdf",
  description:
    "Girin Chutia is a machine learning engineer at Ford, building LLM and computer vision systems. Before Ford he spent almost five years building vision models for industrial inspection at HCL.",
};

export const work = [
  {
    org: "Ford Motor Company",
    role: "Machine Learning Engineer",
    place: "Chennai",
    dates: "June 2025 – now",
    items: [
      {
        title: "Ford Present",
        body: "A company-wide tool that turns documents, text and spreadsheets into slide decks in Ford's style. More than 2,000 people use it each month, from executives to engineering teams, and they make more than 5,000 decks a month with it. For charts and tables the language model sees only the column names, never the numbers. Separate code draws each chart from the source data and checks every plotted value, so the slides can't contain made-up numbers. It falls back across four model providers if one fails, and an automated test suite blocks prompt or model changes that make the output worse.",
        stack: ["Gemini", "GPT", "Vertex AI", "Cloud Run"],
      },
      {
        title: "Accessories image generation",
        body: "Ford's first AI-generated images to pass legal review and US marketing approval. They are now on ford.com product pages. The image model draws only the product scene, with no text. Separate code adds all text, colours and icons in Ford's brand style, so no image has garbled lettering. A vision model checks where the product sits in each picture and asks for corrections until it passes.",
        stack: ["GPT-Image", "LangGraph", "Kubernetes"],
        link: { label: "See it on ford.com", href: "https://www.ford.com/product/vehicle-battery-p4000062384" },
      },
      {
        title: "Insights Studio",
        body: "A research tool for Ford's product planning team. Agents turn survey, market and social media data into briefs and reports, and every number and quote in a report links back to its source. Survey statistics come from tested analysis code, not from the language model. Reports export to editable PowerPoint and PDF.",
        stack: ["Multi-agent", "MCP", "FastAPI"],
      },
    ],
  },
  {
    org: "HCL Technologies",
    role: "Senior Technical Lead",
    place: "Chennai",
    dates: "Oct 2020 – June 2025",
    items: [
      {
        title: "Aircraft engine inspection, for Baker Hughes",
        body: "Models that find and outline defects in images of aircraft engines, using YOLOX and Segment Anything (SAM). Fine-tuning SAM on our own data raised its Dice score by 10%. Fixing label quality and changing the model and loss function raised precision and recall by 33.6%. INT8 quantization and pruning got it running at more than 30 frames a second on small hardware. I also built a tool that blanks out sensitive details in images, which cut the time to get training data from the client by 80%, and automated training on AWS SageMaker, which made model development 50% faster.",
        stack: ["YOLOX", "SAM", "GANs", "SageMaker", "MLflow"],
      },
      {
        title: "Rail wheel bearing inspection, for Baker Hughes",
        body: "A system that finds and measures defects in bearing images, which cut manual inspection time by 90%, with a Streamlit dashboard for results and batch runs.",
        stack: ["Segmentation", "OpenCV", "Streamlit"],
      },
      {
        title: "Brand compliance checks, for Manchester United F.C.",
        body: "A tool that checks images against brand rules using object detection, and a face-matching system that identifies players in content.",
        stack: ["Object detection", "FaceNet"],
      },
    ],
  },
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
    meta: "Global · 2022 · Microsoft, NVIDIA, BMW Group, QUT Design Academy",
    summary:
      "A four-month hackathon with more than 2,100 participants worldwide, on computer vision problems from manufacturing: object detection, tracking and active learning.",
    links: [{ label: "Challenge", href: "https://sordi.ai/hackathon" }],
  },
  {
    result: "2nd nationally",
    title: "Summer Challenge on Writer Verification",
    meta: "NCVPRIPG 2023 · Team InkSq",
    summary:
      "The task: decide whether two handwritten texts or signatures were written by the same person, to help catch fraud. Handwriting varies a lot between samples, even from one writer. We used Siamese networks and metric learning.",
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
    meta: "CVIP 2024 · Capsule Vision Challenge",
    summary:
      "Sort frames from capsule endoscopy videos into types of abnormality. Some types are far rarer than others, which makes it hard. Trained on 37,607 frames and validated on 16,132. Mean AUC 0.98, balanced accuracy 0.83.",
    links: [
      {
        label: "Solution write-up",
        href: "https://github.com/GirinChutia/Misahub-Capsule-Vision-2024-Solution-eAI",
      },
      { label: "Preprint", href: "https://www.researchgate.net/publication/385172304" },
    ],
  },
];

// Newest first. Author names are shown in order; site.name is highlighted.
// An empty authors list means the full list isn't known: only "Girin Chutia and others" is shown.
export const papers = [
  {
    venue: "Springer LNEE",
    year: "2025",
    title: "NCVPRIPG 2023 Summer Challenge on Writer Verification",
    href: "https://link.springer.com/chapter/10.1007/978-981-97-5212-6_15",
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
    href: "https://www.researchgate.net/publication/385172304",
    authors: ["Girin Chutia"],
    published: "ResearchGate, for the Capsule Vision 2024 Challenge",
    summary:
      "My entry for the Capsule Vision 2024 Challenge: sorting frames from capsule endoscopy videos into ten types of abnormality. Weighting the loss and the sampling keeps the model from ignoring the rare types. Mean AUC 0.98 and balanced accuracy 0.83 on the validation set.",
    linkLabel: "Read on ResearchGate",
  },
  {
    venue: "Patent",
    year: "2024",
    title: "Method for Instance Segmentation of Densely Packed Objects",
    href: "https://patents.justia.com/inventor/girin-chutia",
    authors: [],
    published: "Patent, 25 September 2024",
    summary: "A method for outlining each object separately when many objects are packed closely together.",
    linkLabel: "See on Justia Patents",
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

export const education = [
  { school: "IIT Madras", degree: "M.Tech, Clinical Engineering", dates: "2018 – 2020", note: "CGPA 9.15 / 10" },
  { school: "Assam Engineering College", degree: "B.E., Electrical Engineering", dates: "2013 – 2017", note: "First class" },
];
