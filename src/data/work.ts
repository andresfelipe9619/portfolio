import { SKILLS_DICT } from './skills-dict';

const work = [
  {
    company: 'HireWorks — Client: Turnstile',
    href: 'https://turnstile.ai',
    badges: [
      SKILLS_DICT.REACT,
      SKILLS_DICT.NODEJS,
      SKILLS_DICT.POSTGRESQL,
      SKILLS_DICT.STRIPE,
      SKILLS_DICT.TWILIO,
    ],
    location: 'Remote',
    title: 'Product Engineer',
    logoUrl: '/turnstile.png',
    start: 'Sept 2025',
    end: 'February 2026',
    description:
      'MVP to Market-Fit: Partnered with the technical founders of a B2B SaaS billing platform, translating complex business logic into a scalable React/Node.js stack. Engineered mission-critical integrations with Stripe, Twilio, Segment, and Salesforce. Designed robust REST/GraphQL APIs and PostgreSQL schemas optimized for high-velocity startup iterations.',
  },
  {
    company: 'HireWorks — Client: Benekiva',
    href: 'https://benekiva.com',
    badges: [
      'Angular',
      SKILLS_DICT.NODEJS,
      SKILLS_DICT.EXPRESS,
      SKILLS_DICT.MONGODB,
      SKILLS_DICT.AWS,
    ],
    location: 'Remote',
    title: 'Senior Full-Stack Engineer (Contract)',
    logoUrl: '/benekiva.jpeg',
    start: 'Apr 2025',
    end: 'Sept 2025',
    description:
      'Insurance Platform: Full-stack work (Angular, Node.js/Express, MongoDB, AWS) on a platform that runs the insurance lifecycle for enterprise carriers. Took over a barely documented codebase after the original engineers left, reverse-engineered and documented it, and fixed race conditions, document-generation and data-model bugs. Shipped features for enterprise clients in a SOC 2, regulated environment.',
  },
  {
    company: 'Evermuse (Usermuse, Inc.)',
    href: 'https://evermuse.com/',
    badges: [
      SKILLS_DICT.LANGCHAIN,
      SKILLS_DICT.REACT,
      SKILLS_DICT.FIREBASE,
      SKILLS_DICT.OPENAI,
      SKILLS_DICT.ANTHROPIC,
      SKILLS_DICT.GEMINI,
    ],
    location: 'Remote',
    title: 'Senior Software Engineer (AI Specialist)',
    logoUrl: '/evermuse.jpeg',
    start: 'Oct 2024',
    end: 'Jan 2025',
    description:
      'AI Orchestration: Developed an intelligent requirement-gathering engine using LangChain, focusing on multi-model workflows. Built full-stack features using React and Firebase to transform customer conversations into actionable roadmap signals. Integrated major AI APIs for high-velocity prototyping.',
  },
  {
    company: 'Brooklyn Vendor Assurance',
    href: 'https://www.brooklynsolutions.ai',
    badges: [
      SKILLS_DICT.AWS_BEDROCK,
      SKILLS_DICT.AWS_CDK,
      SKILLS_DICT.AWS_CLOUDFORMATION,
    ],
    location: 'Remote',
    title: 'Lead Full-Stack Developer / Engineering Lead',
    logoUrl: '/brooklyn.jpeg',
    start: '2019',
    end: 'Feb 2025',
    description:
      'Investment & Due Diligence: Served as Technical Lead during investor audits. GenAI Pioneering: Led integration of generative AI workflows using AWS Bedrock and Anthropic Claude. Established SDLC governance and mentored engineers. Orchestrated heavy AWS environments, closing ~80% of security vulnerabilities and cutting ~30% off the AWS bill.',
  },
  {
    company: 'Kuno Digital',
    href: 'https://kunodigital.com/',
    badges: [
      SKILLS_DICT.MAKE,
      SKILLS_DICT.WHATSAPP,
      SKILLS_DICT.CRM,
      SKILLS_DICT.MARKETING_AUTOMATION,
    ],
    location: 'Panama (Remote)',
    title: 'Senior Technical Consultant (Embedded)',
    logoUrl: '/kuno-digital.png',
    start: '2023',
    end: '2024',
    description:
      'Served as primary technical authority for marketing automation and system integrations for clients in Panama, Colombia and Ecuador. Architected integrations for WhatsApp, SALESmanago, and Kommo CRM, and mentored technical staff.',
  },
  {
    company: 'Atentamente',
    href: 'https://atentamente.mx/',
    badges: [SKILLS_DICT.RDS, SKILLS_DICT.POSTGRESQL, SKILLS_DICT.STRAPI],
    location: 'Mexico (Remote)',
    title: 'Platform Architect & Data Engineering Consultant',
    logoUrl: '/atentamente.png',
    start: '2023',
    end: '2023',
    description:
      'Led consolidation of fragmented data sources into a centralized AWS-based platform. Designed PostgreSQL infrastructure and built an internal data management dashboard using Strapi.',
  },
  {
    company: 'Proaxdata',
    href: 'https://proaxdata.com/',
    badges: [SKILLS_DICT.GIS, SKILLS_DICT.MAPBOX, 'Google Apps'],
    location: 'Mexico (Remote)',
    title: 'Lead GIS Solutions Architect',
    logoUrl: '',
    start: '2023',
    end: '2023',
    description:
      'Designed geospatial visualization platform. Built automation workflows using Google Apps Script and Sheets, and implemented Mapbox performance optimizations.',
  },
  {
    company: 'Pontificia Universidad Javeriana',
    href: 'https://www.javerianacali.edu.co/',
    badges: [
      SKILLS_DICT.MOBILE,
      SKILLS_DICT.ANDROID,
      SKILLS_DICT.IOS,
      SKILLS_DICT.BIOMETRIC_AUTH,
    ],
    location: 'Colombia',
    title: 'Mobile Application Stabilization Engineer',
    logoUrl: '/javeriana.png',
    start: '2023',
    end: '2023',
    description:
      'Resolved critical bugs, implemented missing features, and improved authentication flows with Biometric on Android and iOS. Stabilized application for production readiness.',
  },
  {
    company: 'Klazia',
    href: 'https://klazia.com/',
    badges: [SKILLS_DICT.AWS, SKILLS_DICT.STRAPI, SKILLS_DICT.FINOPS],
    location: 'Colombia (Remote)',
    title: 'AWS & Strapi Migration Consultant',
    logoUrl: '/klazia.jpg',
    start: '2022',
    end: '2022',
    description:
      'Led Strapi upgrade and backend restructuring. Refined AWS infrastructure to improve performance and reduce costs via FinOps practices.',
  },
  {
    company: 'Cinekomuna',
    href: 'https://cinekomuna.com/',
    badges: [
      SKILLS_DICT.MONGODB,
      SKILLS_DICT.AWS_EC2,
      SKILLS_DICT.AWS_S3,
      SKILLS_DICT.AWS_CLOUDWATCH,
    ],
    location: 'Mexico (Remote)',
    title: 'Lead Backend Developer / DevOps Consultant',
    logoUrl: '/cinekomuna.jpg',
    start: '2022',
    end: '2022',
    description:
      'Refactored backend services and optimized MongoDB indexing. Improved observability and AWS infrastructure reliability.',
  },
  {
    company: 'Factoring Abogados',
    href: 'https://factoringabogados.com/',
    badges: [
      'AWS Amplify',
      SKILLS_DICT.AWS_COGNITO,
      SKILLS_DICT.AWS_LAMBDA,
      SKILLS_DICT.AWS_SNS,
      SKILLS_DICT.RDS,
    ],
    location: 'Colombia (Remote)',
    title: 'AWS & Multi-Tenant Architecture Consultant',
    logoUrl: '/factoring-abogados.svg',
    start: '2022',
    end: '2022',
    description:
      'Designed secure multi-tenant judicial case automation platform. Built event-driven processing and secure authentication layers.',
  },
  {
    company: 'TODOSURF',
    href: 'https://www.todosurf.com/',
    badges: [
      SKILLS_DICT.REACT,
      SKILLS_DICT.LEAFLET,
      SKILLS_DICT.GIS,
      'API Integration',
    ],
    location: 'Spain (Remote)',
    title: 'Web & GIS Engineer',
    logoUrl: '/todosurf.png',
    start: '2019',
    end: '2019',
    description:
      'Developed real-time surf conditions web application using React and Leaflet. Integrated multiple public APIs for environmental data and designed interactive GIS map interface.',
  },
];

export default work;
