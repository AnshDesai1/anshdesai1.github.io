// Edit the entries below, then run `node generate.mjs` to rebuild the site.
export const profile = {
  name: 'Ansh Desai',
  email: 'ansh@uchicago.edu',
  links: [
    { label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=xFwnuZIAAAAJ&hl=en' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/desaivansh/' },
    { label: 'GitHub', href: 'https://github.com/AnshDesai1' },
    { label: 'CV', href: './assets/cv_anshdesai.pdf' },
  ],
  bio: [
    `I’m a final-year undergraduate studying applied mathematics at the University of Chicago. I currently work with <a href="https://www.stat.uchicago.edu/~guillaumebal/">Guillaume Bal</a> on wave propagation in random media and with <a href="https://sites.udel.edu/monk/">Peter Monk</a> on finite element methods and inverse problems.`,
    `In summer 2026, I worked with <a href="https://matthewrosenzweigwork-max.github.io/">Matthew Rosenzweig</a> through <a href="https://www.cmu.edu/math/undergrad/suami/2026/index.html">Carnegie Mellon’s SUAMI REU</a>. In summer 2025, I was a research intern in <a href="https://tensorlab.cms.caltech.edu/users/anima/">Anima Anandkumar’s AI+Science Lab</a> at Caltech. In summer 2024, I worked with <a href="https://www-personal.umd.umich.edu/~adityavv/">Aditya Viswanathan</a> through the <a href="https://sites.google.com/a/umich.edu/math-reu/reu-2024">UMichigan–Dearborn Math REU</a>.`,
  ],
};

export const news = [
  {
    date: 'Jan 2027',
    text: `I’ll attend the <a href="https://icerm.brown.edu/program/topical_workshop/tw-27-mam">ICERM workshop on Mathematical Analysis and Modeling of Maxwell’s Equations in Complex Media</a> in Providence, January 4–8.`,
  },
  {
    date: 'Dec 2026',
    text: `Our <a href="https://doi.org/10.1016/j.cam.2026.118353">paper on second-harmonic generation</a> was just published in the <em>Journal of Computational and Applied Mathematics</em>.`,
  },
];

export const publications = [
  {
    title: 'Analysis of a Nédélec Finite Element Method for Maxwell’s Equations with Second-Harmonic Generation',
    authors: 'Ansh Desai and Peter Monk',
    arxiv: '2612.06595',
  },
  {
    title: 'Analysis of a Conforming Finite Element Method for Second-Harmonic Generation Scattering',
    authors: 'Ansh Desai and Peter Monk',
    venue: 'Journal of Computational and Applied Mathematics 496 (2027), 118353',
    paperUrl: 'https://doi.org/10.1016/j.cam.2026.118353',
    arxiv: '2608.14300',
  },
  {
    title: 'A Jump-Modified Wasserstein Gradient Flow for Maximum Mean Discrepancy with Energy Kernels',
    authors: 'Ansh Desai, Jason Liu, Srujan Roplekar, and Matthew Rosenzweig',
    arxiv: '2610.29007',
  },
  {
    title: 'Born approximation guided neural networks for inverse scattering',
    authors: 'Jonathan Ma, Ansh Desai, Timo Lähivaara, and Peter Monk',
    arxiv: '2610.32764',
  },
  {
    title: 'A Neural Network–Enhanced Born Approximation for Inverse Scattering',
    authors: 'Ansh Desai, Jonathan Ma, Timo Lähivaara, and Peter Monk',
    venue: 'SIAM Journal on Imaging Sciences 19 (2026), 302–326',
    paperUrl: 'https://doi.org/10.1137/25M174499X',
    arxiv: '2503.01596',
  },
];

export const teaching = [
  { course: 'Analysis in Rn II', role: 'Teaching Assistant', dates: 'January 2026 – Current' },
  { course: 'Analysis in Rn I', role: 'Teaching Assistant', dates: 'September 2026 – December 2026' },
  { course: 'UChicago DRP PDE Reading Group', role: 'Mentor', dates: 'January 2026 – March 2026' },
  { course: 'Honors Analysis in Rn II', role: 'Grader', dates: 'January 2026 – March 2026' },
  { course: 'Analysis in Rn II', role: 'Grader', dates: 'September 2025 – December 2025' },
];

