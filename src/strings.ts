/** A line of achievements.txt: a link to the badge once it is earned. */
type Achievement = { title: string; href?: string; inProgress?: boolean }

export const strings = {
  boot: {
    name: 'ruslan.murha',
    tagline: 'Portfolio · Warsaw, Poland',
    emblem: 'A crouching minotaur with long horns',
    /** shown under the emblem: they spread apart while the boot runs */
    areasLabel: 'what I do',
    areas: [
      { glyph: '守', label: 'Defend' },
      { glyph: '築', label: 'Build' },
      { glyph: '雲', label: 'Cloud' },
    ],
    booting: 'booting…',
    ready: 'ready',
    progressLabel: 'boot progress',
    playsOnce: 'plays once, next visits open straight to projects',
    pressAnyKey: 'Press any key to boot',
    /** on a touch screen, where there are no keys */
    tapToBoot: 'Tap to boot',
    log: [
      { label: 'profile', status: 'OK' },
      { label: 'role: DevSecOps, CS student at PJATK', status: 'OK' },
      // {projects}: the number of folders in content/projects
      { label: 'mounting /projects', status: '{projects} found' },
      { label: 'loading stack: aws docker linux python java', status: 'OK' },
    ],
  },
  /** Not shown yet: kept for the skills command the terminal gets later. */
  skills: {
    title: 'what I work with',
    areas: [
      [
        'Security',
        'OWASP Top 10, HTTP security headers, TLS certificates, password hashing and cryptography basics',
      ],
      [
        'Networking',
        'TCP/IP, UDP, DNS, HTTP and HTTPS, sockets, Wireshark, nmap',
      ],
      [
        'Cloud and DevOps',
        'AWS (IAM, security groups, VPC), Docker, GitHub Actions, Linux, Git',
      ],
      ['Languages', 'Python, Java, SQL, Bash'],
    ],
  },
  projects: {
    /** the explorer's title bar, upper-cased like every title */
    title: 'C:\\projects',
    label: 'projects',
    columns: { name: 'name', type: 'type', year: 'year' },
    /** a project without tags */
    noType: '—',
    /** an unfinished project: in the type column, with no year yet */
    inProgress: 'in progress',
    noYear: '—',
    hint: 'double-click to open · arrows + enter work too',
  },
  /** the project card, one project at a time */
  project: {
    /** after the slug in the title bar: minibank — case */
    titleSuffix: '— case',
    cover: 'cover of',
    facts: { role: 'role', stack: 'stack', year: 'year' },
    stackSeparator: ' · ',
    notFound: 'no such project:',
    openExplorer: 'open C:\\projects',
    pager: 'other projects',
    prev: '← prev',
    prevLabel: 'previous project',
    next: 'next →',
    nextLabel: 'next project',
    openFullCase: 'open full case',
    backToCard: 'back to card',
    loadingCase: 'loading the case…',
    live: 'live',
    repo: 'repo',
    inProgress: 'in progress',
  },
  /** the statistics window: a project's git history drawn as points */
  stats: {
    /** after the slug in the title bar: murha-me — statistics */
    titleSuffix: '— statistics',
    /** the button on the project card */
    open: 'statistics',
    prompt: '$ signal',
    /** after the prompt: $ signal --view clock */
    viewFlag: '--view',
    /** the row of view buttons under the picture */
    viewsLabel: 'views: ← → or 1–4',
    loading: 'reading the git log…',
    missing: 'no statistics for',
    added: 'added',
    removed: 'removed',
    /** what each view shows, on the right above the picture */
    views: {
      clock: { label: 'clock', caption: 'commits by hour of day' },
      timeline: { label: 'timeline', caption: 'activity over time' },
      modules: { label: 'modules', caption: 'lines by folder' },
      lanes: { label: 'lanes', caption: 'file types over time' },
    },
  },
  /** the demo window: a project running inside the site */
  demo: {
    /** after the slug in the title bar: lod-qaoa — demo */
    titleSuffix: '— demo',
    /** the button on the project card */
    open: 'run demo',
    loading: 'starting the demo…',
    unavailable: 'demo unavailable',
    /** why, under demo unavailable */
    reasons: {
      none: 'this project has no live demo',
      unknown: 'this kind of demo cannot run here',
      crashed: 'the demo stopped with an error',
      missing: 'its files are not on this server',
      broken: 'the recording could not be read',
    },
    /** the iframe a web demo runs in, for screen readers */
    frameTitle: 'live demo of',
    /** the video of a project that cannot run in a browser */
    videoLabel: 'recording of',
    /** a recorded terminal session */
    castLabel: 'recorded terminal session',
    play: 'play',
    pause: 'pause',
    replay: 'replay',
    /** a gallery picture without a caption: screenshot 2 */
    screenshot: 'screenshot',
    galleryPager: 'pictures',
    prevPicture: 'previous picture',
    nextPicture: 'next picture',
  },
  /** /list: the whole site as one plain page */
  list: {
    navLabel: 'sections',
    desktop: 'desktop version',
    backToDesktop: '← back to the desktop version',
    about: 'about',
    now: 'now',
    projects: 'projects',
    experience: 'experience',
    achievements: 'achievements',
    contact: 'contact',
    cv: 'cv.pdf',
    inProgress: 'in progress',
    /** the first thing Tab reaches on the desktop */
    skipLink: 'skip to the plain list',
    /** under a project on its own page, without JavaScript */
    allProjects: '← all projects',
  },
  /** the 404 page: an address the site does not have */
  notFound: {
    title: 'Bad command or file name',
    explain:
      'There is nothing at this address. It may have moved, or the link has a typo.',
    waysBack: 'ways back',
    desktop: 'open the desktop',
    list: 'see every project',
    pageTitle: '404 · murha.me',
  },
  /** the cv.pdf window and the C key */
  cv: {
    title: 'cv.pdf',
    loading: 'opening cv.pdf…',
    download: 'download',
    downloadLabel: 'download cv.pdf',
    newTab: 'open in a new tab',
    /** what the downloaded file is called */
    fileName: 'ruslan-murha-cv.pdf',
    missing: 'cv.pdf is not on this server yet',
    askInstead: 'write to me and I will send it: see contact',
  },
  /** the experience/ window: work and education, newest first */
  experience: {
    label: 'experience, newest first',
    kinds: {
      work: 'work',
      education: 'education',
      volunteering: 'volunteering',
    },
  },
  /** the system.info window: how this copy of the site was built and checked */
  systemInfo: {
    title: 'system.info',
    label: 'how this site is built and checked',
    rows: {
      build: 'build',
      hosting: 'hosting',
      image: 'image',
      checks: 'every PR',
      lighthouse: 'lighthouse',
      scans: 'scan it',
    },
    hosting: 'GitHub Pages · https · strict Content Security Policy',
    imageName: 'ghcr.io/mvrhaa/portfolio',
    imageNote: 'signed with cosign · SBOM attested · Trivy clean',
    checks:
      'lint · types · unit tests · end-to-end on desktop and phone · CodeQL · Semgrep · Gitleaks',
    lighthouseNote: 'at least, on a phone, or the build fails',
    scans: [
      {
        label: 'SSL Labs',
        href: 'https://www.ssllabs.com/ssltest/analyze.html?d=murha.me',
      },
      {
        label: 'Observatory',
        href: 'https://developer.mozilla.org/en-US/observatory/analyze?host=murha.me',
      },
      {
        label: 'Scorecard',
        href: 'https://scorecard.dev/viewer/?uri=github.com/mvrhaa/portfolio',
      },
      { label: 'source', href: 'https://github.com/mvrhaa/portfolio' },
      { label: 'security.txt', href: '/.well-known/security.txt' },
    ],
  },
  /** the now.json window: what is going on right now */
  now: {
    title: "now — what I'm doing",
    label: 'what I am doing now',
    rows: {
      studying: 'studying',
      workingOn: 'working on',
      learning: 'learning',
      lookingFor: 'looking for',
    },
  },
  achievements: {
    label: 'achievements',
    inProgress: '[in progress]',
    view: 'view on credly',
    items: [
      {
        title:
          '1st place, Quantum Optimization track, IBM Qiskit Fall Fest 2026',
      },
      {
        title: 'AWS Academy Graduate, Cloud Foundations',
        href: 'https://www.credly.com/go/WZQGixyS',
      },
      {
        title: 'IBM SkillsBuild, Cybersecurity Fundamentals',
        href: 'https://www.credly.com/badges/309205c8-b747-41ba-9841-b37fa36c0089',
      },
      {
        title: 'Red Hat Academy, Linux Fundamentals',
        href: 'https://www.credly.com/badges/90508b1b-481d-4329-9330-f6867c31f199',
      },
      {
        title: 'AWS Academy Graduate, Cloud Architecting',
        href: 'https://www.credly.com/badges/1bb9fc62-f1d2-4bee-8ee5-e5fd3b99cf92',
      },
    ] as Achievement[],
  },
  contact: {
    email: 'murha.rrr@gmail.com',
    /** what the address is called in the contact row */
    mailLabel: 'gmail',
    linksLabel: 'links',
    links: [
      {
        label: 'linkedin',
        href: 'https://www.linkedin.com/in/ruslan-murha-08309638a/',
      },
      { label: 'github', href: 'https://github.com/mvrhaa' },
      { label: 'telegram', href: 'https://t.me/mvrhaa' },
    ],
  },
  terminal: {
    prompt: 'guest@murha.me:~$',
    inputLabel: 'terminal command',
    /** typed by itself every time a terminal opens */
    intro: 'whoami | neofetch',
    hint: "type 'help' to see what you can do",
    user: 'guest',
    host: 'murha.me',
    /** what uname prints: the name of this "system" */
    system: 'MurhaOS',
    /** after uname -a, where the rest is */
    unameHint: 'open system.info for the image, the checks and the scans',
    unknownOption: 'unknown option, try',
    logo: 'Minotaur logo',
    neofetch: [
      ['Shell', 'msh'],
      ['Location', 'Warsaw, Poland'],
      ['Role', 'DevSecOps, CS student'],
      ['Stack', 'AWS Docker Linux Python Java'],
      ['Contact', 'open contact'],
    ],
    uptime: 'Uptime',
    notFound: "command not found, try 'help'",
    noSuchFile: 'no such file, see ls',
    missingFile: 'missing file name, e.g.',
    isDirectory: "is a directory, try 'open'",
    notText: "is not a text file, try 'open'",
    noSuchWindow: 'no such window, see ps',
    missingProject: 'missing project, e.g.',
    /** after the slug: minibank: no stats.json, see ls minibank */
    noStats: 'no stats.json, see ls',
    noSuchView: 'no such view, try',
    missingTarget: 'missing pid or name, e.g.',
    noManual: 'no help for',
    noSuchEvent: 'event not found, see history',
    missingPattern: 'missing text to look for, e.g.',
    nothingToSearch: 'nothing to search: pipe text in or name a file',
    pipeSyntax: "syntax error near '|'",
    /** after cv opens its window */
    cvOpened: 'opening cv.pdf · C opens it from anywhere on the desktop',
    /** under the contact links */
    contactWindow: 'open contact for the window, gmail in it writes to me',
    helpFooter: [
      'a | b passes what a prints to b, e.g. ps | grep terminal',
      'Tab completes · ↑ ↓ go through history · help <command> explains one',
    ],
    aliases: 'also works as',
    examples: 'examples',
    psHeader: ['PID', 'STATE', 'NAME'],
    states: { active: 'active', open: 'open', minimized: 'minimized' },
    commands: {
      help: {
        usage: 'help [command]',
        summary: 'list every command, or explain one',
        details: [
          'With no name, prints this list.',
          'With a name, says what the command is for, how to call it and shows examples.',
        ],
        examples: ['help', 'help kill'],
      },
      whoami: {
        usage: 'whoami',
        summary: 'print who you are here',
        details: [
          'You browse as guest. Pipe the name into neofetch and it goes on the card.',
        ],
        examples: ['whoami', 'whoami | neofetch'],
      },
      uname: {
        usage: 'uname [-a]',
        summary: 'print the name of the system, or everything about it',
        details: [
          'With no option, prints the name. With -a, also the host, the commit this copy was built from and when.',
          'open system.info shows the rest: the image, the checks and the scans.',
        ],
        examples: ['uname', 'uname -a'],
      },
      neofetch: {
        usage: 'neofetch',
        summary: 'show the system card',
        details: [
          'The logo and the short version: who runs this site, from where, with what stack and how long you have been here.',
          'A name piped in from whoami goes in the title. The terminal types whoami | neofetch by itself when it opens.',
        ],
        examples: ['neofetch', 'whoami | neofetch', 'neofetch | grep Uptime'],
      },
      ls: {
        usage: 'ls [folder…]',
        summary: 'list the desktop, or what a folder holds',
        details: [
          'With no name, lists everything on the desktop. Folders end with a slash. Every name works with open, text files also with cat.',
          'ls projects lists the project folders; open one with open.',
          'ls <project> lists the files in one. A project with stats.json has statistics: see stats.',
        ],
        examples: ['ls', 'ls projects', 'ls experience', 'ls murha-me'],
      },
      open: {
        usage: 'open <file…>',
        summary: 'open one or more windows',
        details: [
          'Takes names from ls, as many as you like. The extension and the slash can be left out: open about is open about.txt.',
          'A project opens by its folder from ls projects: open minibank, or Tab through projects/.',
          'A window that is already open comes to the front instead of opening twice.',
        ],
        examples: ['open about.txt', 'open projects contact', 'open minibank'],
      },
      cat: {
        usage: 'cat <file…>',
        summary: 'print a text file right here',
        details: [
          'Only text files print. Folders, contact and the terminal open in a window instead: use open.',
        ],
        examples: ['cat about.txt', 'cat now.json'],
      },
      grep: {
        usage: 'grep <text> [file…]',
        summary: 'keep only the lines that contain text',
        details: [
          'Reads what a pipe passes to it, or the text files you name. Big and small letters count the same.',
        ],
        examples: [
          'help | grep window',
          'ps | grep terminal',
          'grep warsaw about.txt',
        ],
      },
      ps: {
        usage: 'ps',
        summary: 'list open windows with their PID',
        details: [
          'Every window gets a number when it opens. STATE is active for the window in front, open or minimized for the rest.',
          'Pass the number to kill.',
        ],
        examples: ['ps'],
      },
      kill: {
        usage: 'kill <pid or name…>',
        summary: 'close windows by number or name',
        details: [
          'Takes numbers from ps or names from ls, as many as you like. Killing this terminal closes it, same as exit.',
        ],
        examples: ['kill 2', 'kill about.txt contact', 'kill 1|terminal'],
      },
      stats: {
        usage: 'stats <project> [--view <name>]',
        summary: 'draw the git history of a project',
        details: [
          'Opens the statistics window: every point is two or three changed lines, white added, red removed.',
          'The views are clock, timeline, modules and lanes; ← → and 1–4 switch them in the window. Tab completes the projects that have statistics.',
        ],
        examples: ['stats murha-me', 'stats murha-me --view lanes'],
      },
      now: {
        usage: 'now',
        summary: 'what I am doing right now',
        details: [
          'Prints now.json: what I study, work on and learn, and what I am looking for. open now.json shows the same in a window.',
        ],
        examples: ['now', 'now | grep looking'],
      },
      contact: {
        usage: 'contact',
        summary: 'print my address and links',
        details: [
          'Email, LinkedIn, GitHub and Telegram, to copy from the terminal. open contact opens the contact window instead.',
        ],
        examples: ['contact', 'contact | grep github'],
      },
      cv: {
        usage: 'cv',
        summary: 'open my CV',
        details: [
          'Opens cv.pdf in a window, with a download button. The C key does the same anywhere on the desktop.',
        ],
        examples: ['cv'],
      },
      history: {
        usage: 'history',
        summary: 'what you typed in this terminal',
        details: [
          'Numbered, oldest first. ↑ and ↓ bring a command back to the prompt.',
          '!n runs number n again, !! runs the last one.',
        ],
        examples: ['history', '!2', '!!'],
      },
      uptime: {
        usage: 'uptime',
        summary: 'how long this visit has lasted',
        details: [
          'Counts from the moment the page opened and says how many windows are open.',
        ],
        examples: ['uptime'],
      },
      clear: {
        usage: 'clear',
        summary: 'wipe the screen (Ctrl+L)',
        details: ['Only the screen is wiped, history stays.'],
        examples: ['clear'],
      },
      reboot: {
        usage: 'reboot',
        summary: 'play the boot screen again',
        details: [
          'Reloads the page through the boot sequence, as on a first visit. Open windows come back after it.',
        ],
        examples: ['reboot'],
      },
      exit: {
        usage: 'exit',
        summary: 'close this terminal',
        details: [
          'Same as the close button. The terminal icon on the desktop opens a new one.',
        ],
        examples: ['exit'],
      },
    },
  },
}
