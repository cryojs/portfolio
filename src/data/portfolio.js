export const profile = {
  name: 'Jason Sun',
  firstName: 'Jason',
  lastName: 'Sun',
  email: 'jasonsun.dev@gmail.com',
  links: {
    github: 'https://github.com/CryoJS',
    linkedin: 'https://www.linkedin.com/in/jasonsuncs/',
    dmoj: 'https://dmoj.ca/user/Vastaway',
    leetcode: 'https://leetcode.com/u/Vastaway/',
    instagram: 'https://www.instagram.com/cryojs/',
  },
}

export const education = {
  school: 'University of Waterloo',
  degree: 'Bachelor of Computer Science, Co-op',
  location: 'Waterloo, ON',
  dates: 'Expected Apr. 2030',
}

const dsaHandbook = { brand: 'github', label: 'DSA Handbook', href: 'https://github.com/cryojs/DSA-Handbook' }

// A highlight is a string, or an array mixing strings and { brand, label, href } badges.
export const experience = [
  {
    id: 'career-education-council',
    role: 'iOS Developer (High School Co-op)',
    company: 'Career Education Council',
    website: 'https://www.careereducationcouncil.ca/',
    logo: '/logos/develop-the-future-program.jpg',
    location: 'Remote',
    dates: 'Sept. 2024 to Jan. 2025',
    highlights: [
      'Built 10 iOS applications in Swift, UIKit, and SwiftUI through an Apple-supported development program, incorporating code and UX feedback from industry engineers into each release.',
      'Designed and built Stream, a SwiftUI productivity app prototype, and presented the finished application, visual presentation, and elevator pitch to a panel of industry developers and judges.',
    ],
  },
  {
    id: 'usaco-guide',
    role: 'Open Source Contributor',
    company: 'USACO Guide',
    website: 'https://usaco.guide/',
    logo: '/logos/cpinitiative.jpg',
    location: 'Remote',
    dates: 'Oct. 2024 to Dec. 2024',
    highlights: [
      'Merged 6 pull requests into the open-source USACO Guide, adding Python lessons and solutions across 5 Bronze, Silver, and Gold modules (sorting, sorted sets, graphs, bitmask DP).',
      'Wrote quizzes for 2 modules and benchmarked Python solutions against online judge time limits.',
    ],
  },
  {
    id: 'stephen-lewis',
    role: 'President, CS Club & Math Club',
    company: 'Stephen Lewis Secondary School',
    website: 'https://stephenlewis-ss.yrdsb.ca/',
    logo: '/logos/stephen-lewis.webp',
    location: 'Thornhill, ON',
    dates: 'Sept. 2023 to June 2026',
    highlights: [
      'Joined the CS Club executive team as project coordinator, then became vice president and president.',
      'Created two new sections for the CS Club, one on data structures and algorithms and one on C++, building on its beginner Python lessons and teaching dozens of students.',
      'Wrote and taught a 5-part competitive programming curriculum covering time complexity, prefix sums, data structures, recursion, and greedy algorithms.',
      ['Open-sourced the curriculum as the ', dsaHandbook, ', a presentation-style guide to competitive programming fundamentals.'],
    ],
    repo: dsaHandbook,
  },
]

