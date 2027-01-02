export const site = {
  name: "Girin Chutia",
  role: "Senior ML Engineer",
  companyLine: "Senior ML Engineer — Ford Motor Company, Chennai",
  email: "girin.iitm@gmail.com",
  github: "https://github.com/GirinChutia",
  linkedin: "https://linkedin.com/in/girin-c-62023a105",
  cv: "/Girin_Chutia_CV.pdf",
  description:
    "Girin Chutia is a Senior ML Engineer at Ford Motor Company building production agentic systems, evaluations, generative media pipelines, and industrial computer vision.",
};

export interface Highlight {
  text: string;
  accent?: boolean;
}

export interface WorkItem {
  title: string;
  subtitle?: string;
  icon: "image" | "file" | "slides" | "gauge" | "layers" | "shield";
  highlights: Highlight[];
  summary: string;
  stack: string;
  link?: { prefix?: string; label: string; href: string };
}

export interface WorkGroup {
  org: string;
  logo: "ford" | "hcl";
  role: string;
  place: string;
  dates: string;
  items: WorkItem[];
}

export const work: WorkGroup[] = [
  {
    org: "Ford Motor Company",
    logo: "ford",
    role: "Senior ML Engineer",
    place: "Chennai",
    dates: "Jun 2025 – Present",
    items: [
      {
        title: "Ford Parts & Accessories : AI Asset Generation",
        icon: "image",
        highlights: [{ text: "Ford's first approved AI imagery in US NA", accent: true }],
        summary:
          "Text-free generation + SVG branding inside a checkpointed LangGraph loop scored against a geometric contract.",
        stack: "GPT-Image · LangGraph · Stencil conditioning · K8s / Helm",
      },
      {
        title: "Insights Studio",
        icon: "file",
        highlights: [{ text: "Agentic R&D tool for Ford's Product Concepting Team", accent: true }],
        summary:
          "Multi-agent research tool (Concept Brief, Kano Analysis etc) with statistics moved into tested code outside the LLM.",
        stack: "Codex app-server · MCP · FastAPI",
      },
      {
        title: "Ford Present : Enterprise Presentation Automation Platform",
        icon: "slides",
        highlights: [
          { text: "2K+ MAU", accent: true },
          { text: "5K+ decks/mo", accent: true },
        ],
        summary:
          "Schema-only LLM prompting with a deterministic chart engine, 4-tier failover, atomic rollback, and LLM-as-judge evals.",
        stack: "Gemini · GPT · Vertex AI · Cloud Run",
      },
    ],
  },
  {
    org: "HCL Technologies",
    logo: "hcl",
    role: "Senior Technical Lead",
    place: "Chennai",
    dates: "Oct 2020 – Jun 2025",
    items: [
      {
        title: "Aircraft Engine Inspection System",
        subtitle: "Baker Hughes, Consultant / FDE",
        icon: "gauge",
        highlights: [
          { text: ">30 FPS edge", accent: true },
          { text: "+33.6% P/R" },
          { text: "+10% Dice" },
          { text: "-80% data collection time" },
          { text: "+50% dev speed" },
        ],
        summary:
          "AI & computer vision system for real-time defect detection & segmentation with inpainting anonymization, GAN synthetics, INT8 pruning, and active learning.",
        stack: "YOLOX · SAM · INT8 · SageMaker Pipelines · MLflow",
        link: {
          prefix: "Press",
          label: "GE Aerospace & Waygate Technologies JTD announcement",
          href: "https://www.geaerospace.com/news/press-releases/services/ge-aerospace-waygate-technologies-sign-joint-technology-development",
        },
      },
      {
        title: "Rail Bearing Inspection",
        subtitle: "Baker Hughes, Consultant / FDE",
        icon: "layers",
        highlights: [{ text: "-90% manual time", accent: true }],
        summary:
          "Defect detection and measurement with a Streamlit dashboard for statistical summaries and batch processing.",
        stack: "Segmentation · Color masking · Contour analysis · Streamlit",
      },
      {
        title: "iDORAN & Pre-Sales PoCs",
        subtitle: "HCL Technologies, Document Intelligence",
        icon: "file",
        highlights: [{ text: "Document intelligence", accent: true }, { text: "Customer acquisition PoCs" }],
        summary:
          "Developed document-intelligence solutions on HCL's iDORAN platform and built multiple customer-facing PoCs that helped win new accounts.",
        stack: "Document AI · OCR · Computer Vision · Python",
        link: {
          prefix: "Product",
          label: "HCLTech iDORAN",
          href: "https://www.hcltech.com/idoran",
        },
      },
      {
        title: "Brand Checks",
        subtitle: "Client : Manchester United F.C.",
        icon: "shield",
        highlights: [{ text: "Automated review" }, { text: "Face verification" }],
        summary:
          "Automated brand-compliance checks paired with FaceNet embeddings and kNN player face verification.",
        stack: "Object detection · FaceNet · kNN",
      },
    ],
  },
];

export const awards = [
  {
    title: "BMW SORDI.ai Hackathon",
    result: "6th / 2,100+",
    meta: "Global industrial CV challenge · 2022 · Microsoft, NVIDIA, BMW Group.",
  },
  {
    title: "NCVPRIPG Writer Verification",
    result: "2nd India",
    meta: "National challenge · 2023 · Team InkSq.",
  },
  {
    title: "Capsule Vision Challenge",
    result: "8th Global",
    meta: "CVIP 2024 · Mean AUC 0.98, balanced acc 0.83.",
  },
];

