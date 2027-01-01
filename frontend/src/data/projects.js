export const PROJECT_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'ai-ml', label: 'AI / ML' },
  { id: 'fullstack', label: 'Full Stack' },
  { id: 'web', label: 'Web Dev' },
  { id: 'ui-clone', label: 'UI Clone' },
  { id: 'tool', label: 'Tools' },
];

export const PROJECT_SORT_OPTIONS = [
  { id: 'featured', label: 'Featured First' },
  { id: 'newest', label: 'Newest First' },
  { id: 'oldest', label: 'Oldest First' },
];

export const projects = [
  {
    id: 1,
    slug: 'trustgraph',
    aliases: [],
    title: 'TrustGraph',
    subtitle: 'AI-Powered Digital Trust & Security Platform',
    category: 'fullstack',
    categoryLabel: 'AI / Security · Full Stack',
    description:
      'An AI-powered digital trust and security platform designed to analyze documents, images, websites, text authenticity, and transaction risks.',
    thumbnail: '/assets/images/trustgraph-preview.jpg',
    screenshots: [
      {
        src: '/assets/images/trustgraph-preview.jpg',
        alt: 'TrustGraph digital forensics and risk intelligence landing page preview',
      },
    ],
    iconName: 'shield',
    technologies: [
      'MERN',
      'Python',
      'Machine Learning',
      'Computer Vision',
      'AI / LLMs',
      'REST APIs',
      'MongoDB',
    ],
    features: [
      'Document analysis',
      'Image forensics',
      'Phishing & website inspection',
      'Abuse-ring detection',
      'Risk simulation',
      'Explainable risk assessment',
      'Forensic audit reporting',
      'Secure authentication',
    ],
    problemStatement:
      'Evaluating digital trust across documents, images, websites, text authenticity, and transactions typically requires disconnected checks, making it difficult to generate unified, explainable risk assessments and forensic audit records.',
    motivation:
      'Built to consolidate multi-modal trust verification and explainable security insights into a single full-stack web platform.',
    solutionSummary:
      'Combines document analysis, image forensics, phishing and website inspection, abuse-ring detection, and risk simulation into an explainable risk assessment and forensic audit workflow.',
    techChoices: [
      {
        name: 'MERN Stack (MongoDB, Express, React, Node.js)',
        reason: 'Powers the full-stack web interface, REST APIs, secure authentication, and forensic audit data storage.',
      },
      {
        name: 'Python, Machine Learning & Computer Vision',
        reason: 'Handles multi-modal signal inspection for documents, image forensics, and anomaly patterns.',
      },
      {
        name: 'AI / LLMs & REST APIs',
        reason: 'Supports text authenticity evaluation and structured explainable risk assessments.',
      },
    ],
    implementationDetails:
      'Structured around modular security analyzers—document analysis, image forensics, phishing/website inspection, abuse-ring detection, and risk simulation—connected through authenticated REST APIs and backed by MongoDB for audit reporting.',
    mlModels: [
      'Machine Learning, Computer Vision, and AI/LLM analysis modules for explainable risk assessments across documents, images, websites, and text.',
    ],
    architecture: {
      summary:
        'Full-stack architecture connecting the React client with authenticated REST APIs, Python AI/ML & Computer Vision analysis modules, and MongoDB forensic persistence.',
      stages: [
        {
          id: 'client',
          layer: 'Frontend Layer',
          title: 'React Web Client',
          items: ['Submission UI', 'Risk Simulation Controls', 'Explainable Audit Views'],
          tone: 'cyan',
        },
        {
          id: 'api',
          layer: 'API & Auth Layer',
          title: 'Node.js / Express REST APIs',
          items: ['Secure Authentication', 'Request Routing', 'Audit Report Orchestration'],
          tone: 'violet',
        },
        {
          id: 'ai',
          layer: 'AI & Security Modules',
          title: 'Python ML, CV & LLM Services',
          items: [
            'Document Analysis',
            'Image Forensics',
            'Phishing & Website Inspection',
            'Abuse-Ring Detection',
          ],
          tone: 'emerald',
        },
        {
          id: 'data',
          layer: 'Persistence Layer',
          title: 'MongoDB Database',
          items: ['User & Auth Records', 'Forensic Audit Logs', 'Risk Assessment History'],
          tone: 'amber',
        },
      ],
    },
    technicalChallenges: null,
    verifiedResults:
      'Delivered an integrated multi-module digital trust platform with secure authentication, forensic audit reporting, and live deployment on Render.',
    futureImprovements: null,
    githubUrl: 'https://github.com/mahikaaaa12/TrustGraph',
    liveUrl: 'https://trustgraph-client.onrender.com',
    featured: true,
    isFlagship: true,
    featuredTier: 'primary',
    homeOrder: 1,
    completionStatus: 'Live',
    statusVariant: 'live',
    projectDate: '2026',
    recencyRank: 1,
  },
  {
    id: 2,
    slug: 'erflow',
    aliases: ['er-patient-flow-prediction'],
    title: 'ERFlow',
    subtitle: 'AI-Based ER Patient Flow Prediction',
    category: 'ai-ml',
    categoryLabel: 'AI / Machine Learning · Healthcare',
    description:
      'An AI-based web application for predicting and analyzing Emergency Room patient flow to support patient management and resource planning.',
    thumbnail: '/assets/images/erflow-preview.jpg',
    screenshots: [
      {
        src: '/assets/images/erflow-preview.jpg',
        alt: 'ERFlow emergency intelligence platform landing page and dashboard preview',
      },
    ],
    iconName: 'hospital',
    technologies: ['React', 'FastAPI', 'Python', 'Machine Learning', 'Tailwind CSS'],
    features: [
      'ER patient-flow prediction',
      'Patient-flow analysis',
      'ML forecasting',
      'Data-driven resource planning',
      'Interactive chatbot',
      'System navigation assistance',
    ],
    problemStatement:
      'Emergency departments face fluctuating patient arrivals that complicate staffing, bed allocation, and operational resource planning without forward-looking demand visibility.',
    motivation:
      'Created to pair machine learning patient-flow forecasting with an accessible healthcare planning dashboard and guided chatbot assistance.',
    solutionSummary:
      'Applies ML forecasting and patient-flow analysis alongside an interactive chatbot to support emergency department resource planning and system navigation.',
    techChoices: [
      {
        name: 'React & Tailwind CSS',
        reason: 'Provides a responsive, structured clinical planning interface for exploring forecasts and interacting with the assistant.',
      },
      {
        name: 'FastAPI (Python)',
        reason: 'Serves prediction endpoints and chatbot query handling with clean Python ML interoperability.',
      },
      {
        name: 'Python & Machine Learning',
        reason: 'Powers patient-flow pattern analysis and forecasting workflows.',
      },
    ],
    implementationDetails:
      'Separates the React + Tailwind CSS frontend from a FastAPI backend that runs ML patient-flow forecasting models and handles interactive chatbot queries for project information and system navigation.',
    mlModels: [
      'Machine Learning forecasting models trained to predict Emergency Room patient-flow patterns for resource planning.',
    ],
    architecture: {
      summary:
        'Decoupled React frontend communicating over REST with a Python FastAPI backend housing ML patient-flow forecasting and interactive chatbot assistance.',
      stages: [
        {
          id: 'ui',
          layer: 'Presentation Layer',
          title: 'React + Tailwind CSS UI',
          items: ['Flow Prediction Views', 'Resource Planning Insights', 'Chatbot Widget'],
          tone: 'cyan',
        },
        {
          id: 'backend',
          layer: 'Service Layer',
          title: 'FastAPI (Python)',
          items: ['Forecasting Endpoints', 'Flow Analysis API', 'Chatbot Query Handler'],
          tone: 'violet',
        },
        {
          id: 'ml',
          layer: 'Intelligence Layer',
          title: 'ML & Assistant Engine',
          items: ['Patient-Flow Forecasting', 'Pattern Analysis', 'Navigation Assistance'],
          tone: 'emerald',
        },
      ],
    },
    technicalChallenges: null,
    verifiedResults:
      'Implemented end-to-end ER patient-flow forecasting and an interactive system-navigation chatbot, deployed live on Render.',
    futureImprovements: null,
    githubUrl: 'https://github.com/mahikaaaa12/ER-Patient-Flow-Prediction',
    liveUrl: 'https://erflow-frontend.onrender.com',
    featured: true,
    isFlagship: true,
    featuredTier: 'primary',
    homeOrder: 2,
    completionStatus: 'Live',
    statusVariant: 'live',
    projectDate: '2026',
    recencyRank: 2,
  },
  {
    id: 3,
    slug: 'agrovision-ai',
    aliases: [],
    title: 'AgroVision AI',
    subtitle: 'Smart Agriculture & Crop Disease Detection',
    category: 'ai-ml',
    categoryLabel: 'AI / AgriTech · Machine Learning',
    description:
      'Computer vision and smart agriculture platform for real-time crop disease detection from leaf images, crop health monitoring, and AI-driven treatment recommendations.',
    thumbnail: '/assets/images/Agro.webp',
    screenshots: [
      {
        src: '/assets/images/Agro.webp',
        alt: 'AgroVision AI crop disease detection interface',
      },
    ],
    iconName: 'leaf',
    technologies: [
      'Python',
      'TensorFlow',
      'CNN',
      'Computer Vision',
      'Scikit-learn',
      'NumPy',
      'Jupyter',
    ],
    features: [
      'Identifies 20+ crop diseases from leaf images',
      'Real-time crop health monitoring',
      'Data-driven resource & yield insights',
      'Instant agricultural treatment recommendations',
    ],
    problemStatement:
      'Delayed recognition of plant diseases across crops can reduce yields and increase unnecessary resource usage when farmers lack fast diagnostic tools.',
    motivation:
      'Designed to bring accessible computer vision diagnostics and actionable treatment guidance directly from leaf images.',
    solutionSummary:
      'Uses leaf-image CNN classification and data-driven crop health analytics to detect 20+ crop diseases and provide treatment recommendations.',
    techChoices: [
      {
        name: 'TensorFlow & CNN',
        reason: 'Convolutional Neural Network architecture suited for visual feature extraction and multi-class leaf disease classification.',
      },
      {
        name: 'NumPy & Scikit-learn',
        reason: 'Supports image array preprocessing, evaluation utilities, and structured ML workflows.',
      },
      {
        name: 'Jupyter Notebook & Python',
        reason: 'Used for model experimentation, training workflows, and diagnostic inference logic.',
      },
    ],
    implementationDetails:
      'Combines a leaf-image preprocessing pipeline using NumPy and computer vision utilities with a TensorFlow CNN classifier covering 20+ crop disease classes and pairing predictions with treatment recommendations.',
    mlModels: [
      'Convolutional Neural Network (CNN) built with TensorFlow, Scikit-learn, and NumPy for multi-class leaf disease classification (20+ crop diseases).',
    ],
    architecture: {
      summary:
        'Image-to-diagnosis pipeline turning uploaded leaf imagery into disease classifications and treatment recommendations.',
      stages: [
        {
          id: 'input',
          layer: 'Client Input',
          title: 'Web Interface (Vercel)',
          items: ['Leaf Image Upload', 'Crop Monitoring Dashboard'],
          tone: 'cyan',
        },
        {
          id: 'prep',
          layer: 'Preprocessing',
          title: 'NumPy & Computer Vision',
          items: ['Image Resizing & Normalization', 'Tensor Preparation'],
          tone: 'violet',
        },
        {
          id: 'model',
          layer: 'Inference',
          title: 'TensorFlow CNN Model',
          items: ['20+ Crop Disease Classes', 'Disease Identification'],
          tone: 'emerald',
        },
        {
          id: 'output',
          layer: 'Actionable Output',
          title: 'Diagnostic Insights',
          items: ['Disease Prediction', 'Treatment Recommendations'],
          tone: 'amber',
        },
      ],
    },
    technicalChallenges: null,
    verifiedResults:
      'Supports identification across 20+ crop diseases from leaf images with a live preview deployed on Vercel (project status: In Progress).',
    futureImprovements: null,
    githubUrl: 'https://github.com/mahikaaaa12/AgroVision-AI',
    liveUrl: 'https://agro-vision-ai-lac.vercel.app/',
    featured: true,
    isFlagship: false,
    featuredTier: 'secondary',
    homeOrder: 3,
    completionStatus: 'In Progress',
    statusVariant: 'wip',
    projectDate: null,
    recencyRank: 6,
  },
  {
    id: 4,
    slug: 'vogue-vista',
    aliases: [],
    title: 'Vogue Vista',
    subtitle: 'AI Fashion Styling & Color Palette Platform',
    category: 'ai-ml',
    categoryLabel: 'AI / Fashion Tech',
    description:
      "An AI-powered web application that analyzes a user's body shape and skin tone to recommend a personalized color palette and outfit combinations.",
    thumbnail: '/assets/images/VV.webp',
    screenshots: [
      {
        src: '/assets/images/VV.webp',
        alt: 'Vogue Vista personalized outfit recommendation platform',
      },
    ],
    iconName: 'shirt',
    technologies: ['Python', 'Machine Learning', 'OpenCV', 'Flask', 'HTML/CSS'],
    features: [
      'Personalized styling engine for 6 body types',
      '4 color seasons palette analysis',
      'Skin-tone & body-shape outfit recommendations',
    ],
    problemStatement:
      'Generic online fashion recommendations rarely account for individual body proportions and skin undertones together.',
    motivation:
      'Built to personalize outfit discovery using computer vision analysis of body shape and skin tone mapped to structured color theory.',
    solutionSummary:
      'Uses computer vision with OpenCV and ML classification models served via Flask to match 6 body types and 4 color seasons with tailored palettes and outfits.',
    techChoices: [
      {
        name: 'OpenCV & Machine Learning (Python)',
        reason: 'Processes visual inputs and classifies body-shape and skin-tone attributes.',
      },
      {
        name: 'Flask',
        reason: 'Lightweight Python web framework bridging the ML styling engine and HTML/CSS frontend.',
      },
      {
        name: 'HTML / CSS',
        reason: 'Renders accessible user input flows, palette results, and outfit recommendations.',
      },
    ],
    implementationDetails:
      'A Flask backend coordinates OpenCV image analysis and ML classification models to categorize users across 6 body types and 4 color seasons, returning personalized color palettes and outfit combinations.',
    mlModels: [
      'OpenCV computer vision pipeline paired with Machine Learning classification models for 6 body types and 4 color seasons.',
    ],
    architecture: {
      summary:
        'Flask-powered Python architecture connecting frontend styling inputs to OpenCV analysis and the ML styling recommendation engine.',
      stages: [
        {
          id: 'frontend',
          layer: 'Frontend',
          title: 'HTML / CSS Web UI',
          items: ['User Input & Image Form', 'Palette & Outfit Display'],
          tone: 'cyan',
        },
        {
          id: 'server',
          layer: 'Backend',
          title: 'Flask Server (Python)',
          items: ['Route Handling', 'Analysis Pipeline Trigger'],
          tone: 'violet',
        },
        {
          id: 'cv-ml',
          layer: 'Vision & Classification',
          title: 'OpenCV + ML Models',
          items: ['Skin-Tone Analysis', 'Body-Shape Classification'],
          tone: 'emerald',
        },
        {
          id: 'engine',
          layer: 'Styling Logic',
          title: 'Personalized Styling Engine',
          items: ['6 Body Types', '4 Color Seasons', 'Outfit Recommendations'],
          tone: 'amber',
        },
      ],
    },
    technicalChallenges: null,
    verifiedResults:
      'Delivers personalized styling recommendations across 6 body types and 4 color seasons, deployed live on Render.',
    futureImprovements: null,
    githubUrl: 'https://github.com/mahikaaaa12/Vogue-Vista',
    liveUrl: 'https://vogue-vista-frontend.onrender.com',
    featured: true,
    isFlagship: false,
    featuredTier: 'secondary',
    homeOrder: 4,
    completionStatus: 'Live',
    statusVariant: 'live',
    projectDate: null,
    recencyRank: 3,
  },
  {
    id: 5,
    slug: 'orbittrip',
    aliases: ['orbitrip'],
    title: 'OrbitTrip',
    subtitle: 'Travel Management & Trip Planning Platform',
    category: 'web',
    categoryLabel: 'Travel Tech',
    description:
      'An all-in-one travel management platform featuring itinerary creation, trip planning, budget tracking, destination discovery, and smooth UI animations.',
    thumbnail: '/assets/images/orbitrip.webp',
    screenshots: [
      {
        src: '/assets/images/orbitrip.webp',
        alt: 'OrbitTrip travel management platform interface',
      },
    ],
    iconName: 'compass',
    technologies: ['HTML', 'CSS', 'JavaScript', 'Python', 'Animations'],
    features: [
      'Itinerary creation & trip planning',
      'Budget tracking',
      'Destination discovery',
      'Immersive UI animations',
    ],
    problemStatement: null,
    motivation: null,
    solutionSummary:
      'Brings trip planning, budget tracking, and destination discovery into a single animated travel organization interface.',
    techChoices: [],
    implementationDetails: null,
    mlModels: [],
    architecture: null,
    technicalChallenges: null,
    verifiedResults: null,
    futureImprovements: null,
    githubUrl: 'https://github.com/mahikaaaa12/Orbitrip',
    liveUrl: 'https://orbitrip.onrender.com',
    featured: true,
    isFlagship: false,
    featuredTier: 'standard',
    homeOrder: 5,
    completionStatus: 'In Progress',
    statusVariant: 'wip',
    projectDate: null,
    recencyRank: 7,
  },
  {
    id: 6,
    slug: 'gigsure-ai',
    aliases: [],
    title: 'GigSure AI',
    subtitle: 'AI-Powered HRTech & Recruitment Platform',
    category: 'tool',
    categoryLabel: 'HRTech',
    description:
      'An AI-powered HRTech platform that streamlines hiring, candidate assessment, and workforce management through intelligent recruitment and automation tools.',
    thumbnail: '/assets/images/gigsure.webp',
    screenshots: [
      {
        src: '/assets/images/gigsure.webp',
        alt: 'GigSure AI HRTech platform interface',
      },
    ],
    iconName: 'briefcase',
    technologies: ['HTML/CSS', 'JavaScript', 'AI', 'Automation'],
    features: [
      'Hiring workflow streamlining',
      'Candidate assessment',
      'Workforce management automation',
    ],
    problemStatement: null,
    motivation: null,
    solutionSummary:
      'Centralizes hiring, candidate evaluation, and workforce coordination using automated HRTech workflows.',
    techChoices: [],
    implementationDetails: null,
    mlModels: [],
    architecture: null,
    technicalChallenges: null,
    verifiedResults: null,
    futureImprovements: null,
    githubUrl: 'https://github.com/mahikaaaa12/GigSure',
    liveUrl: 'https://gigsure-1.onrender.com',
    featured: true,
    isFlagship: false,
    featuredTier: 'standard',
    homeOrder: 6,
    completionStatus: 'Live',
    statusVariant: 'live',
    projectDate: null,
    recencyRank: 5,
  },
  {
    id: 7,
    slug: 'soulsync-ai',
    aliases: [],
    title: 'SoulSync AI',
    subtitle: 'Personality-Driven Matchmaking Platform',
    category: 'tool',
    categoryLabel: 'Social Networking',
    description:
      'An AI-powered relationship platform that uses personality analysis and intelligent matchmaking to help users build meaningful and compatible connections.',
    thumbnail: '/assets/images/ss.webp',
    screenshots: [
      {
        src: '/assets/images/ss.webp',
        alt: 'SoulSync AI social networking interface',
      },
    ],
    iconName: 'users',
    technologies: ['HTML/CSS', 'JavaScript', 'AI', 'LocalStorage'],
    features: [
      'Personality analysis',
      'Compatibility matchmaking',
      'Client-side persistence with LocalStorage',
    ],
    problemStatement: null,
    motivation: null,
    solutionSummary: null,
    techChoices: [],
    implementationDetails: null,
    mlModels: [],
    architecture: null,
    technicalChallenges: null,
    verifiedResults: null,
    futureImprovements: null,
    githubUrl: 'https://github.com/mahikaaaa12/SoulSync-AI',
    liveUrl: 'https://soulsync-ai-0njx.onrender.com',
    featured: false,
    isFlagship: false,
    featuredTier: 'standard',
    completionStatus: 'Live',
    statusVariant: 'live',
    projectDate: null,
    recencyRank: 4,
  },
  {
    id: 8,
    slug: 'personal-portfolio',
    aliases: [],
    title: 'Personal Portfolio',
    subtitle: 'Interactive Developer Portfolio',
    category: 'web',
    categoryLabel: 'Web Dev',
    description:
      'Multi-section portfolio featuring scroll animations, 3D tilt cards, cursor particle trail, project filtering, and a validated contact form connected to WhatsApp notifications.',
    thumbnail: '/assets/images/portfolio.webp',
    screenshots: [
      {
        src: '/assets/images/portfolio.webp',
        alt: 'Personal Portfolio website preview',
      },
    ],
    iconName: 'sparkles',
    technologies: ['React', 'JavaScript', 'CSS', 'Framer Motion'],
    features: [
      'Scroll-triggered animations',
      '3D card tilt & cursor particle trail',
      'Contact form with validation & WhatsApp notifications',
    ],
    problemStatement: null,
    motivation: null,
    solutionSummary: null,
    techChoices: [],
    implementationDetails: null,
    mlModels: [],
    architecture: null,
    technicalChallenges: null,
    verifiedResults: null,
    futureImprovements: null,
    githubUrl: null,
    liveUrl: '/',
    isInternalLive: true,
    featured: false,
    isFlagship: false,
    featuredTier: 'standard',
    completionStatus: 'Live',
    statusVariant: 'live',
    projectDate: '2026',
    recencyRank: 8,
  },
  {
    id: 9,
    slug: 'studio-namma-clone',
    aliases: [],
    title: 'Studio Namma Clone',
    subtitle: 'Creative Agency UI Recreation',
    category: 'ui-clone',
    categoryLabel: 'UI Clone',
    description:
      'A pixel-perfect recreation of the Studio Namma website featuring immersive animations, interactive project showcases, smooth scrolling effects, video-rich sections, and a modern creative agency aesthetic.',
    thumbnail: '/assets/images/SN.webp',
    screenshots: [
      {
        src: '/assets/images/SN.webp',
        alt: 'Studio Namma Clone creative agency layout',
      },
    ],
    iconName: 'copy',
    technologies: ['HTML', 'CSS', 'JavaScript', 'Animations'],
    features: [
      'Immersive scroll animations',
      'Interactive project showcases',
      'Video-rich agency sections',
    ],
    problemStatement: null,
    motivation: null,
    solutionSummary: null,
    techChoices: [],
    implementationDetails: null,
    mlModels: [],
    architecture: null,
    technicalChallenges: null,
    verifiedResults: null,
    futureImprovements: null,
    githubUrl: 'https://github.com/mahikaaaa12/Studio-Namma-Clone',
    liveUrl: 'https://studio-namma-clone-coral.vercel.app/',
    featured: false,
    isFlagship: false,
    featuredTier: 'standard',
    completionStatus: 'Live',
    statusVariant: 'live',
    projectDate: null,
    recencyRank: 9,
  },
  {
    id: 10,
    slug: 'instagram-clone',
    aliases: [],
    title: 'Instagram Clone',
    subtitle: 'Responsive Profile & Feed UI',
    category: 'ui-clone',
    categoryLabel: 'UI Clone',
    description:
      "Pixel-perfect recreation of Instagram's profile page and explore feed. Focused on responsive layout, CSS Grid, and matching the original's visual language.",
    thumbnail: '/assets/images/insta.webp',
    screenshots: [
      {
        src: '/assets/images/insta.webp',
        alt: 'Instagram Clone profile and explore feed',
      },
    ],
    iconName: 'camera',
    technologies: ['HTML', 'CSS', 'JavaScript'],
    features: [
      'Profile page & explore feed layout',
      'Responsive CSS Grid architecture',
    ],
    problemStatement: null,
    motivation: null,
    solutionSummary: null,
    techChoices: [],
    implementationDetails: null,
    mlModels: [],
    architecture: null,
    technicalChallenges: null,
    verifiedResults: null,
    futureImprovements: null,
    githubUrl: 'https://github.com/mahikaaaa12/Instagram-Webpage-',
    liveUrl: 'https://instagram-webpage.vercel.app/',
    featured: false,
    isFlagship: false,
    featuredTier: 'standard',
    completionStatus: 'Live',
    statusVariant: 'live',
    projectDate: null,
    recencyRank: 10,
  },
  {
    id: 11,
    slug: 'creative-agency-website',
    aliases: [],
    title: 'Creative Agency Website',
    subtitle: 'Interactive Landing Page',
    category: 'web',
    categoryLabel: 'Web Design',
    description:
      'A modern landing page for a fictional creative agency with scroll-triggered animations, CSS custom properties, and interactive hover states.',
    thumbnail: '/assets/images/Creative.webp',
    screenshots: [
      {
        src: '/assets/images/Creative.webp',
        alt: 'Creative Agency Website landing page',
      },
    ],
    iconName: 'palette',
    technologies: ['HTML', 'CSS', 'Animations'],
    features: [
      'Scroll-triggered animations',
      'CSS custom properties',
      'Interactive hover states',
    ],
    problemStatement: null,
    motivation: null,
    solutionSummary: null,
    techChoices: [],
    implementationDetails: null,
    mlModels: [],
    architecture: null,
    technicalChallenges: null,
    verifiedResults: null,
    futureImprovements: null,
    githubUrl: null,
    liveUrl: null,
    featured: false,
    isFlagship: false,
    featuredTier: 'standard',
    completionStatus: 'Live',
    statusVariant: 'live',
    projectDate: null,
    recencyRank: 11,
  },
  {
    id: 12,
    slug: 'yucca-packaging-clone',
    aliases: [],
    title: 'Yucca Packaging Clone',
    subtitle: 'Minimalist Product Showcase Clone',
    category: 'ui-clone',
    categoryLabel: 'UI Clone',
    description:
      'A front-end clone of the Yucca Packaging website, replicating its minimalist product showcase layout, smooth transitions, and responsive grid.',
    thumbnail: '/assets/images/Yucca.webp',
    screenshots: [
      {
        src: '/assets/images/Yucca.webp',
        alt: 'Yucca Packaging Clone minimalist product grid',
      },
    ],
    iconName: 'box',
    technologies: ['HTML', 'CSS', 'JavaScript'],
    features: [
      'Minimalist product showcase layout',
      'Smooth CSS transitions',
      'Responsive grid system',
    ],
    problemStatement: null,
    motivation: null,
    solutionSummary: null,
    techChoices: [],
    implementationDetails: null,
    mlModels: [],
    architecture: null,
    technicalChallenges: null,
    verifiedResults: null,
    futureImprovements: null,
    githubUrl: 'https://github.com/mahikaaaa12/Yucca-Packaging-Clone',
    liveUrl: 'https://yucca-packaging-clone-three.vercel.app/',
    featured: false,
    isFlagship: false,
    featuredTier: 'standard',
    completionStatus: 'Archived',
    statusVariant: 'archived',
    projectDate: null,
    recencyRank: 12,
  },
  {
    id: 13,
    slug: 'datapulse',
    aliases: [],
    title: 'DataPulse',
    subtitle: 'Intelligent Data Quality & Pipeline Observability Platform',
    category: 'fullstack',
    categoryLabel: 'Data Engineering · Full Stack · ML',
    description:
      'DataPulse is an intelligent data quality and pipeline observability platform that helps users ingest, profile, validate, and monitor datasets from multiple sources. It provides data quality scoring, identifies anomalies, monitors pipeline executions, and presents actionable insights through a centralized dashboard.',
    thumbnail: '/assets/images/datapulse-preview.jpg',
    screenshots: [
      {
        src: '/assets/images/datapulse-preview.jpg',
        alt: 'DataPulse intelligent data quality and pipeline observability landing page preview',
      },
    ],
    iconName: 'activity',
    technologies: [
      'React.js',
      'Vite',
      'Tailwind CSS',
      'Recharts',
      'Axios',
      'Java 21',
      'Spring Boot',
      'Maven',
      'Spring Data JPA',
      'REST APIs',
      'Apache Kafka',
      'Apache Spark',
      'PySpark',
      'Pandas',
      'Parquet',
      'Python',
      'FastAPI',
      'Scikit-learn',
      'NumPy',
      'Isolation Forest',
      'PostgreSQL',
      'Flyway',
      'Docker',
      'Docker Compose',
      'Render',
    ],
    features: [
      'Dataset Management: Manage datasets from CSV, JSON, and PostgreSQL sources',
      'Data Ingestion: Upload and process datasets through a centralized ingestion workflow',
      'Data Profiling: Analyze column types, null values, uniqueness, and statistical distributions',
      'Data Quality Validation: Evaluate datasets using configurable quality rules and generate quality scores',
      'ML Anomaly Detection: Identify unusual patterns and potentially anomalous records using machine learning',
      'Drift Analysis: Monitor changes in dataset characteristics and distributions',
      'Pipeline Monitoring: Track pipeline executions, statuses, and processing history',
      'Analytics Dashboard: View data quality metrics, pipeline information, anomalies, and alerts in one interface',
    ],
    problemStatement:
      'Data teams often struggle with inconsistent datasets, undetected data quality issues, limited pipeline visibility, and time-consuming manual validation. DataPulse brings data profiling, quality validation, anomaly detection, and pipeline monitoring together in one platform.',
    motivation:
      'Designed to unify fragmented data profiling, rule validation, anomaly detection, and pipeline monitoring workflows inside one centralized observability platform.',
    solutionSummary:
      'Combines a React and Recharts analytics dashboard with a modular Java 21 / Spring Boot REST backend, Kafka asynchronous pipeline events, Spark/PySpark/Pandas Parquet snapshot processing, and an independent Python FastAPI ML service.',
    techChoices: [
      {
        name: 'React.js, Vite, Tailwind CSS, Recharts & Axios',
        reason: 'Builds the centralized analytics dashboard for dataset management, quality scores, anomalies, alerts, and pipeline telemetry over REST APIs.',
      },
      {
        name: 'Java 21, Spring Boot, Maven & Spring Data JPA',
        reason: 'Provides a modular backend architecture orchestrating multi-source ingestion workflows, configurable quality scoring rules, and metadata persistence.',
      },
      {
        name: 'Apache Kafka, Apache Spark, PySpark, Pandas & Parquet',
        reason: 'Supports asynchronous pipeline event processing alongside structured dataset profiling and Parquet-based dataset snapshot storage.',
      },
      {
        name: 'Python, FastAPI, Scikit-learn, NumPy & Isolation Forest',
        reason: 'Powers an independent Python ML processing service for anomaly detection and dataset drift analysis workflows.',
      },
      {
        name: 'PostgreSQL, Flyway, Docker, Docker Compose & Render',
        reason: 'Stores application metadata and pipeline records with versioned Flyway migrations, containerized local orchestration, and hosted frontend delivery on Render.',
      },
    ],
    implementationDetails:
      'Structured with a modular Spring Boot backend communicating over REST APIs with the React/Vite dashboard and an independent Python/FastAPI ML processing service, paired with Apache Kafka asynchronous pipeline events, Parquet-based snapshot storage, PostgreSQL + Flyway migrations, and Docker Compose local orchestration.',
    mlModels: [
      'Unsupervised Isolation Forest (Scikit-learn, NumPy) inside an independent Python FastAPI ML processing service for anomaly detection and distribution drift analysis (frontend deployed on Render; backend/ML runtime topology depends on deployment configuration).',
    ],
    architecture: {
      summary:
        'Modular observability pipeline connecting the React/Vite dashboard, Spring Boot REST core, Kafka event processing, Spark/Parquet storage, independent Python FastAPI ML service, and PostgreSQL.',
      stages: [
        {
          id: 'client',
          layer: 'Frontend Layer',
          title: 'React + Vite Analytics Dashboard',
          items: ['Dataset Upload & Rules UI', 'Quality & Drift Charts (Recharts)', 'Axios REST Client'],
          tone: 'cyan',
        },
        {
          id: 'api',
          layer: 'Backend & Messaging',
          title: 'Spring Boot + Apache Kafka',
          items: ['Java 21 / Spring Data JPA', 'Quality Scoring Engine', 'Async Pipeline Event Processing'],
          tone: 'violet',
        },
        {
          id: 'ml',
          layer: 'Processing & ML Services',
          title: 'Spark / Parquet + FastAPI ML',
          items: ['PySpark & Pandas Profiling', 'Parquet Snapshot Storage', 'Isolation Forest Anomaly & Drift'],
          tone: 'emerald',
        },
        {
          id: 'data',
          layer: 'Storage & Infrastructure',
          title: 'PostgreSQL + Docker / Render',
          items: ['Flyway Schema Migrations', 'Pipeline & Metadata Records', 'Docker Compose & Render'],
          tone: 'amber',
        },
      ],
    },
    technicalChallenges:
      'Designing a unified ingestion workflow across CSV, JSON, and PostgreSQL formats; integrating Java Spring Boot with Python-based ML processing; managing asynchronous pipeline execution and Kafka event processing; implementing configurable data quality validation and scoring; configuring PostgreSQL and Flyway migrations; and resolving production CORS and frontend/backend communication issues.',
    verifiedResults: null,
    futureImprovements: null,
    githubUrl: 'https://github.com/mahikaaaa12/DataPulse',
    liveUrl: 'https://datapulse-frontend-w4cq.onrender.com',
    featured: true,
    isFlagship: false,
    featuredTier: 'secondary',
    homeOrder: 4,
    completionStatus: 'Live',
    statusVariant: 'live',
    projectDate: '2026',
    recencyRank: 3,
  },
];