// `preview` is the image shown when a project's own URL is shared.
export const projects = [
  {
    id: 'posty',
    title: 'Posty',
    summary: 'a voice-controlled delivery robot, 1st at terminal x26',
    preview: { src: '/projects/posty/video-poster.jpg', width: 1920, height: 1080, alt: 'Posty landing page' },
    dates: 'Nov. 2026',
    context: { icon: 'trophy', prefix: '1st at', label: 'Terminal X26', href: 'https://events.cantutor.ai/results' },
    description: 'A voice-controlled delivery robot that maps a building with lidar and drives itself to any room, with a live 3D control room in the browser.',
    role: { size: 8, part: 'I wrote the ROS 2 bridge to the motor controller and built the 3D control room.' },
    tech: ['ROS 2', 'Python', 'React', 'TypeScript', 'Three.js', 'VoiceOS'],
    github: 'https://github.com/CryoJS/posty',
    live: 'https://postybot.app/',
    media: {
      image: '/projects/posty/control-room.webp',
      width: 1600,
      height: 1000,
      alt: 'Posty control room showing a 3D floor map with live lidar, the planned route, camera feed and delivery controls',
      position: 'center',
      video: '/projects/posty/demo.mp4',
      gallery: [
        {
          type: 'video',
          src: '/projects/posty/demo.mp4',
          poster: '/projects/posty/video-poster.jpg',
          alt: 'Posty demo: asking Posty by voice to deliver to a room while the control room shows its route and lidar',
        },
        {
          type: 'video',
          src: '/projects/posty/delivery.mp4',
          poster: '/projects/posty/delivery-poster.jpg',
          caption: 'delivering drinks irl',
          alt: 'The real Posty driving down a hallway to deliver a tray of drinks to a teammate',
        },
        {
          type: 'image',
          src: '/projects/posty/landing.webp',
          caption: 'paper-cutout landing page',
          alt: 'Posty landing page: a paper-cutout Paris with the Eiffel Tower and delivery robots at a crossroads',
        },
        {
          type: 'image',
          src: '/projects/posty/control-room.webp',
          caption: 'live lidar, route & voice',
          alt: 'Posty control room showing a 3D floor map with live lidar, the planned route, camera feed and delivery controls',
        },
        {
          type: 'image',
          src: '/projects/posty/lidar-map.webp',
          caption: 'lidar map of the building',
          alt: 'Occupancy grid of a building floor mapped by the robot with SLAM',
        },
        {
          type: 'image',
          src: '/projects/posty/team-coding.webp',
          caption: 'hacking with the team',
          alt: 'Jason at the hackathon with the Posty control room open on his laptop while teammates work behind him',
        },
        {
          type: 'image',
          src: '/projects/posty/first-place.webp',
          caption: '1st place at terminal x26',
          alt: 'The Posty team on stage holding the Terminal X26 first place cheque for $6,000',
        },
      ],
    },
  },
  {
    id: 'friction',
    title: 'Friction',
    summary: 'ai qa for live websites, browserbase finalist at hack the north',
    preview: { src: '/projects/friction/video-poster.jpg', width: 1920, height: 1080, alt: 'Friction home page' },
    dates: 'Sept. 2026',
    // Optional: where or why a project was made, shown beside its dates.
    context: { prefix: 'Browserbase finalist at', label: 'Hack the North 2026', href: 'https://hackthenorth.com/' },
    description: 'An AI-powered QA control room that tests live websites, surfaces UX friction, verifies fixes, and creates pull requests.',
    role: { size: 4, part: 'I led the React control room and built the scan flow and live path view.' },
    tech: ['React', 'TypeScript', 'Browserbase', 'OpenAI API', 'React Flow'],
    github: 'https://github.com/CryoJS/friction',
    live: 'https://friction-d95.pages.dev/',
    media: {
      image: '/projects/friction/cover.webp',
      width: 2190,
      height: 1457,
      alt: 'Friction Paths view showing site routes, assigned agents, and scan results',
      position: 'center',
      video: '/projects/friction/Friction - Demo for HTN 2026.webm',
      gallery: [
        {
          type: 'video',
          src: '/projects/friction/Friction - Demo for HTN 2026.webm',
          poster: '/projects/friction/video-poster.jpg',
          alt: 'Friction demo showing an AI website quality scan',
        },
        {
          type: 'image',
          src: '/projects/friction/cover.webp',
          caption: 'live routes & agent activity',
          alt: 'Friction Paths view showing site routes, assigned agents, and scan results',
        },
        {
          type: 'image',
          src: '/projects/friction/friction1.webp',
          caption: 'start a scan & connect a repository',
          alt: 'Friction project scan workspace',
        },
        {
          type: 'image',
          src: '/projects/friction/friction2.webp',
          caption: 'task results & findings',
          alt: 'Friction task graph showing completed and failed tasks with issue severity',
        },
        {
          type: 'image',
          src: '/projects/friction/friction3.webp',
          caption: 'site paths & assigned agents',
          alt: 'Friction project findings view',
        },
        {
          type: 'image',
          src: '/projects/friction/friction4.webp',
          caption: 'page annotations & UX issues',
          alt: 'Friction project issue review view',
        },
        {
          type: 'image',
          src: '/projects/friction/friction5.png',
          caption: 'scan results by severity',
          alt: 'Friction scan results with task counts and issues grouped by severity',
        },
        {
          type: 'image',
          src: '/projects/friction/friction-howitworks.webp',
          caption: 'from website scan to fixes',
          alt: 'Diagram showing how Friction turns website scans into fixes',
        },
        {
          type: 'image',
          src: '/projects/friction/friction-architecture.webp',
          caption: 'system architecture',
          alt: 'Friction system architecture diagram',
        },
      ],
    },
  },
  {
    id: 'tidebreak',
    title: 'Tidebreak',
    summary: 'a 2d platformer with hand-written physics',
    preview: { src: '/projects/tidebreak/video-poster.jpg', width: 1280, height: 800, alt: 'Tidebreak gameplay' },
    dates: 'Apr. 2026 to July 2026',
    context: { icon: 'scratch', prefix: 'built from scratch on', label: 'MonoGame' },
    description: 'A 2D platformer with hand-written physics for wall jumps, slides, ziplines, and swimming, plus water that spreads by flood fill. The in-game level editor has save, load, and undo/redo, all running on my own stack, queue, BST, and merge sort.',
    tech: ['C#', 'MonoGame', 'Gum UI'],
    github: 'https://github.com/CryoJS/tidebreak',
    fullVideo: 'https://youtu.be/nmO3E6TPRrE',
    media: {
      variant: 'tidebreak',
      gameplay: '/projects/tidebreak/tidebreak-gameplay-sliding.png',
      width: 1780,
      height: 1017,
      editor: '/projects/tidebreak/tidebreak-mapeditor.png',
      alt: 'Tidebreak gameplay and in-game level editor',
      gallery: [
        {
          type: 'video',
          src: '/projects/tidebreak/tidebreak-demo.mp4',
          poster: '/projects/tidebreak/video-poster.jpg',
          alt: 'Tidebreak demo: building a level in the map editor, then clearing levels from easy to hard',
        },
        {
          type: 'image',
          src: '/projects/tidebreak/tidebreak-gameplay-sliding.png',
          caption: 'sliding through tranquil forest',
          alt: 'Tidebreak platformer gameplay showing a slide through a level',
        },
        {
          type: 'image',
          src: '/projects/tidebreak/tidebreak-walljump.png',
          caption: 'wall-jump gameplay',
          alt: 'Tidebreak platformer wall-jump gameplay',
        },
        {
          type: 'image',
          src: '/projects/tidebreak/tidebreak-mapselection.webp',
          caption: 'choose a level',
          alt: 'Tidebreak level selection screen',
        },
        {
          type: 'image',
          src: '/projects/tidebreak/tidebreak-mapeditor.png',
          caption: 'build a level in the map editor',
          alt: 'Tidebreak in-game level editor',
        },
      ],
    },
  },
]

