import { PROFILE } from '@/data/common';

/**
 * What kind of work an item was, for the filters on /projects. An item can
 * be more than one (Brooklyn was product, cloud and AI work at once).
 */
export const FOCUS_AREAS = [
  'product',
  'cloud',
  'automation',
  'gis',
  'mobile',
  'milestone',
] as const;
export type Focus = (typeof FOCUS_AREAS)[number];

export type TimelineItem = {
  /**
   * Stable and unique. The translations live in the locale files under
   * `timelineItems.<id>`; English is the text in this file.
   */
  id: string;
  focus: Focus[];
  title: string;
  area?: string;
  kind?: string;
  stack?: string[];
  country?: string;
  description?: string;
  review?: string;
  flag?: string;

  client?: string;
  location?: string;
  date?: string;
  role?: string;
  /** Shown instead of the year when the work ran longer than one. */
  period?: string;
  /** The agency or firm the work came through, when it wasn't direct. */
  via?: string;
  links?: { label: string; href: string }[];

  summary?: string;
  objectives?: string[];
  scope?: string[];
  achievements?: string[];
  challenges?: string[];
  solutions?: string[];
  testimonial?: string;

  highlight?: boolean;
  tags?: string[];
  caseStudyId?: string;
  caseStudyImages?: string[];
};

export type TimelineByYear = Record<string, TimelineItem[]>;

