// Single place to edit the site's name, contact details, numbers and programmes.
// Rebrand the template for another school or client by changing this file only.

export default {
  name: 'GenZ Uni',
  fullName: 'GenZ UniTech',
  tagline: 'Step into the future of technology with us',

  contact: {
    phone: '0257806489',
    email: 'nathandjabah478@gmail.com'
  },

  admissions: {
    opens: 'January 15th',
    closes: 'February 15th'
  },

  // Used on the home page and the About page
  stats: [
    { value: '5K+', label: 'Students' },
    { value: '30+', label: 'Programmes' },
    { value: '100+', label: 'Lecturers' },
    { value: '15+', label: 'Years of Excellence' }
  ],

  // Replace the '#' links with your real social media pages
  socials: [
    { label: 'Facebook', short: 'FB', url: '#' },
    { label: 'Instagram', short: 'IG', url: '#' },
    { label: 'LinkedIn', short: 'IN', url: '#' }
  ],

  whyChooseUs: [
    'Practical Learning',
    'Modern Facilities',
    'Modern Technology Education',
    'Experienced Lecturers'
  ],

  // Cards shown on the home page
  featured: [
    { title: 'Business', text: 'Develop leadership and management skills.' },
    { title: 'Technology', text: 'Explore innovation and digital technology.' },
    { title: 'Engineering', text: "Build solutions for tomorrow's challenges." }
  ],

  // Used by the Programmes page AND the application form dropdowns
  programmes: [
    {
      name: 'Media Programmes',
      icon: '🎬',
      description: 'Explore creativity through modern media production and digital arts.',
      courses: [
        { name: 'Music Production', modules: ['DJing', 'Beat Production', 'Sampling'] },
        {
          name: 'Picture Arts',
          modules: [
            'Graphic Design',
            'Photography',
            'Videography & Video Editing',
            'Film Making & Content Creation',
            'Cartoon Science'
          ]
        }
      ]
    },
    {
      name: 'IT Programmes',
      icon: '💻',
      description: 'Develop technical knowledge and digital skills for the modern world.',
      courses: [
        {
          name: 'Computer Science',
          modules: ['Web Development & App Development', 'Digital Marketing', 'Computer Security']
        },
        { name: 'Hacking', modules: ['Network Security', 'White Hacking', 'Encryption & Decryption'] },
        { name: 'Basic IT', modules: ['Social Media Management', 'Computer Basics'] }
      ]
    }
  ],

  studyOptions: ['Full-time', 'Part-time']
};