export const education = [
  {
    school: "IIT Madras",
    dates: "2018 – 2020",
    detail: "M.Tech, Clinical Engineering · CGPA 9.15 / 10",
  },
  {
    school: "Assam Engineering College",
    dates: "2013 – 2017",
    detail: "B.E., Electrical Engineering · First Class",
  },
];

export interface Paper {
  venue: string;
  year: string;
  title: string;
  href: string;
  highlights: Highlight[];
  summary: string;
}

export const papers: Paper[] = [
  {
    venue: "Springer LNEE",
    year: "2025",
    title: "NCVPRIPG 2023 Summer Challenge on Writer Verification",
    href: "https://link.springer.com/chapter/10.1007/978-981-97-5212-6_15",
    highlights: [{ text: "2nd nationally", accent: true }],
    summary: "Siamese networks and metric learning for writer verification (Team InkSq).",
  },
  {
    venue: "Patent",
    year: "2024",
    title: "Method for Instance Segmentation of Densely Packed Objects",
    href: "https://patents.justia.com/inventor/girin-chutia",
    highlights: [{ text: "Published patent", accent: true }],
    summary: "Instance-level separation of densely overlapping industrial objects (Sept 2024).",
  },
  {
    venue: "Preprint",
    year: "CVIP 2024",
    title: "Multi-Class Abnormality Detection for Video Capsule Endoscopy",
    href: "https://www.researchgate.net/publication/385172304",
    highlights: [
      { text: "Mean AUC 0.98", accent: true },
      { text: "Balanced acc 0.83" },
      { text: "8th global" },
    ],
    summary: "EfficientViT with weighted loss & sampling across 10 imbalanced classes (53.7K frames).",
  },
  {
    venue: "IEEE iSES",
    year: "2022",
    title: "LW-μDCNN: Lightweight CNN for Human Activity Classification",
    href: "https://ieeexplore.ieee.org/document/10027123",
    highlights: [
      { text: "12× smaller (QAT)", accent: true },
      { text: "97% accuracy" },
      { text: "439K params" },
    ],
    summary: "7-layer radar micro-Doppler CNN compressed from 5.2 MB to 0.43 MB via quantization-aware training.",
  },
];

export const featuredProjects = [
  {
    title: "ODII",
    tag: "Python · ONNX",
    href: "https://github.com/GirinChutia/Object-Detection-Inference-Interface",
    image: "/projects/odii.svg",
    alt: "ODII: Object Detection Inference Interface banner",
    summary:
      "Python library, CLI, and local UI for running, tiling, tracking, evaluating, and exporting object detectors across PyTorch and ONNX.",
  },
  {
    title: "tracky",
    tag: "Rust · Python",
    href: "https://github.com/GirinChutia/tracky",
    image: "/projects/tracky.png",
    alt: "tracky multi-object tracking logo and wordmark",
    summary:
      "Ultra-fast multi-object tracker in Rust with a Python API. Includes 10+ tracker presets, with support for rotated boxes, camera motion compensation, and ReID.",
  },
  {
    title: "Iris Companion",
    tag: "Python · SVG",
    href: "https://github.com/GirinChutia/iris-companion",
    image: "/projects/iris.svg",
    alt: "Iris Companion mascot waving hello beside the Iris name",
    summary:
      "Tiny animated SVG housemate for GitHub profile READMEs that cheers when you merge PRs, start a repo, or get a star.",
    demoHref: "https://github.com/GirinChutia",
    demoLabel: "See it live on my profile",
  },
  {
    title: "Stable Diffusion LoRA",
    tag: "PyTorch",
    href: "https://github.com/GirinChutia/StableDiffusion-FineTune-Dreambooth",
    image: "/projects/stable-diffusion.jpg",
    alt: "Fine-tuned Stable Diffusion output",
    summary: "Few-shot Dreambooth & LoRA fine-tuning workflow from dataset prep to generation.",
  },
  {
    title: "SAM-ONNX",
    tag: "ONNX",
    href: "https://github.com/GirinChutia/SAM_ONNX/",
    image: "/projects/sam-onnx.jpg",
    alt: "SAM-ONNX segmentation masks",
    summary: "Minimal-dependency Python package running Segment Anything via ONNX Runtime.",
  },
];

export const archiveProjects = [
  {
    title: "LIVECell Segmentation",
    href: "https://github.com/GirinChutia/LiveCell-Segmentation",
    summary: "Microscopy cell outlining trained on the LIVECell dataset",
  },
  {
    title: "Faster R-CNN Custom COCO",
    href: "https://github.com/GirinChutia/FasterRCNN-Torchvision-FineTuning",
    summary: "Reference fine-tuning code on COCO datasets",
  },
  {
    title: "Indian Currency Recognition",
    href: "https://github.com/GirinChutia/IndCurr",
    summary: "Banknote CNN classifier + Streamlit app",
  },
];

export const tools = [
  { id: "codex", name: "Codex" },
  { id: "opencode", name: "OpenCode" },
  { id: "claude", name: "Claude" },
  { id: "langchain", name: "LangChain / LangGraph" },
  { id: "python", name: "Python" },
  { id: "pytorch", name: "PyTorch" },
  { id: "tensorflow", name: "TensorFlow" },
  { id: "onnx", name: "ONNX" },
  { id: "opencv", name: "OpenCV" },
  { id: "fastapi", name: "FastAPI" },
  { id: "docker", name: "Docker" },
  { id: "kubernetes", name: "Kubernetes" },
  { id: "aws", name: "AWS" },
  { id: "mlflow", name: "MLflow" },
  { id: "git", name: "Git" },
] as const;
