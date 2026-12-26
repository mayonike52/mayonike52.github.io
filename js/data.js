// ─────────────────────────────────────────────────────────────
//  All site content lives here. Edit this file to update the site.
// ─────────────────────────────────────────────────────────────

export const PROFILE = {
  name: "Sughosh Desai",
  role: "Nanotechnology Engineering · University of Waterloo",
  tagline: "Building robots and embedded systems.",
  about: [
    "I build robots and the electronics that run them, and I don't give up on a build easily. I once rewired the same motor driver 15 times before it worked.",
    "I study Nanotechnology Engineering at the University of Waterloo, where I get to think about the very, very small problems in engineering."
  ],
  // personal lists in the About section; written from Sughosh's own answers, keep them true
  now: [
    "Trying to build an R2-D2",
    "Learning guitar (upstrums still in progress)",
    "Reading The Shadow of What Was Lost",
    "Planning a trip to Madeira"
  ],
  offClock: [
    "The gym",
    "Coffee: a double double, every time",
    "Tried five different martial arts growing up"
  ],
  email: "s55desai@uwaterloo.ca",
  github: "https://github.com/mayonike52",
  linkedin: "https://www.linkedin.com/in/sughosh-desai-6a04b528a",
  resume: "resume.pdf"
};

// status: "complete" | "in-progress"
export const PROJECTS = [
  {
    id: "ik-arm",
    title: "Inverse Kinematics Robotic Arm",
    status: "complete",
    tags: ["Python", "NumPy", "MuJoCo", "Matplotlib", "pytest"],
    desc: "Python and MuJoCo simulation of the arm on my trash-collecting robot. Solves forward and inverse kinematics, including elbow-up and elbow-down poses, and runs a pick and place. Solved every target above the floor in a 10,000-target sweep.",
    image: "images/ik-arm/mujoco.webp",
    imageCaption: "Pick and place in the MuJoCo simulator.",
    gallery: [
      { src: "images/ik-arm/two_solutions.webp", label: "IK solutions", caption: "Two inverse kinematics solutions (elbow up and elbow down) for the target (10, 10)." },
      { src: "images/ik-arm/sweep.webp", label: "Path sweep", caption: "10,000-target sweep (every target above the floor solved) and outcomes of 3,000 straight-line paths." }
    ],
    video: "videos/ik-arm.mp4",
    videoCaption: "Pick and place running in MuJoCo.",
    schematics: [],
    schematicCaption: "",
    github: "https://github.com/mayonike52/inverse_kinematics_robotic_arm",
    links: []
  },
  {
    id: "trash-robot",
    title: "Trash Collection Robot",
    status: "complete",
    tags: ["Robotics", "Arduino", "Obstacle avoidance"],
    desc: "Semi-autonomous Arduino robot. An ultrasonic sensor detects obstacles so it can steer around them, and a 4-servo robotic arm, moved by commands from a phone over Bluetooth, picks up trash.",
    video: "videos/trash-robot.mp4",
    videoCaption: "",
    schematics: ["schematics/trash-robot-wiring.jpg"],
    schematicCaption: "Wiring diagram for motors, sensors, and controller.",
    github: "https://github.com/mayonike52/Trash-Collection-Robot",
    links: []
  },
  {
    id: "tinyml",
    title: "Neural Network on Arduino UNO",
    status: "complete",
    tags: ["TinyML", "Neural Networks", "Embedded C"],
    desc: "Trained a 2-4-3 neural network in Python to classify ambient light into three categories from two LDR sensors, then deployed the trained weights in embedded C for real-time inference within the Arduino UNO's 2 KB of RAM.",
    video: "videos/tinyml.mp4",
    videoCaption: "Network running on Arduino hardware.",
    schematics: [],
    schematicCaption: "",
    github: "https://github.com/mayonike52/Optimized-Neural-Network-on-Arduino-UNO",
    links: []
  }
];

export const SKILLS = [
  { group: "Languages & Software", items: ["Python", "NumPy", "Pandas", "Matplotlib", "C++", "Embedded C", "Git", "pytest", "OpenCV", "MediaPipe", "MuJoCo"] },
  { group: "CAD & Prototyping",    items: ["SOLIDWORKS", "3D Printing"] },
  { group: "Hardware & Electrical", items: ["PCB Assembly & Testing", "Soldering", "Circuit Debugging", "UART", "Ultrasonic & Analog Sensor Integration", "Microcontrollers (Arduino)"] }
];

