export const brandInfo = {
  name: 'Mahika Mangaonkar',
  tagline: 'B.Tech CSE (AI & ML) · AI Systems, Data Engineering & Full-Stack Development',
  location: 'Vadodara, Gujarat, India',
  availability: 'Open to Internships & Software Engineer Roles',
  email: 'mailto:mahimangaonkar7@gmail.com',
  emailDisplay: 'mahimangaonkar7@gmail.com',
  resumePath: '/assets/documents/Mahika_Mangaonkar_Resume.pdf',
  resumeFilename: 'Mahika_Mangaonkar_Resume.pdf',
};

export const socialLinks = {
  github: 'https://github.com/mahikaaaa12',
  linkedin: 'https://www.linkedin.com/in/mahika-mangaonkar-323036334/',
  leetcode: 'https://leetcode.com/u/Mahika20/',
  instagram: 'https://www.instagram.com/_._blue.side_._/',
  email: brandInfo.email,
  emailDisplay: brandInfo.emailDisplay,
  resumePath: brandInfo.resumePath,
  resumeFilename: brandInfo.resumeFilename,
};

export const socialProfilesList = [
  {
    id: 'github',
    label: 'GitHub',
    handle: 'github.com/mahikaaaa12',
    url: socialLinks.github,
    icon: 'github',
    external: true,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'linkedin.com/in/mahika-mangaonkar',
    url: socialLinks.linkedin,
    icon: 'linkedin',
    external: true,
  },
  {
    id: 'leetcode',
    label: 'LeetCode',
    handle: 'leetcode.com/u/Mahika20',
    url: socialLinks.leetcode,
    icon: 'code',
    external: true,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@_._blue.side_._',
    url: socialLinks.instagram,
    icon: 'instagram',
    external: true,
  },
  {
    id: 'email',
    label: 'Email',
    handle: brandInfo.emailDisplay,
    url: socialLinks.email,
    icon: 'mail',
    external: false,
  },
];