// Smaller builds, listed compactly beneath the main spreads.
export const smallProjects = [
  {
    id: 'readify',
    title: 'Readify',
    preview: { src: '/projects/readify/video-poster.jpg', width: 1280, height: 720, alt: 'Readify browser extension' },
    dates: 'Sept. 2026 to Oct. 2026',
    description: 'A cross-browser accessibility extension that personalizes typography and uses AI to explain and answer questions about webpages.',
    tech: ['WXT', 'React', 'TypeScript', 'Gemini API', 'Groq API', 'xAI API'],
    github: 'https://github.com/CryoJS/readify',
    storeLinks: [
      { label: 'Chrome', href: 'https://chromewebstore.google.com/detail/readify/cpdfcocmpacdfogkbgjggdokppbffafb' },
      { label: 'Firefox', href: 'https://addons.mozilla.org/en-CA/firefox/addon/readify-web/' },
    ],
    image: { src: '/projects/readify/wiki-ask-ai.webp', alt: 'Readify browser extension answering a question about a webpage' },
  },
  {
    id: 'refrain',
    title: 'Refrain',
    preview: { src: '/projects/refrain/refrain-timer.png', width: 1626, height: 714, alt: 'Refrain focus timer' },
    dates: 'July 2026 to Sept. 2026',
    description: 'A customizable Pomodoro workspace with accurate background timers, reorderable tasks, notes, and live activity visualizations.',
    tech: ['Next.js', 'React', 'TypeScript', 'dnd-kit', 'Recharts'],
    github: 'https://github.com/CryoJS/refrain',
    live: 'https://refrain-timer.vercel.app/',
    image: { src: '/projects/refrain/refrain-timer.webp', alt: 'Refrain focus timer beside a task list' },
  },
]
