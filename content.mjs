// Edit the entries below, then run `node generate.mjs` to rebuild the homepage.
export const profile = {
  name: 'Ansh Desai',
  links: [
    { label: 'Email', href: 'mailto:ansh@uchicago.edu' },
    { label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=xFwnuZIAAAAJ&hl=en' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/desaivansh/' },
    { label: 'GitHub', href: 'https://github.com/AnshDesai1' },
    { label: 'CV', href: './assets/cv_anshdesai.pdf' },
  ],
  bio: [
    `I’m a final-year undergraduate studying applied mathematics at the University of Chicago. I currently work with <a href="https://stat.uchicago.edu/people/profile/guillaume-bal/">Guillaume Bal</a> on wave propagation in random media and with <a href="https://www.udel.edu/faculty-staff/experts/peter-monk/">Peter Monk</a> on finite element methods and inverse problems.`,
    `In summer 2026, I worked with <a href="https://www.cmu.edu/math/people/faculty/rosenzweig.html">Matthew Rosenzweig</a> through <a href="https://www.cmu.edu/math/undergrad/suami/2026/index.html">Carnegie Mellon’s SUAMI REU</a>. In summer 2025, I was a research intern in <a href="https://www.cms.caltech.edu/people/anima">Anima Anandkumar</a>’s <a href="https://tensorlab.cms.caltech.edu/users/anima/">AI + Science Lab</a> at Caltech. In summer 2024, I worked with <a href="https://umdearborn.edu/people-um-dearborn/aditya-viswanathan">Aditya Viswanathan</a> at the <a href="https://sites.google.com/a/umich.edu/math-reu/reu-2024">University of Michigan–Dearborn REU in Mathematical Analysis and Applications</a>.`,
  ],
};

export const news = [
  {
    date: 'Dec 2026',
    text: `Our <a href="https://doi.org/10.1016/j.cam.2026.118353">paper on second-harmonic generation</a> was just published in the <em>Journal of Computational and Applied Mathematics</em>.`,
  },
  {
    date: 'Jan 2027',
    text: `I’ll attend the <a href="https://icerm.brown.edu/program/topical_workshop/tw-27-mam">ICERM workshop on Mathematical Analysis and Modeling of Maxwell’s Equations in Complex Media</a> in Providence, January 4–8.`,
  },
];

export const publications = [
  {
    title: 'Analysis of a Nédélec Finite Element Method for Maxwell’s Equations with Second-Harmonic Generation',
    authors: 'Ansh Desai and Peter Monk',
    venue: 'arXiv:2612.06595 (2026)',
    href: 'https://arxiv.org/abs/2612.06595',
  },
  {
    title: 'Analysis of a Conforming Finite Element Method for Second-Harmonic Generation Scattering',
    authors: 'Ansh Desai and Peter Monk',
    venue: 'Journal of Computational and Applied Mathematics 496 (2027), 118353',
    href: 'https://doi.org/10.1016/j.cam.2026.118353',
  },
  {
    title: 'Born approximation guided neural networks for inverse scattering',
    authors: 'Jonathan Ma, Ansh Desai, Timo Lähivaara, and Peter Monk',
    venue: 'arXiv:2610.32764 (2026)',
    href: 'https://arxiv.org/abs/2610.32764',
  },
  {
    title: 'A Neural Network–Enhanced Born Approximation for Inverse Scattering',
    authors: 'Ansh Desai, Jonathan Ma, Timo Lähivaara, and Peter Monk',
    venue: 'SIAM Journal on Imaging Sciences 19 (2026), 302–326',
    href: 'https://doi.org/10.1137/25M174499X',
  },
  {
    title: 'A Jump-Modified Wasserstein Gradient Flow for Maximum Mean Discrepancy with Energy Kernels',
    authors: 'Ansh Desai, Jason Liu, Srujan Roplekar, and Matthew Rosenzweig',
    venue: 'arXiv:2610.29007 (2026)',
    href: 'https://arxiv.org/abs/2610.29007',
  },
];