export const lectureNotes = [
  {
    school: 'UChicago',
    courses: [
      {
        title: 'Linear and Nonlinear Wave Equations',
        code: 'MATH 37906',
        instructor: 'Carlos Kenig',
        term: 'Fall 2026',
        pdf: 'waves.pdf',
      },
      {
        title: 'Introduction to Spectral and Scattering Theory',
        code: 'CAAM 31215',
        instructor: 'Guillaume Bal',
        term: 'Spring 2026',
        pdf: 'caam31215.pdf',
      },
      {
        title: 'Statistical Optimal Transport',
        code: 'STAT 41561',
        instructor: 'Promit Ghosal',
        term: 'Spring 2026',
        pdf: 'stat41561.pdf',
        finalPresentation: 'stat41561-presentation.pdf',
      },
      {
        title: 'Seminar in Matrix Analysis',
        code: 'STAT 40960',
        instructor: 'Lek-Heng Lim',
        term: 'Spring 2026',
        pdf: 'stat40960.pdf',
        finalPaper: 'det.pdf',
      },
      {
        title: 'Fast Algorithms',
        code: 'CAAM 31190',
        instructor: 'Jeremy Hoskins',
        term: 'Winter 2026',
        pdf: null,
      },
      {
        title: 'Integral Equation Methods for PDEs',
        code: 'CAAM 31110',
        instructor: 'Tristan Goodwill',
        term: 'Winter 2026',
        pdf: 'caam31110.pdf',
        finalPaper: 'aaa.pdf',
      },
      {
        title: 'Functional Analysis',
        code: 'MATH 31300',
        instructor: 'Luis Silvestre',
        term: 'Winter 2026',
        pdf: 'functional.pdf',
        underConstruction: true,
      },
      {
        title: 'Graduate Analysis I',
        code: 'MATH 31200',
        instructor: 'Yu Deng',
        term: 'Fall 2026',
        pdf: null,
      },
      {
        title: 'Linear and Semilinear Schrödinger Evolutions I',
        code: 'MATH 37904',
        instructor: 'Carlos Kenig',
        term: 'Fall 2026',
        pdf: null,
      },
      {
        title: 'Linear and Semilinear Schrödinger Evolutions',
        code: 'MATH 37904',
        instructor: 'Carlos Kenig',
        term: 'Fall 2025',
        pdf: 'schrodinger.pdf',
      },
      {
        title: 'Group Theory',
        code: 'MATH 25700',
        instructor: 'Oron Propp',
        term: 'Fall 2025',
        pdf: 'math25700.pdf',
      },
    ],
  },
  {
    school: 'UDelaware',
    courses: [
      {
        title: 'Mathematical Data Science',
        code: 'MATH 637',
        instructor: 'Ke Chen',
        term: 'Spring 2025',
        pdf: 'math637.pdf',
      },
      {
        title: 'Quantum Algorithms',
        code: 'CISC 820',
        instructor: 'Ilya Safro',
        term: 'Spring 2025',
        pdf: 'cisc820.pdf',
        finalPresentation: 'qsvt.pdf',
      },
      {
        title: 'Graph Theory',
        code: 'MATH 315',
        instructor: 'Novi Bong',
        term: 'Spring 2025',
        pdf: 'math315.pdf',
      },
      {
        title: 'Numerical Discretization',
        code: 'MATH 611',
        instructor: 'Constantin Bacuta',
        term: 'Spring 2025',
        pdf: null,
        showWithoutPdf: true,
      },
      {
        title: 'Finite Element Methods',
        code: 'MATH 838',
        instructor: 'Constantin Bacuta',
        term: 'Spring 2025',
        pdf: null,
        showWithoutPdf: true,
      },
      {
        title: 'Fundamentals of Real Analysis',
        code: 'MATH 600',
        instructor: 'Mark Gockenbach',
        term: 'Fall 2024',
        pdf: 'math600.pdf',
      },
      {
        title: 'Numerical Analysis and Optimization',
        code: 'MATH 612',
        instructor: 'Mark Gockenbach',
        term: 'Spring 2024',
        pdf: 'math612.pdf',
      },
      {
        title: 'Optimization for Machine Learning',
        code: 'MATH 829',
        instructor: 'Peter Monk',
        term: 'Spring 2024',
        pdf: 'math829.pdf',
        finalPresentation: 'math829-presentation.pdf',
      },
    ],
  },
];

export const resources = {
  intro: 'I have found many of the following resources to be helpful throughout my undergraduate career.',
  links: [
    {
      label: 'Math REU List',
      href: 'https://sites.google.com/view/mathreu',
      caption: 'A spreadsheet of summer math research programs by Steve Butler.',
    },
    {
      label: 'LaTeX Usage Guide',
      href: 'https://www.read.seas.harvard.edu/~kohler/latex.html',
      caption: 'By Eddie Kohler.',
    },
    {
      label: 'CS PhD Statements of Purpose',
      href: 'https://cs-sop.notion.site/CS-PhD-Statements-of-Purpose-df39955313834889b7ac5411c37b958d',
      caption: 'Database of CS SoPs by Zhaofeng Wu, Alexis Ross, and Shannon Shen.',
    },
    {
      label: 'Caltech’s FUTURE Ignited',
      href: 'https://sfp.caltech.edu/graduate-recruitment/future-ignited/resources',
      caption: 'Graduate school and fellowship application advice.',
    },
  ],
};