export const featuredProjects = projects
  .filter((project) => project.featured)
  .sort((a, b) => (a.homeOrder ?? a.id) - (b.homeOrder ?? b.id));

export function getProjectBySlug(slug) {
  return projects.find(
    (project) =>
      project.slug === slug || (project.aliases && project.aliases.includes(slug))
  );
}

export function getAllTechnologies() {
  const counts = new Map();
  for (const project of projects) {
    for (const tech of project.technologies) {
      counts.set(tech, (counts.get(tech) || 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([tech]) => tech);
}


export const PROJECTS_REVEAL_CONFIG = {
  revealDurationMs: 5000,
  dissipateDurationMs: 1400,
};

export const ZANPAKUTO_STATES = {
  SMOKE_VISIBLE: 'SMOKE_VISIBLE',
  SMOKE_DISSIPATING: 'SMOKE_DISSIPATING',
  SHEATHES_REVEALED: 'SHEATHES_REVEALED',
  WAITING_TO_UNSHEATHE: 'WAITING_TO_UNSHEATHE',
  UNSHEATHING: 'UNSHEATHING',
  ALL_SWORDS_REVEALED: 'ALL_SWORDS_REVEALED',
  PROJECT_DETAILS_OPEN: 'PROJECT_DETAILS_OPEN',
};

export const ZANPAKUTO_SEQUENCE_CONFIG = {
  initialPauseMs: 2000,
  unsheatheIntervalMs: 2000,
  unsheatheDurationMs: 950,
};

function buildShowcaseFromExisting(slug, overrides) {
  const match = getProjectBySlug(slug);
  if (!match) return overrides;
  return {
    id: overrides.id,
    number: overrides.number,
    slug: match.slug,
    title: match.title,
    tagline: overrides.tagline,
    description: match.description,
    problemStatement: match.problemStatement,
    features: match.features,
    technologies: match.technologies,
    screenshot: match.screenshots?.[0]?.src || match.thumbnail || null,
    screenshotAlt:
      match.screenshots?.[0]?.alt || `${match.title} landing page screenshot`,
    githubUrl: match.githubUrl || null,
    liveUrl: match.liveUrl || null,
    isPlaceholder: false,
    slot: overrides.slot,
    align: overrides.align,
    swordTheme: overrides.swordTheme,
    accentColor: overrides.accentColor,
    glowColor: overrides.glowColor,
  };
}

export const zanpakutoShowcaseProjects = [
  buildShowcaseFromExisting('erflow', {
    id: 'zanpakuto-01-erflow',
    number: '01',
    tagline: 'Emergency Room Patient Flow Prediction',
    slot: 'upper-left',
    align: 'left',
    swordTheme: 'erflow-ice',
    accentColor: '#8EDFFF',
    glowColor: 'rgba(142, 223, 255, 0.34)',
  }),
  buildShowcaseFromExisting('trustgraph', {
    id: 'zanpakuto-02-trustgraph',
    number: '02',
    tagline: 'AI-Powered Digital Trust & Security Platform',
    slot: 'upper-right',
    align: 'right',
    swordTheme: 'trustgraph-obsidian',
    accentColor: '#CBD5E1',
    glowColor: 'rgba(203, 213, 225, 0.28)',
  }),
  buildShowcaseFromExisting('vogue-vista', {
    id: 'zanpakuto-03-vogue-vista',
    number: '03',
    tagline: 'AI Fashion Styling & Color Palette Platform',
    slot: 'centre-left',
    align: 'left',
    swordTheme: 'vogue-azure',
    accentColor: '#38BDF8',
    glowColor: 'rgba(56, 189, 248, 0.34)',
  }),
  buildShowcaseFromExisting('datapulse', {
    id: 'zanpakuto-04-datapulse',
    number: '04',
    tagline: 'Intelligent Data Quality & Pipeline Observability Platform',
    slot: 'centre-right',
    align: 'right',
    swordTheme: 'datapulse-amethyst',
    accentColor: '#C4B5FD',
    glowColor: 'rgba(167, 139, 250, 0.36)',
  }),
  buildShowcaseFromExisting('agrovision-ai', {
    id: 'zanpakuto-05-agrovision',
    number: '05',
    tagline: 'Smart Agriculture & Crop Disease Detection',
    slot: 'lower-centre',
    align: 'center',
    swordTheme: 'agrovision-gold',
    accentColor: '#F472B6',
    glowColor: 'rgba(244, 114, 182, 0.3)',
  }),
];