export const TIMELINE_DATA: {
  summary: string;
  timeline: TimelineByYear;
} = {
  summary: PROFILE.summary,
  timeline: {
    '2015': [
      {
        id: 'career-start',
        focus: ['milestone'],
        title: 'Started Information Systems Technology career',
        area: 'Career',
        kind: 'Milestone',
        stack: [],
        country: 'Colombia',
        flag: '🇨🇴',
      },
    ],

    '2017': [
      {
        id: 'semillero-univalle',
        focus: ['product'],
        title: 'Semillero Univalle - Web App',
        area: 'Education',
        kind: 'CMS/Website',
        stack: ['Node.js', 'React', 'PostgreSQL'],
        country: 'Colombia',
        flag: '🇨🇴',
      },
      {
        id: 'univalle-alumni-dinner',
        focus: ['product'],
        title: 'Graduation Dinner Univalle - Web App',
        area: 'Education / Events',
        kind: 'Registration & Access System',
        stack: ['Google Apps Script', 'jQuery', 'Semantic UI'],
        country: 'Colombia',
        flag: '🇨🇴',

        client: 'Universidad del Valle',
        location: 'Colombia',
        date: '2017',
        role: 'Web Application Developer',

        summary:
          'Web system for registration and access control of the Univalle alumni dinner with QR codes and automation.',
        objectives: [
          'Provide secure and simple registration.',
          'Automate access control and attendance.',
          'Strengthen the relationship with the alumni community.',
        ],
        achievements: [
          '85% increase in registrations.',
          '250% reduction in processing time.',
          'Higher security and reliability in access.',
        ],
        challenges: [
          'Ensure data security and identity validation.',
          'Smooth integration between registration and access control.',
        ],
        solutions: [
          'Encryption, identity validation, and function-level access control.',
          'Custom API for communication between systems.',
        ],
        description:
          'Web registration and QR code-based access control system for the alumni dinner.',
        tags: ['EventTech', 'QR Codes'],
      },
    ],

    '2018': [
      {
        id: 'fonvalle',
        focus: ['product'],
        title: 'Fonvalle - Web App',
        area: 'Education / Events',
        kind: 'Registration & Access System',
        stack: ['Google Apps Script', 'jQuery', 'Semantic UI'],
        country: 'Colombia',
        flag: '🇨🇴',

        client: 'Universidad del Valle',
        location: 'Colombia',
        date: '2018',
        role: 'Web Application Developer',

        summary:
          'Two integrated systems: web registration with QR codes and access control for the Univalle alumni event.',
        objectives: [
          'Offer a smooth and secure registration for alumni.',
          'Facilitate organization and attendance management.',
        ],
        achievements: [
          '85% increase in registrations vs. manual methods.',
          '250% savings in processing time.',
          'Increased security and reliability for access control.',
        ],
        challenges: [
          'Ensure secure registration and access control.',
          'Efficiently integrate both systems.',
        ],
        solutions: [
          'Encryption, identity validation, and secure functions.',
          'Custom API between registration and access control.',
        ],
        description:
          'Registration and access control system for the Univalle alumni dinner.',
        tags: ['EventTech', 'QR Codes', 'Automation'],
      },
      {
        id: 'topography-degree',
        focus: ['gis'],
        title: 'Topography Degree Work - GIS',
        area: 'Education',
        kind: 'GIS / Spatial Analysis',
        stack: ['Leaflet/Mapbox', 'GeoJSON', 'PostGIS'],
        country: 'Colombia',
        flag: '🇨🇴',
      },
      {
        id: 'hr-drywall',
        focus: ['product'],
        title: 'H&R Drywall - WebApp',
        area: 'Construction',
        kind: 'CRM / Job Tracking',
        stack: ['Node.js', 'React', 'PostgreSQL'],
        country: 'United States',
        flag: '🇺🇸',

        client: 'H&R Drywall',
        location: 'United States',
        date: '2018',
        role: 'Full-Stack Developer',

        summary:
          'Web application for client management and job tracking for a construction company in the U.S.',
        description:
          'Custom CRM for H&R Drywall with project and client management.',
        tags: ['CRM', 'Construction'],
      },
      {
        id: 'oss-ride-app',
        focus: ['mobile'],
        title: 'Open Source: Uber-like Ride App',
        area: 'Transportation',
        kind: 'Mobile / Marketplace',
        stack: ['React Native', 'Node.js', 'PostgreSQL', 'Stripe'],
        country: 'Colombia',
        flag: '🇨🇴',
      },
    ],

    '2019': [
      {
        id: 'todosurf',
        focus: ['gis'],
        title: 'Todosurf - GIS',
        summary:
          'A world map of live surf conditions for TODOSURF: waves, water and air temperature, wind forecast and webcams, per spot.',
        achievements: [
          'A live conditions map the community uses to plan sessions',
        ],
        area: 'Sports / Surf',
        kind: 'GIS / Spot Maps',
        stack: ['Mapbox GL JS', 'Node.js', 'React'],
        country: 'Spain',
        flag: '🇪🇸',
        client: 'TODOSURF',
        testimonial:
          '“Working with Andrés was fundamental to our project. His mastery of GIS and React brought an advanced technical perspective, key to the successful implementation of our solutions.”',
      },
      {
        id: 'brooklyn',
        focus: ['product', 'cloud', 'automation'],
        title: 'BROOKLYN - CRM & Financial',
        area: 'Finance',
        kind: 'CRM / Billing',
        stack: [
          'React',
          'Node.js',
          'MySQL (RDS)',
          'AWS Lambda',
          'Cognito',
          'SQS / SNS',
          'Bedrock',
          'CloudFormation',
        ],
        country: 'United Kingdom',
        flag: '🇬🇧',
        client: 'Brooklyn Vendor Assurance',
        period: '2019 – 2025',
      },
      {
        id: 'cogestec',
        focus: ['product'],
        title: 'COGESTEC - Colombia - WebAPP',
        area: 'Business Services',
        kind: 'Admin Portal / Website',
        stack: ['Node.js', 'React', 'PostgreSQL'],
        country: 'Colombia',
        flag: '🇨🇴',
      },
    ],

    '2020': [
      {
        id: 'david-alonso',
        focus: ['automation'],
        title: 'David Alonso - Service Integration',
        area: 'E-commerce',
        kind: 'Integration / Logistics',
        stack: ['Node.js', 'REST APIs', 'Webhook Workers'],
        country: 'Mexico',
        flag: '🇲🇽',

        client: 'David Alonso',
        location: 'Mexico',
        date: '2020',
        role: 'Integration Engineer',

        summary:
          'E-commerce solution integrating a home delivery management system to optimize logistics and enable real-time tracking.',
        achievements: [
          'Optimized online shopping experience.',
          'Improved operational efficiency in logistics.',
          'Increased customer satisfaction.',
        ],
        testimonial:
          '“Andrés is a highly recommended professional. He helped me finish my project on time with additional details for customization.”',
        description:
          'Complete integration of e-commerce with home delivery and real-time tracking.',
        tags: ['E-commerce', 'Integrations'],
      },
      {
        id: 'sentir-creativo',
        focus: ['product'],
        title: 'Sentir Creativo - Web App & CMS',
        area: 'Creative Industry',
        kind: 'CMS/Website',
        stack: ['Strapi', 'Next.js', 'PostgreSQL'],
        country: 'Chile',
        flag: '🇨🇱',

        client: 'Sentir Creativo',
        location: 'Chile',
        date: '2020',
        role: 'Lead Web Developer',

        summary:
          'Platform for managing and selling artistic services: portfolios, e-commerce, and workshops, powered by Strapi CMS.',
        objectives: [
          'Provide artists with a modern tool for online presence and services.',
          'Enable direct sales with secure payments and deliveries.',
          'Foster community interaction and growth.',
        ],
        achievements: [
          'Launched with intuitive interface and appealing design.',
          'Strapi CMS for profiles, galleries, and services.',
          'Initial active community of artists and buyers.',
        ],
        challenges: [
          'Balance aesthetics and functionality.',
          'Promote organic growth of the community.',
        ],
        solutions: [
          'Minimalist responsive design + user testing.',
          'SEO, social campaigns, newsletters, and online events.',
        ],
        testimonial:
          '“Excellent experience: responsibility, empathy, and creativity. Proposed UX and scalability solutions that reduced implementation time.”',
        description:
          'End-to-end platform for managing portfolios, services, sales, and client communication.',
        tags: ['CMS', 'Marketplace', 'Strapi'],
        caseStudyId: 'sentir-creativo',
      },
      {
        id: 'falconeye',
        focus: ['gis'],
        title: 'Falconeye - GIS',
        area: 'Geospatial',
        kind: 'GIS Dashboard',
        stack: ['Node.js', 'React', 'Mapbox'],
        country: 'Dominican Republic',
        flag: '🇩🇴',

        client: 'Falconeye',
        location: 'Dominican Republic',
        date: '2020',
        role: 'GIS Developer',

        summary:
          'Geographic Information System with dashboard for managing and visualizing internal processes in real-time.',
        objectives: [
          'Monitor and analyze spatial data in real-time.',
          'Facilitate decision-making with dashboards and reports.',
        ],
        achievements: [
          'GIS platform with intuitive visualizations and analytics.',
          'Improved coordination and activity planning.',
        ],
        description:
          'Dashboard GIS for internal processes with spatial analytics tools.',
        tags: ['GIS', 'Analytics'],
      },
    ],

    '2021': [
      {
        id: 'covid-growth',
        focus: ['milestone'],
        title: 'COVID-19 - Personal/Professional Growth',
        area: 'Career',
        kind: 'Milestone',
        stack: [],
        country: 'Colombia',
        flag: '🇨🇴',
      },
      {
        id: 'university-exit',
        focus: ['milestone'],
        title: 'Exited University due to personal difficulties',
        area: 'Career',
        kind: 'Milestone',
        stack: [],
        country: 'Colombia',
        flag: '🇨🇴',
      },
    ],

    '2022': [
      {
        id: 'ronald-domingues',
        focus: ['cloud'],
        title: 'Ronald Domingues - AWS Implementation',
        summary:
          'Set up AWS and Simple Email Service so failed emails are collected into DynamoDB every month, turning delivery problems into something that can be analysed and fixed.',
        area: 'Cloud / Consulting',
        kind: 'Cloud Migration / Infra-as-Code',
        stack: ['AWS (EC2, RDS, S3, Lambda)', 'Terraform/CloudFormation'],
        country: 'Brazil',
        flag: '🇧🇷',
      },
      {
        id: 'manuel-mendoza',
        focus: ['cloud', 'mobile'],
        title: 'Manuel Mendoza - AWS Integration',
        summary:
          'Designed how a mobile app talks to AWS while staying compatible with an existing platform: efficient data exchange and cloud processing, with security and scale built in.',
        area: 'Cloud / Consulting',
        kind: 'Cloud Integration',
        stack: ['AWS (API Gateway, Lambda, S3)', 'Node.js'],
        country: 'Mexico',
        flag: '🇲🇽',
      },
      {
        id: 'klazia',
        focus: ['cloud'],
        title: 'Klazia - Strapi Migration & FinOps on AWS',
        area: 'Content Platforms',
        kind: 'CMS Migration / FinOps',
        stack: ['Strapi', 'AWS (EC2, RDS, S3)', 'PostgreSQL'],
        country: 'Colombia',
        flag: '🇨🇴',
        client: 'Klazia',
        testimonial:
          '“Andrés came in and saved the day. A migration that was anything but easy, and he knew exactly how to pull it off. A great professional: honest, and with the knowledge to solve any problem.”',
      },
      {
        id: 'factoring-abogados',
        focus: ['product', 'cloud'],
        title: 'Lawyers SaaS',
        area: 'Legal',
        kind: 'SaaS',
        stack: ['Node.js', 'React', 'PostgreSQL', 'AWS'],
        country: 'Colombia',
        flag: '🇨🇴',
        client: 'Factoring Abogados',
        testimonial:
          '“The final result fully met my expectations. Andrés delivered on time, listened carefully to my needs and turned them into the application. I wouldn’t hesitate to recommend him to anyone looking for a talented, committed developer.”',
      },
      {
        id: 'cinekomuna',
        focus: ['cloud'],
        title: 'Cinekomuna - Improve Performance',
        area: 'Media / Streaming',
        kind: 'Performance / FinOps / Security',
        stack: [
          'MeteorJS',
          'MongoDB',
          'AWS (EC2, S3, CloudWatch)',
          'Node.js',
          'New Relic',
        ],
        country: 'Mexico',
        flag: '🇲🇽',

        client: 'Cinekomuna',
        location: 'Mexico',
        date: '2022',
        role: 'Lead Backend Developer / DevOps Engineer',
        links: [{ label: 'Website', href: 'https://cinekomuna.com' }],

        summary:
          'Comprehensive MeteorJS optimization on AWS: code refactor, MongoDB tuning, and best practices for performance, scalability, security, and cost reduction (FinOps).',
        achievements: [
          'Notable improvement in response times.',
          'Reduced infrastructure costs.',
          'Strengthened security and scalability.',
        ],
        challenges: [
          'Complex Meteor subscriptions and MongoDB aggregations.',
          'Need to decouple components into serverless.',
          'Insufficient observability.',
        ],
        solutions: [
          'Refactor of pubs/subs; compound indexes and aggregation hints.',
          'Selective migration to Lambda; caching/CDN where applicable.',
          'CloudWatch + New Relic; alerts and dashboards.',
        ],
        description:
          'Architecture review, DB optimization, and AWS practices for sustainable growth.',
        tags: ['Performance', 'FinOps', 'Observability', 'Security'],
        highlight: true,
      },
      {
        id: 'john-daza',
        focus: ['product'],
        title: 'John Daza - WebApp',
        area: 'Business Services',
        kind: 'Mini Web App',
        stack: ['Node.js', 'React', 'PostgreSQL'],
        country: 'Colombia',
        flag: '🇨🇴',

        client: 'John Daza',
        location: 'Colombia',
        date: '2022',
        role: 'Full-Stack Developer',

        summary:
          'Mini application for data telemonitoring and electronic health record (EHR) management.',
        description:
          'Lightweight web app with EHR functionalities for telemonitoring.',
        tags: ['EHR', 'Healthcare'],
      },
    ],

    '2023': [
      {
        id: 'gsoft',
        focus: ['product'],
        title: 'GSOFT - End-to-End SaaS',
        area: 'SaaS / QA',
        kind: 'E2E Testing Platform',
        stack: ['.NET', 'Cypress'],
        country: 'Mexico',
        flag: '🇲🇽',

        client: 'GSOFT',
        location: 'Mexico',
        date: '2023',
        role: 'Software Testing Specialist',
        links: [{ label: 'Website', href: 'https://geniussoft.com.mx/' }],

        summary:
          'Automated end-to-end testing with Cypress to ensure software quality and user experience in a SaaS platform.',
        objectives: [
          'Implement a full E2E suite before launch.',
          'Detect and fix bugs early in the lifecycle.',
        ],
        achievements: [
          'Significant improvement in software quality.',
          'Reduced production bugs.',
          'Better end-user experience.',
        ],
        description: 'Automated E2E testing for GSOFT SaaS platform.',
        tags: ['E2E', 'Testing', 'Automation'],
      },
      {
        id: 'javier-garaeta',
        focus: ['cloud'],
        title: 'Javier Garaeta - AWS Optimization',
        area: 'Cloud / Consulting',
        kind: 'Cost Optimization / Performance',
        stack: ['AWS (Cost Explorer, Lambda, EC2)', 'Observability'],
        country: 'Spain',
        flag: '🇪🇸',

        client: 'Javier Garaeta',
        location: 'Spain',
        date: '2023',
        role: 'Cloud Consultant',

        summary:
          'Optimization of AWS infrastructure focusing on cost reduction and performance improvements.',
        achievements: [
          'Significant monthly savings.',
          'Smooth communication and alignment with goals.',
        ],
        testimonial:
          '“Andrés helped me optimize AWS, achieving significant savings. He understood the goal and delivered on time with clear communication. Highly recommended.”',
        description:
          'AWS consulting for FinOps and cost-performance improvements.',
        tags: ['AWS', 'FinOps'],
      },
      {
        id: 'angela-rivero',
        focus: ['automation'],
        title: 'Ángela Rivero - Google Sheets + Slack Script',
        area: 'Automation',
        kind: 'ChatOps / Scripting',
        stack: ['Google Apps Script', 'Slack API'],
        country: 'Ecuador',
        flag: '🇪🇨',
        description:
          'Modified a Google Sheets script to send Slack notifications.',
      },
      {
        id: 'pevgrow',
        focus: ['product'],
        title: 'Pevgrow - QA Consulting',
        summary:
          "Mentoring for Pevgrow's team on testing tools and practices for web development.",
        area: 'E-commerce',
        kind: 'QA / Consulting',
        stack: ['Playwright/Jest', 'CI/CD'],
        country: 'Spain',
        flag: '🇪🇸',
      },
      {
        id: 'proaxdata',
        focus: ['gis'],
        title: 'Proaxdata - GIS',
        summary:
          'As lead GIS architect for Proax Data, I built a geospatial platform for real estate, mining, housing and land development: configurable maps, 3D models, 360° views and rich popups, managed from Google Sheets.',
        area: 'Data / Analytics',
        kind: 'GIS / Mapping',
        stack: ['Mapbox', 'Node.js', 'React'],
        country: 'Mexico',
        flag: '🇲🇽',
        client: 'Proax Data',
        testimonial:
          '“Thanks to his dedication, we found the ideal solution for our SaaS application, a project we had been planning for over a year. Andrés not only displayed technical expertise but also significantly improved the user experience.”',
        caseStudyId: 'proaxdata',
      },
      {
        id: 'adlyceum',
        focus: ['cloud'],
        title: 'Adlyceum - Node.js & React Performance',
        area: 'Technology',
        kind: 'Performance Tuning',
        stack: ['Node.js', 'React', 'Profiling/Tracing'],
        country: 'Costa Rica',
        flag: '🇨🇷',
        testimonial:
          'We are very grateful to Andrés for his valuable contribution. Thanks to his work, we improved our platform and expanded our services. Highly recommended.',
        description:
          'Evaluation and optimization of a Node.js + React + Dato CMS project, including a training plan for the client team.',
      },
      {
        id: 'javeriana',
        focus: ['mobile'],
        title: 'Javeriana - Mobile App',
        area: 'Education',
        kind: 'Mobile App',
        stack: ['React Native', 'iOS', 'Android', 'Biometric Authentication'],
        country: 'Colombia',
        flag: '🇨🇴',

        client: 'Pontificia Universidad Javeriana Cali',
        location: 'Colombia',
        date: '2023',
        role: 'Mobile App Developer',
        links: [
          {
            label: 'Android',
            href: 'https://play.google.com/store/apps/details?id=edu.co.javerianacali',
          },
          {
            label: 'iOS',
            href: 'https://apps.apple.com/co/app/javeriana-cali/id6464329823?l=en-GB',
          },
        ],

        summary:
          'Enhancements to React Native app: biometric authentication, tablet UI optimization, and major bug fixes for stability.',
        achievements: [
          'Biometrics integrated on iOS and Android.',
          'Optimized UI for tablets.',
          'Notable reduction in crashes and bugs.',
        ],
        challenges: [
          'Cross-platform biometric integration.',
          'Responsive tablet design.',
          'Debugging legacy codebase.',
        ],
        testimonial:
          '“Andrés, thank you for your support on the Mobile App development, for your commitment, punctuality, organization, and quality.”',
        description:
          'End-to-end improvements of the Javeriana Cali mobile app.',
        tags: ['Mobile', 'React Native'],
      },
      {
        id: 'atentamente',
        focus: ['cloud'],
        title: 'Atentamente - Data Platform on AWS',
        area: 'Nonprofit / Wellbeing',
        kind: 'Data Platform',
        stack: ['AWS', 'PostgreSQL (RDS)', 'Strapi'],
        country: 'Mexico',
        flag: '🇲🇽',
        client: 'Atentamente',
        summary:
          'A Mexico City nonprofit that runs free socio-emotional wellbeing programs for educators, health workers and caregivers.',
        challenges: [
          'Its data lived in fragmented sources, with no single place to manage it',
        ],
        solutions: [
          'Consolidated the sources into one AWS platform on PostgreSQL (RDS)',
          'Built an internal data-management dashboard on Strapi',
        ],
      },
      {
        id: 'kuno',
        focus: ['automation'],
        title: 'Kuno Digital - Make & CRM Integrations',
        area: 'Marketing',
        kind: 'CRM / Automation',
        stack: [
          'Make (Integromat)',
          'Dapta',
          'SALESmanago',
          'Google Tag Manager',
          'Webhook Workers',
        ],
        country: 'Panama',
        flag: '🇵🇦',
        client: 'Kuno Digital',
        period: '2023 – 2024',
      },
      {
        id: 'freelaw',
        focus: ['cloud', 'automation'],
        title: 'Freelaw - Docker Implementation',
        area: 'Legal',
        kind: 'DevOps / Containerization',
        stack: ['Docker', 'Python', 'Selenium', 'Firefox'],
        country: 'Chile',
        flag: '🇨🇱',

        client: 'Guillermo Piedrabuena',
        location: 'Chile',
        date: '2023',
        role: 'DevOps Engineer / Containerization Engineer',
        links: [{ label: 'Website', href: 'http://freelaw.cl' }],

        summary:
          'Containerization of a Python+Selenium scraper using Docker with a custom selenium/standalone-firefox image.',
        achievements: [
          'Reproducible execution across environments.',
          'Solved Selenium ↔ Firefox communication issues in Docker.',
          'Improved scraper performance and efficiency.',
          'Simplified deployment and management.',
        ],
        challenges: [
          'Cross-component communication inside Docker.',
          'Optimizing image size and performance.',
        ],
        testimonial:
          '“Hiring Andrés was a huge help, professional and skilled. Thanks to him, my project reached a more professional level. Highly recommended.”',
        description: 'Dockerized Python+Selenium scraper with optimized image.',
        tags: ['Docker', 'Automation'],
      },
    ],

    '2024': [
      {
        id: 'joseph-cook',
        focus: ['cloud', 'mobile'],
        title: 'Joseph Cook - AWS Implementation',
        summary:
          'Secure sign-in for a React Native app with Amazon Cognito custom challenges: the user receives an SMS code and enters it in the app. Safer, and simpler for the people using it.',
        area: 'Cloud / Consulting',
        kind: 'Cloud Implementation',
        stack: ['AWS (API Gateway, Lambda, S3, RDS)', 'Node.js'],
        country: 'United States',
        flag: '🇺🇸',
        client: 'Joseph Cook',
        testimonial:
          '“We hired Andres as an AWS Cognito and Lambda expert for our React Native project, and we couldn’t be more satisfied. He tackled complex challenges with ease and delivered high-quality work within the timeline.”',
      },
      {
        id: 'torc-interview',
        focus: ['milestone'],
        title: 'Torc - Codealike Interview',
        area: 'Recognition',
        kind: 'Interview',
        stack: [],
        country: 'United States',
        flag: '🇺🇸',
      },
      {
        id: 'pizza-americana',
        focus: ['automation'],
        title: 'Pizza Americana - SALESmanago Lead Tracking',
        area: 'Restaurants',
        kind: 'Marketing Automation',
        stack: ['SALESmanago API', 'Make', 'Node.js'],
        country: 'Colombia',
        flag: '🇨🇴',
        client: 'Pizza Americana',
        via: 'Kuno Digital',
        summary:
          'A pizza chain in Medellín, with stores across the metro area and orders by web, WhatsApp and phone.',
        challenges: [
          'A lead crossed two sites on different domains and vanished between them',
        ],
        solutions: [
          'A window.postMessage bridge that carries the lead across',
          'Deduplication and cleanup before each lead reaches SALESmanago',
        ],
        achievements: [
          'Every lead traceable from first click to the CRM, with fewer manual hours and errors',
        ],
      },
      {
        id: 'el-hornero',
        focus: ['automation'],
        title: 'El Hornero - SALESmanago Funnel Automation',
        area: 'Restaurants',
        kind: 'Marketing Automation / Consultancy',
        stack: ['SALESmanago', 'WhatsApp', 'Make', 'Dapta'],
        country: 'Ecuador',
        flag: '🇪🇨',
        client: 'El Hornero',
        via: 'Kuno Digital',
        summary: 'A pizza and Italian-style restaurant brand in Ecuador.',
        challenges: [
          'Leads arrived on WhatsApp and someone had to sort them and move them through the funnel by hand',
        ],
        solutions: [
          'Tagged each lead automatically from its WhatsApp replies',
          'Bots that move tagged leads through the funnel, with Make and Dapta webhooks mapping the data into SALESmanago',
        ],
        achievements: [
          'Leads traceable end to end, answered faster, with fewer manual hours and errors',
        ],
      },
      {
        id: 'caribescorts',
        focus: ['product'],
        title: 'Caribescorts - Web App',
        area: 'Personal Services',
        kind: 'CMS/Website',
        stack: ['Next.js', 'Node.js'],
        country: 'Dominican Republic',
        flag: '🇩🇴',
      },
      {
        id: 'bachillerato-en-casa',
        focus: ['product'],
        title: 'Bachillerato en Casa - EdTech',
        area: 'Education',
        kind: 'Learning Platform',
        stack: ['Next.js', 'Node.js', 'PostgreSQL'],
        country: 'Colombia',
        flag: '🇨🇴',
      },
      {
        id: 'evermuse',
        focus: ['automation', 'product'],
        title: 'Evermuse - AI Requirement Engine',
        area: 'SaaS / AI',
        kind: 'AI Engineering',
        stack: [
          'LangChain',
          'React',
          'Firebase',
          'OpenAI',
          'Anthropic',
          'Gemini',
        ],
        country: 'Israel',
        flag: '🇮🇱',
        client: 'Evermuse',
        period: 'Oct 2024 – Jan 2025',
        summary:
          'Evermuse (Usermuse, Inc.) turns customer conversations into product context that teams and AI agents can query.',
        challenges: [
          'Raw customer conversations had to become roadmap signals a product team could act on',
        ],
        solutions: [
          'Built the requirement-gathering engine on LangChain: multi-model workflows, prompt deduplication and automatic re-prompting',
          'Full-stack features in React and Firebase, with OpenAI, Anthropic and Gemini behind them',
        ],
      },
    ],

    '2025': [
      {
        id: 'benekiva',
        focus: ['product'],
        title: 'Benekiva - Insurance Platform Engineering',
        area: 'Insurtech',
        kind: 'SaaS / Engineering',
        stack: ['Angular', 'Node.js', 'Express', 'MongoDB', 'AWS', 'Cursor'],
        country: 'United States',
        flag: '🇺🇸',
        client: 'Benekiva',
        via: 'HireWorks',
        period: 'Apr – Sep 2025',
        role: 'Senior Full-Stack Engineer (contract)',
        summary:
          'Benekiva runs the insurance lifecycle for enterprise carriers: notifications, documents, e-signatures and claims, with each client configured to its own rules and formulas.',
        challenges: [
          'The original engineers had left, the code was barely documented, and every answer meant asking five people',
          'Race conditions, documents that never generated, and MongoDB relations that drifted out of shape',
        ],
        solutions: [
          'Reverse-engineered the platform and documented it, so the AI tools and every new hire had context to work from',
          'Fixed the race conditions, document and contract generation, and the address-integration bugs',
          'Shipped features for enterprise clients inside a SOC 2, regulated environment',
        ],
        achievements: [
          'Many bugs closed, far better documentation, and a faster, more stable platform',
        ],
      },
      {
        id: 'oss-audiobaked',
        focus: ['product'],
        title: 'Open Source: Audiobaked Platform',
        area: 'Media',
        kind: 'Audio Processing / CMS',
        stack: ['Next.js', 'Node.js', 'PostgreSQL', 'FFmpeg'],
        country: 'Colombia',
        flag: '🇨🇴',
      },
      {
        id: 'turnstile',
        focus: ['product'],
        title: 'Turnstile - Product Engineer',
        area: 'SaaS / Fintech',
        kind: 'Billing Platform',
        stack: [
          'React',
          'Node.js',
          'PostgreSQL',
          'Stripe',
          'HubSpot',
          'Twilio',
          'Incident.io',
        ],
        country: 'United States',
        flag: '🇺🇸',
        client: 'Turnstile',
        via: 'HireWorks',
        period: 'Sep 2025 – Feb 2026',
        role: 'Product Engineer (contract)',
        summary:
          'Turnstile is a quote-to-cash platform for B2B companies: quotes, invoices, subscriptions and payments in one flow. I joined as a full-stack product engineer while the product was growing up.',
        challenges: [
          'Every new customer was onboarded by hand: the team created the organization and set it up for them',
          "New features touched billing, so a bad release could reach a customer's invoices",
        ],
        solutions: [
          "Built self sign-up: a new customer creates their organization and comes out connected to Stripe and HubSpot, with the signup feeding marketing's metrics",
          'Put the risky features behind kill switches and feature flags, and cleared out code nobody used',
          'Hardened the Stripe, Twilio and HubSpot webhooks with retries and exponential backoff',
          'Took on-call shifts with alerts flowing to Slack and Incident.io, and wrote the post-mortems',
        ],
        achievements: [
          'Customers onboard themselves instead of waiting on the team, and delicate features can be switched off without touching users',
        ],
      },
    ],
    '2026': [
      {
        id: 'oss-portfolio',
        focus: ['product'],
        title: 'Open Source: Personal Portfolio',
        area: 'Portfolio',
        kind: 'Website',
        stack: ['Vite', 'React', 'TypeScript', 'shadcn/ui', 'Tailwind'],
        country: 'Colombia',
        flag: '🇨🇴',
      },
      {
        id: 'next-one',
        focus: ['milestone'],
        title: 'Next one…',
        area: 'Career',
        kind: 'Milestone',
        stack: [],
      },
    ],
  },
};
