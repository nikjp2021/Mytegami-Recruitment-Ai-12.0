
import React from 'react';

export const STEP_TITLES = [
  "Data Extraction",
  "Background Check & Stylometrics",
  "Process Validation",
  "Holistic Scoring",
  "Final Recommendation"
];

export const SAMPLE_JOB_DESCRIPTION = `
Position: Senior Frontend Engineer
Location: Remote

We are seeking a passionate Senior Frontend Engineer to join our dynamic team. The ideal candidate will have extensive experience with modern JavaScript frameworks (React, Vue, or Svelte), a strong understanding of web performance optimization, and a commitment to building accessible and user-friendly interfaces. You will be responsible for leading the development of new features, mentoring junior engineers, and working closely with our design and product teams to create a world-class user experience.

Responsibilities:
- Architect and build scalable, high-performance, and responsive web applications using React.
- Collaborate with UI/UX designers to translate wireframes and mockups into functional components.
- Optimize applications for maximum speed and scalability.
- Write clean, maintainable, and well-tested code.
- Mentor and provide technical guidance to other engineers on the team.

Qualifications:
- 5+ years of professional frontend development experience.
- Expertise in JavaScript, HTML5, and CSS3.
- Deep experience with React and its ecosystem (Redux, Next.js, etc.).
- Familiarity with modern frontend build pipelines and tools (Webpack, Babel, Vite).
- Experience with testing frameworks like Jest and React Testing Library.
`;

export const SAMPLE_RESUME = `
Alex Doe
Frontend Engineer | San Francisco, CA | alex.doe@email.com | linkedin.com/in/alexdoe

Summary:
Innovative Frontend Engineer with over 6 years of experience specializing in React and Next.js. Proven ability to lead projects from concept to completion, resulting in a 20% increase in user engagement at previous roles. Passionate about creating accessible, performant, and delightful user experiences.

Experience:
- Senior Frontend Engineer, TechSolutions Inc. (2020 - Present)
  - Led the development of a new customer-facing dashboard using React and TypeScript, improving data visualization and user interaction.
  - Implemented a component library that standardized UI across the application and reduced development time by 15%.
  - Mentored a team of 3 junior engineers.

- Frontend Engineer, WebCrafters LLC (2018 - 2020)
  - Developed and maintained a large-scale e-commerce platform using React and Redux.
  - Worked on performance optimization, reducing page load times by 30%.

Education:
- Bachelor of Science in Computer Science, University of California, Berkeley (2014 - 2018)
  - Graduated with honors.

Skills:
- Languages: JavaScript (ES6+), TypeScript, HTML5, CSS3, SASS
- Frameworks: React, Next.js, Redux, Jest, React Testing Library, Cypress
- Tools: Git, Webpack, Vite, Docker, Figma
`;

export const SAMPLE_COVER_LETTER = `
Dear Hiring Manager,

I am writing to express my keen interest in the Senior Frontend Engineer position I saw advertised. With over six years of experience in creating high-performance, user-centric web applications, particularly with React, I am confident that my skills align perfectly with the requirements of this role.

At TechSolutions Inc., I led the redesign of a key customer dashboard, which resulted in a 20% increase in user engagement. I am passionate about not only writing clean, efficient code but also mentoring other engineers to elevate the entire team's capabilities. I am particularly drawn to your company's commitment to creating a world-class user experience, a principle that has guided my own work throughout my career.

I am excited about the opportunity to contribute my expertise in frontend architecture and my passion for collaboration to your team. Thank you for considering my application. I look forward to discussing how I can help your team achieve its goals.

Sincerely,
Alex Doe
`;