// ── Combat robotics section ──────────────────────────────────
export const COMBAT = {
  robot: "Batmobile",
  team: "WATBOT Design Team",
  role: "Design Team Engineer",
  dates: "Sept. 2026 – Present",
  summary: "Batmobile is our team's vertical-spinner combat robot. It finished 4th at the WATBOTS 2026 tournament. I work on its mechanical design: the spinner weapon and the motor-shaft mounts that hold it, modelled in SOLIDWORKS.",
  stats: [
    { k: "Result",  v: "4th place · Semifinalist", sub: "WATBOTS Combat Robotics Tournament 2026" },
    { k: "Weapon",  v: "Vertical spinner" },
    { k: "My role", v: "Weapon & mount design" },
    { k: "CAD",     v: "SOLIDWORKS" }
  ],
  numbers: [
    { n: "3",       unit: "",  label: "design iterations of the weapon and motor-shaft mounts" },
    { n: "−1.21",   unit: "g", label: "removed from the spinner by redesigning its geometry" },
    { n: "(0,0,0)", unit: "",  label: "centre of mass balanced at the origin, without hurting durability" },
    { n: "1",       unit: "cm", label: "clearance kept between the weapon tip and the floor" }
  ],
  contributions: [
    "Iterated on 3 designs of the weapon and motor-shaft mounts so the mount contacts the floor for added traction and stability, while keeping a 1 cm clearance from the weapon tip to the ground.",
    "Redesigned the vertical spinner's geometry in SOLIDWORKS, cutting 1.21 g to balance the centre of mass at (0, 0, 0) without impacting durability."
  ],
  video: { src: "videos/batmobile-vs-bitflip.mp4", poster: "images/batmobile/fight-poster.jpg", title: "Batmobile vs. Bitflip", caption: "Tournament fight. Batmobile (ours) is the black bot with the forks." },
  photo: "images/batmobile/batmobile-photo.jpg",
  gallery: [
    { src: "images/batmobile/cad-assembly.png", title: "Full assembly", caption: "Chassis, forks and spinner in SOLIDWORKS." },
    { src: "images/batmobile/cad-weapon.png",   title: "Spinner weapon", caption: "Redesigned geometry: −1.21 g, COM at the origin." },
    { src: "images/batmobile/cad-mount.png",    title: "Motor-shaft mount", caption: "One of 3 mount iterations; it touches the floor for traction." }
  ]
};

// ── Experience (newest first) ────────────────────────────────
export const EXPERIENCE = [
  {
    org: "WATBOT Design Team", role: "Design Team Engineer", place: "Waterloo, ON", dates: "Sept. 2026 – Present",
    tag: "Combat robotics", link: "combat",
    points: [
      "Iterated on 3 designs of the weapon and motor-shaft mounts so the mount contacts the floor for added traction and stability while keeping a 1 cm clearance from the weapon tip to the ground.",
      "Redesigned the vertical spinner's geometry in SOLIDWORKS, reducing mass by 1.21 g to balance the centre of mass at (0, 0, 0) without impacting durability."
    ]
  },
  {
    org: "Engineers Without Borders UW", role: "Design Team Member", place: "Waterloo, ON", dates: "Oct. 2026 – Present",
    tag: "Engineering for development",
    points: [
      "Contributed to the team's electrical load analysis for a migrant learning centre in Mae Sot, Thailand, estimating standing fan energy use from rated power and daily operating hours.",
      "Researched Help Without Frontiers and co-built an iceberg model and systems map of local migrant education."
    ]
  },
  {
    org: "Microart Services", role: "Hardware Test & Assembly Co-op", place: "Markham, ON", dates: "July 2024 – Aug. 2024",
    tag: "Hardware",
    points: [
      "Assembled, validated, and visually inspected 30 to 50 PCB, power, and control boards daily against technical product schematics.",
      "Identified and isolated defective units before shipment, diagnosing soldering defects, reversed component polarities, and faulty components."
    ]
  },
  {
    org: "Kumon", role: "Marking Assistant", place: "Markham, ON", dates: "Aug. 2023 – Aug. 2026",
    tag: "Teaching",
    points: [
      "Delivered individualized math and reading instruction to 10 students per hour, adapting explanations to target core learning gaps.",
      "Evaluated and graded coursework quickly, giving targeted feedback to reinforce fundamentals and move students to higher curricula."
    ]
  },
  {
    org: "Cornell Community Centre", role: "Aquatics Assistant", place: "Markham, ON", dates: "Sept. 2023 – Jan. 2024",
    tag: "Teaching",
    points: [
      "Instructed swimming and water-safety classes for groups of 4 to 8 children, teaching lifesaving maneuvers, self-rescue protocols, and water-survival skills.",
      "Evaluated individual swimming proficiency and structured progressive drills to improve stroke technique and safety in the water."
    ]
  }
];

export const EDUCATION = {
  school: "University of Waterloo", degree: "BASc, Nanotechnology Engineering", dates: "Sept. 2026 – Apr. 2031"
};

export const HONORS = [
  "President's Scholarship, University of Waterloo",
  "4th Place / Semifinalist, WATBOTS Combat Robotics Tournament (2026)",
  "Top 20 International Finalist, DECA ICDC (Project Management)"
];
