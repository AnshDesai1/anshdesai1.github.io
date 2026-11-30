// Edit this file, then run `node generate.mjs` to update every page.
export const profile = {
  name: 'Ansh Desai',
  role: 'Undergraduate / Applied Mathematics',
  affiliation: 'University of Chicago',
  affiliationUrl: 'https://www.uchicago.edu/',
  email: 'ansh@uchicago.edu',
  scholar: 'https://scholar.google.com/citations?user=xFwnuZIAAAAJ&hl=en',
  linkedin: 'https://www.linkedin.com/in/desaivansh/',
  github: 'https://github.com/AnshDesai1',
  cv: 'assets/cv_anshdesai.pdf',
};

export const bio = [
  'I’m an undergraduate studying Applied Mathematics at the University of Chicago. I’m interested in partial differential equations, scientific machine learning, numerical analysis, and inverse problems, with a particular focus on waves and scattering.',
  'I work with Professor Peter Monk at the University of Delaware on nonlinear wave scattering and inverse problems, and with Professor Guillaume Bal at UChicago on wave propagation in random media. Previously, I spent summers at Caltech with Professor Anima Anandkumar and at Carnegie Mellon with Professor Matthew Rosenzweig.',
];

export const publications = [
  {year: 2026, title: 'A Neural Network-Enhanced Born Approximation for Inverse Scattering', authors: 'A. Desai, J. Ma, T. Lähivaara, P. Monk', venue: 'SIAM Journal on Imaging Sciences', detail: '2026', url: 'https://epubs.siam.org/doi/10.1137/25M174499X', links: [['Paper', 'https://epubs.siam.org/doi/10.1137/25M174499X']]},
  {year: 2026, title: 'Analysis of a Conforming Finite Element Method for Second-Harmonic Generation Scattering', authors: 'A. Desai, P. Monk', venue: 'To appear in Journal of Computational and Applied Mathematics', detail: '2026', url: 'https://arxiv.org/abs/2608.14300', links: [['arXiv', 'https://arxiv.org/abs/2608.14300']]},
  {year: 2026, title: 'A Jump-Modified Wasserstein Gradient Flow for Maximum Mean Discrepancy with Energy Kernels', authors: 'A. Desai, J. Liu, S. Roplekar, M. Rosenzweig', venue: 'Preprint', detail: '2026', url: 'https://arxiv.org/abs/2610.29007', links: [['arXiv', 'https://arxiv.org/abs/2610.29007']]},
  {year: 2026, title: 'Neural Network Enhancement of the Born Approximation', authors: 'J. Ma, A. Desai, T. Lähivaara, P. Monk', venue: 'Preprint · Invited chapter in preparation for Further Adventures in Contemporary Electromagnetic Theory', detail: 'Springer, 2027', url: 'https://arxiv.org/abs/2610.32764', links: [['arXiv', 'https://arxiv.org/abs/2610.32764']]},
  {year: 2025, title: 'Learning Dissipative Subgrid Physics in Relativistic Hydrodynamics with Neural Operators', authors: 'A. Desai, V. Duruisseaux, C. Wang, H. Wang, E. Most, A. Anandkumar', venue: 'Machine Learning and the Physical Sciences Workshop, NeurIPS', detail: '2025', links: []},
];

export const ongoing = [
  {year: 2026, title: 'Analysis of a Finite Element Method for Maxwell’s Equations with Second-Harmonic Generation', authors: 'A. Desai, P. Monk', venue: 'Manuscript in progress', detail: '2026', links: []},
  {year: 2026, title: 'A Two-Wave Uniqueness Theorem for Sound-Soft Inverse Scattering', authors: 'A. Desai, J. Ma, P. Monk', venue: 'Manuscript in progress', detail: '2026', links: []},
];

export const news = [
  {year: 2026, date: '2026', text: 'Our paper “A Neural Network-Enhanced Born Approximation for Inverse Scattering” was published in SIAM Journal on Imaging Sciences.', url: 'https://epubs.siam.org/doi/10.1137/25M174499X', linkText: 'A Neural Network-Enhanced Born Approximation for Inverse Scattering'},
  {year: 2026, date: 'Oct 2026', text: 'New preprint: “A Jump-Modified Wasserstein Gradient Flow for Maximum Mean Discrepancy with Energy Kernels.”', url: 'https://arxiv.org/abs/2610.29007', linkText: 'A Jump-Modified Wasserstein Gradient Flow for Maximum Mean Discrepancy with Energy Kernels'},
  {year: 2026, date: 'Aug 2026', text: 'Completed the SUAMI REU at Carnegie Mellon University, working with Professor Matthew Rosenzweig on Wasserstein gradient flows and sampling.'},
  {year: 2026, date: 'Jan 2026', text: 'Started working with Professor Guillaume Bal at UChicago on wave propagation in random media.'},
  {year: 2025, date: '2025', text: 'Our work on neural operators for dissipative subgrid physics was accepted to the Machine Learning and the Physical Sciences Workshop at NeurIPS.'},
  {year: 2025, date: 'Sep 2025', text: 'Completed a SURF research project at Caltech with Professor Anima Anandkumar on relativistic hydrodynamics and neural operators.'},
  {year: 2025, date: '2025', text: 'Transferred from the University of Delaware to the University of Chicago to study Applied Mathematics.'},
  {year: 2024, date: 'Summer 2024', text: 'Participated in the REU in Mathematical Analysis and Applications at the University of Michigan-Dearborn with Professor Aditya Viswanathan.'},
];

export const honors = [
  ['2023–2027', 'Delaware Higher Education Office Scholarships'],
  ['2023–2027', 'John B. Lynch Scholarship'],
  ['2023–2027', 'Siemens Foundation Scholarship'],
  ['2023–2025', 'New Castle County Scholarship'],
  ['2023–2025', 'Trustees Scholarship, University of Delaware'],
  ['2023–2024', 'Delaware Community Foundation Scholarships'],
];

export const experience = [
  ['Jan 2026–present', 'University of Chicago', 'Undergraduate Researcher · Professor Guillaume Bal', 'Wave propagation in random media, Gaussian beam approximations, and error estimates for transmitted fields.'],
  ['Mar 2024–present', 'University of Delaware', 'Undergraduate Researcher · Professor Peter Monk', 'Finite element analysis for second-harmonic generation and neural network corrections to the Born approximation for inverse scattering.'],
  ['May–Aug 2026', 'Carnegie Mellon University', 'SUAMI REU · Professor Matthew Rosenzweig', 'Jump-modified Wasserstein gradient flows for sampling, well-posedness, convergence, and particle-to-continuum error estimates.'],
  ['May–Sep 2025', 'California Institute of Technology', 'SURF · Professor Anima Anandkumar', 'Neural operators for dissipative subgrid stresses in relativistic hydrodynamics, integrated into an IMEX finite-volume solver.'],
  ['May–Aug 2024', 'University of Michigan-Dearborn', 'REU · Professor Aditya Viswanathan', 'Gaussian blur recovery using edge-detection kernels, with exponential convergence guarantees.'],
];