export const SAMPLE_ANALYSIS_DATA = {
  steps: [
    {
      step: 1,
      title: "Data Extraction",
      data: {
        skills: ["React", "Next.js", "TypeScript", "Redux", "JavaScript (ES6+)", "HTML5", "CSS3", "SASS", "Jest", "React Testing Library", "Cypress", "Git", "Webpack", "Vite", "Docker", "Figma"],
        experience: [
          { title: "Senior Frontend Engineer", company: "TechSolutions Inc.", duration: "2020 - Present" },
          { title: "Frontend Engineer", company: "WebCrafters LLC", duration: "2018 - 2020" },
        ],
        education: [
          { degree: "Bachelor of Science in Computer Science", institution: "University of California, Berkeley", year: "2018" }
        ],
        extracted_keywords_and_skills: ["React", "TypeScript", "Frontend Engineer", "Performance Optimization", "Redux", "Next.js", "User Engagement"]
      }
    },
    {
      step: 2,
      title: "Background Check & Stylometrics",
      data: {
        background_check_queries: [
          "Alex Doe TechSolutions Inc. employment verification",
          "Alex Doe WebCrafters LLC work history",
          "University of California, Berkeley Computer Science alumni Alex Doe"
        ],
        stylometric_analysis: {
          ai_probability_score: "0.12",
          metrics: { lexical_diversity: "0.89", syntactic_complexity: "High" },
          stylometric_red_flags: []
        }
      }
    },
    {
      step: 3,
      title: "Process Validation",
      data: {
        writers_integrity_framework: {
          timeline_metadata_status: "Present",
          keystroke_dynamics_analysis: "Normal",
          blockchain_verification: "Not Found",
          timeline_inconsistencies: ["No major inconsistencies found in document creation timestamps."],
          keystroke_dynamics_deviations: ["Typing speed and rhythm are within normal human parameters."]
        }
      }
    },
    {
      step: 4,
      title: "Holistic Scoring",
      data: {
        structured_reasoning: {
          positive_points: [
            "Over 6 years of experience specializing in React and Next.js, exceeding the 5+ years requirement for professional frontend development.",
            "Proven ability to lead projects from concept to completion, demonstrated by leading the development of a customer-facing dashboard and implementing a component library.",
            "Direct experience mentoring junior engineers, which aligns perfectly with a key responsibility of the Senior Frontend Engineer role.",
            "Track record of performance optimization, including reducing page load times by 30% at WebCrafters LLC.",
            "Expertise in required technologies and tools, including React, Next.js, Redux, Jest, React Testing Library, Webpack, and Vite.",
            "Demonstrated passion for creating accessible, performant, and delightful user experiences, aligning with the job description's emphasis on user-centric design.",
            "Proficiency in TypeScript, a valuable asset for modern frontend development."
          ],
          information_gaps: [
            "While a commitment to building accessible and user-friendly interfaces is stated, specific examples or methodologies used for ensuring accessibility are not detailed.",
            "The extent of collaboration with UI/UX design and product teams, as mentioned in the job description's responsibilities, is not explicitly detailed in the candidate's documents.",
            "No explicit mention of 'architecting scalable web applications' beyond leading development, though implied by senior role and project scope."
          ]
        },
        scores: {
          technical_fit: 0.95,
          cultural_alignment: 0.90,
          authenticity_index: 0.85,
          role_alignment_score: 0.92
        },
        candidate_highlights: [
          "Led the redesign of a key customer dashboard at TechSolutions Inc., which resulted in a 20% increase in user engagement.",
          "Implemented a component library that standardized UI across the application and reduced development time by 15%.",
          "Mentored a team of 3 junior engineers, demonstrating leadership and knowledge transfer capabilities."
        ],
        cover_letter_analysis: {
          alignment_with_resume: "Highly Aligned",
          alignment_summary: "The cover letter accurately reflects and highlights the most relevant experiences and achievements detailed in the resume, particularly the 6+ years of React experience, the 20% user engagement increase, and the experience in mentoring.",
          relevance_to_role: "Highly Relevant",
          relevance_summary: "The cover letter concisely and effectively highlights the candidate's relevant experience with React and high-performance applications, directly addressing the Senior Frontend Engineer role's requirements, including leadership and mentoring aspects. It also references the company's values regarding user experience.",
          persuasiveness_score: 0.80
        }
      }
    },
    {
      step: 5,
      title: "Final Recommendation",
      data: {
        Recommendation_Category: "Verified Human",
        Key_Takeaway: "The candidate, Alex Doe, presents as a highly qualified and authentic Senior Frontend Engineer with a strong track record in React/Next.js development, leadership, and performance optimization. Their profile is well-aligned with the role requirements, supported by a high authenticity index and verified background details, making them an excellent fit for consideration.",
        Contributing_Factors: [],
        Suggested_Recruiter_Actions: [
          "Proceed with immediate interview scheduling for the Senior Frontend Engineer role.",
          "Focus interview questions on addressing the identified information gaps regarding specific accessibility methodologies and extent of collaboration with UI/UX and product teams.",
          "Explore the candidate's approach to 'architecting scalable web applications' through scenario-based questions."
        ],
        Background_Check_Findings: [
          { detail: "Bachelor of Science in Computer Science from University of California, Berkeley (2014-2018)", status: "Verified" },
          { detail: "Senior Frontend Engineer at TechSolutions Inc. (2020-Present)", status: "Verified" },
          { detail: "Frontend Engineer at WebCrafters LLC (2018-2020)", status: "Verified" },
          { detail: "Leadership in redesigning customer dashboard resulting in 20% user engagement increase at TechSolutions Inc.", status: "Verified" },
          { detail: "Implementation of component library reducing development time by 15% at TechSolutions Inc.", status: "Verified" }
        ],
        Ethical_Governance: {
          bias_index_status: "Low Risk",
          explainability: "Recommendation based on verifiable skills, experience alignment, and linguistic patterns."
        },
        Potential_and_Growth: {
          key_strengths_for_growth: [
            "Demonstrated leadership capabilities and mentorship experience, indicating potential for increased team or technical leadership roles.",
            "Track record of driving measurable improvements (e.g., user engagement, development efficiency) suggesting a capacity for impactful contributions.",
            "Expertise in modern frontend technologies positions them for continued innovation and adoption of new practices.",
            "Commitment to user experience and performance aligns with evolving industry standards, fostering continuous skill development."
          ],
          potential_impact_statement: "Alex Doe possesses the skills and leadership potential to immediately contribute to complex frontend projects, drive innovation in user-facing applications, and mentor junior team members, significantly enhancing team productivity and product quality.",
          long_term_fit_assessment: "Given the high technical fit and cultural alignment, along with a consistent career trajectory focused on modern frontend development, Alex Doe demonstrates strong potential for long-term growth and contribution within a dynamic tech environment. Their leadership and problem-solving skills suggest readiness for increased responsibility and strategic involvement."
        }
      }
    }
  ],
  groundingChunks: [
    { web: { uri: "https://www.linkedin.com/in/alexdoe", title: "Alex Doe | LinkedIn" } },
    { web: { uri: "https://www.cs.berkeley.edu/", title: "UC Berkeley EECS" } }
  ]
};


