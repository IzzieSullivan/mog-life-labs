const imagePath = '/images/transformations/';

export const TRANSFORMATION_CASES = [
  {
    id: 'brian',
    name: 'Brian',
    anonymousId: '',
    label: 'Founder',
    elapsedTime: 'Approximately 16 months apart',
    featured: true,
    stages: [
      {
        src: '/photos/brian-before.jpg',
        label: 'Age 40',
        alt: 'Brian Sullivan at age 40',
      },
      {
        src: '/photos/brian-after.jpg',
        label: 'Age 41',
        alt: 'Brian Sullivan at age 41',
      },
    ],
    background: '',
    goal: '',
    progress:
      'Brian’s own transformation included coaching and pharmacological tools; individual results vary.',
    nextObjective: '',
  },
  {
    id: 'patrick',
    name: 'Patrick',
    anonymousId: '',
    label: 'Coaching ongoing',
    elapsedTime: '8 months · 4-month cut · 4-month growth phase',
    featured: true,
    stages: [
      {
        src: '/photos/patrick-stage1-184lb.jpg',
        label: '184 lb — Starting point',
        alt: 'Patrick at 184 lb, starting point',
      },
      {
        src: '/photos/patrick-stage2-172lb.jpg',
        label: '172 lb — End of cut',
        alt: 'Patrick at 172 lb, end of cut',
      },
      {
        src: '/photos/patrick-stage3-183lb.jpg',
        label: '183 lb — Growing phase',
        alt: 'Patrick at 183 lb, growing phase',
      },
    ],
    progress: 'Nearly the same body weight. A completely different physique.',
    story: "Patrick was sick of being out of shape and decided to do something about it. He's my longest-standing client, and he's given it his all since day one. We spent the first four months cutting, then shifted our focus to building muscle. Four months later, he's almost back at his starting weight. Now he's seriously considering competing — and I think he's got a lot of potential.",
  },
  {
    id: 'client-01',
    anonymousId: "Finally lean. Now let's grow.",
    label: 'Coaching ongoing',
    elapsedTime: '3 months',
    featured: false,
    stages: [
      {
        src: imagePath + 'client-01-before.jpeg',
        label: 'Starting point',
        alt: 'Anonymous client, rear double-biceps pose at starting point',
      },
      {
        src: imagePath + 'client-01-after.jpeg',
        label: 'End of cut',
        alt: 'Anonymous client, rear double-biceps pose at end of cut',
      },
    ],
    story: "He runs his own plumbing business and had always struggled to get as lean as he wanted. We finally got him through the cut, and now we're shifting gears and focusing on building muscle. He's excited to see what we can accomplish over the colder months.",
  },
  {
    id: 'client-04',
    anonymousId: '50 lbs down overall.',
    label: 'Coaching ongoing',
    featured: false,
    stages: [
      {
        src: imagePath + 'client-04-before-anonymous.webp',
        label: 'Starting point',
        alt: 'Anonymous business owner at starting point',
      },
      {
        src: imagePath + 'client-04-after-anonymous.webp',
        label: 'Current progress',
        alt: 'Anonymous business owner, current progress',
      },
    ],
    story: "He runs a business, has kids, and travels constantly. He'd already lost a good amount of weight on his own before progress stalled. He came to me to help finish the cut. He had never set foot in a gym. Now he loves it. He's now 50 lbs down overall, says he feels better than he ever has, and we're getting close to moving into a gaining phase. He's excited to start building muscle.",
  },
  {
    id: 'client-05',
    anonymousId: 'Three months. Straight mogging.',
    label: 'Coaching ongoing',
    elapsedTime: 'Aug 11 – Nov 14, 2026',
    featured: false,
    stages: [
      {
        src: imagePath + 'client-05-before-anonymous.webp',
        label: 'Starting point · Aug 11',
        alt: 'Anonymous real estate professional at starting point',
      },
      {
        src: imagePath + 'client-05-after-anonymous.webp',
        label: 'Current progress · Nov 14',
        alt: 'Anonymous real estate professional, current progress',
      },
    ],
    story: "A busy young guy closing deals in real estate. Always athletic, always active, and paying attention to what he ate — but his efforts weren't getting him the physique he wanted. Three months later, he's getting compliments left and right, his girlfriend can't get enough, and he's straight mogging.",
  },
  {
    id: 'client-02',
    anonymousId: "He wasn't looking for a coach.",
    label: 'Coaching ongoing',
    elapsedTime: 'Aug 18 – Dec 14, 2026 · Just under 4 months',
    featured: false,
    stages: [
      {
        src: imagePath + 'client-06-before-anonymous.webp',
        label: 'Starting point · Aug 18',
        alt: 'Anonymous digital marketing professional at starting point',
      },
      {
        src: imagePath + 'client-06-after-anonymous.webp',
        label: 'Current progress · Dec 14',
        alt: 'Anonymous digital marketing professional, current progress',
      },
    ],
    story: "An international client who runs a digital marketing business. He stumbled across one of my posts, saw what I'd accomplished and thought, “I want that too.” He'd tried extreme diets, crazy exercise routines and HIIT workouts with a personal trainer. He was skeptical of just about every change I suggested. Once he went all in with me, things started moving. These photos are just under four months apart. We're looking forward to finishing the cut, shifting gears and growing.",
  },
  {
    id: 'client-03',
    anonymousId: 'On the road. Still making progress.',
    label: 'Coaching ongoing',
    elapsedTime: 'July 16 – Dec 24, 2026 · 21 lbs down',
    featured: false,
    photoLayout: 'landscape',
    stages: [
      {
        src: imagePath + 'client-07-before-anonymous.webp',
        label: '222 lb — Starting point · July 16',
        alt: 'Anonymous security professional at 222 lb, starting point',
      },
      {
        src: imagePath + 'client-07-after-anonymous.webp',
        label: '201 lb — Current progress · Dec 24',
        alt: 'Anonymous security professional at 201 lb, current progress',
      },
    ],
    story: "He works in security, where physical presence matters, and spends every other week traveling for work. He figured he'd have to take those weeks off from the gym and make up for it when he got home. Instead, we built a training and nutrition routine that works in both places. He's down 21 lbs. Even better, he recently got good news from his doctor: his previously diagnosed fatty liver disease appears to have resolved. We're wrapping up the cut and getting ready to shift our focus to building muscle.",
  },
];