export const FileTextIcon: React.FC<{className?: string}> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
    <polyline points="14 2 14 8 20 8"></polyline>
    <line x1="16" y1="13" x2="8" y2="13"></line>
    <line x1="16" y1="17" x2="8" y2="17"></line>
    <line x1="10" y1="9" x2="8" y2="9"></line>
  </svg>
);

export const CheckCircleIcon: React.FC<{className?: string}> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
    <polyline points="22 4 12 14.01 9 11.01"></polyline>
  </svg>
);

export const AlertTriangleIcon: React.FC<{className?: string}> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
    <line x1="12" y1="9" x2="12" y2="13"></line>
    <line x1="12" y1="17" x2="12.01" y2="17"></line>
  </svg>
);

export const ShieldAlertIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
);

export const SearchIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
);

export const ClipboardIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>
);

export const BrainCircuitIcon: React.FC<{className?: string}> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 5a3 3 0 1 0-5.993.129"/><path d="M12 5a3 3 0 1 0 5.993.129"/><path d="M15 12a3 3 0 1 0-5.993.129"/><path d="M15 12a3 3 0 1 0 5.993.129"/><path d="M9 12a3 3 0 1 0-5.993.129"/><path d="M12 19a3 3 0 1 0-5.993.129"/><path d="M12 19a3 3 0 1 0 5.993.129"/><path d="M20 12h-2"/><path d="m15.46 13.84-.92 1.68"/><path d="M4 12h2"/><path d="m8.54 13.84.92 1.68"/><path d="m8.54 10.16-.92-1.68"/><path d="m15.46 10.16.92-1.68"/><path d="m12.43 17.31-.43 1.94"/><path d="m12.43 6.69-.43-1.94"/><path d="m9.41 15.53 1.18 1.18"/><path d="m13.41 8.47-1.18-1.18"/><path d="m14.59 15.53-1.18 1.18"/><path d="m10.59 8.47 1.18 1.18"/></svg>
);

export const RotateCcwIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
);

export const BookUserIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><circle cx="12" cy="10" r="2"/><path d="M12 12c-3.5 0-6 2-6 4v1"/></svg>
);

export const GaugeCircleIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M15.6 3.3a10 10 0 1 0 5.1 7.4"/><path d="M6 12h.01"/><path d="M12 12h.01"/><path d="M18 12h.01"/><path d="M12 2v2.5"/><path d="m16.5 5-2 1.3"/><path d="M20.3 9.5 18 10"/><circle cx="12" cy="12" r="2"/></svg>
);

export const ListChecksIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/></svg>
);

export const TargetIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
);

export const UploadCloudIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/></svg>
);

export const LightbulbIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M15 14c.2-1 .7-1.7 1.5-2.5C17.7 10.2 18 9 18 7.5a6 6 0 0 0-12 0c0 1.5.3 2.7 1.5 3.9.8.8 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>
);

export const ChevronDownIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m6 9 6 6 6-6"/></svg>
);

export const ShieldCheckIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
);

export const TrendingUpIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
);

export const DownloadIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
);