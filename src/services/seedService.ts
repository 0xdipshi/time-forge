import { collection, addDoc, serverTimestamp, getDocs, query, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';

const SAMPLE_SKILLS = [
  {
    title: "High-Fidelity UI Design",
    description: "Expert level Figma mentorship including auto-layout mastery and component system architecture.",
    hourly_rate: 1.5,
    category: "Design",
    ownerName: "Elena V.",
    ownerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Elena"
  },
  {
    title: "Full-Stack React Architecture",
    description: "Deep dive into performance optimization, custom hooks, and scalable backend integrations.",
    hourly_rate: 2.0,
    category: "Development",
    ownerName: "Marcus J.",
    ownerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus"
  },
  {
    title: "Product Growth Strategy",
    description: "Learn how to build viral loops and retention engines for your SaaS product.",
    hourly_rate: 3.0,
    category: "Strategy",
    ownerName: "Sarah L.",
    ownerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah"
  },
  {
    title: "Motion Graphics with Rive",
    description: "Creating interactive, lightweight animations for web and mobile interfaces.",
    hourly_rate: 2.5,
    category: "Design",
    ownerName: "Kaito M.",
    ownerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Kaito"
  },
  {
    title: "SEO Mastery & Content Funnels",
    description: "Auditing your site for organic lead generation and building a content machine.",
    hourly_rate: 2.0,
    category: "Marketing",
    ownerName: "Chen X.",
    ownerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Chen"
  },
  {
    title: "PostgreSQL Query Tuning",
    description: "Optimizing slow joins, indexing strategies, and database architecture reviews.",
    hourly_rate: 1.5,
    category: "Development",
    ownerName: "David K.",
    ownerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=David"
  },
  {
    title: "Technical Writing & Docs",
    description: "Improving your developer experience through clear, structured, and helpful documentation.",
    hourly_rate: 1.0,
    category: "Content",
    ownerName: "Amara S.",
    ownerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Amara"
  },
  {
    title: "AI Prompt Engineering",
    description: "Advanced techniques for LLM orchestration and building smarter AI agents.",
    hourly_rate: 2.5,
    category: "Development",
    ownerName: "Leo F.",
    ownerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Leo"
  }
];

const DYNAMIC_MODIFIERS = ["Advanced", "Creative", "Elite", "Pro", "Next-Gen", "Zero-to-Hero", "Enterprise", "Slick", "Mastery", "Deep Dive"];
const DYNAMIC_TOPICS = [
  { title: "Figma UI Systems", category: "Design", price: 1.5, desc: "Auto-layout mastery, interactive components, responsive constraints, and comprehensive design token pipelines." },
  { title: "Flutter Core & Web Apps", category: "Development", price: 2.5, desc: "Building stateful, beautiful cross-platform interfaces with fluid transitions and pixel-perfect responsiveness." },
  { title: "Gemini AI Agents", category: "Development", price: 3.0, desc: "Orchestrating smart LLM pipelines, sophisticated multi-agent structures, and system prompt formatting." },
  { title: "PostgreSQL Optimizer", category: "Development", price: 2.0, desc: "Optimizing slow query joins, designing database schemas, index planning, and replication setup." },
  { title: "SaaS SEO & Conversion Loops", category: "Marketing", price: 2.0, desc: "Auditing page load speeds, tracking content conversion funnels, and building loops for free user signups." },
  { title: "Google Pay Instant Wallet API", category: "Strategy", price: 3.5, desc: "Creating secure, frictionless single-tap checkout pipelines, wallet interactions, and micro-interactions." },
  { title: "Cybersecurity & OAuth Identity", category: "Development", price: 3.0, desc: "Configuring safe auth flows, custom session storage, tokens validation, and backend cors headers rules." },
  { title: "High-Contrast Mobile Aesthetic UI", category: "Design", price: 1.5, desc: "Crafting beautiful light-mode themes with Inter and JetBrains Mono pairings and high tactile response." }
];

const DYNAMIC_PEOPLE = [
  { name: "Kaito M.", bio: "Expert mobile designer and flutter widget interaction architect." },
  { name: "Amara S.", bio: "Technical writer specialising in design-to-code pipelines." },
  { name: "Chen X.", bio: "SEO pioneer. Building growth machines and marketing channels." },
  { name: "Elena V.", bio: "Design director with a passion for auto-layouts and token schemas." },
  { name: "Sarah L.", bio: "Growth architect who helps startups design product-led loops." },
  { name: "Marcus J.", bio: "Performance programmer and heavy database optimization wizard." },
  { name: "Ravi G.", bio: "Lead database engineer at a top fintech holding." },
  { name: "Zayn T.", bio: "Clean-code enthusiast and pixel-perfect React interaction builder." }
];

export const generateRandomSkills = (count: number) => {
  const generated: any[] = [];
  for (let i = 0; i < count; i++) {
    const topic = DYNAMIC_TOPICS[Math.floor(Math.random() * DYNAMIC_TOPICS.length)];
    const modifier = DYNAMIC_MODIFIERS[Math.floor(Math.random() * DYNAMIC_MODIFIERS.length)];
    const person = DYNAMIC_PEOPLE[Math.floor(Math.random() * DYNAMIC_PEOPLE.length)];
    const randomRatingOffset = (Math.random() * 1.5).toFixed(1);
    
    generated.push({
      title: `${modifier} ${topic.title}`,
      description: topic.desc,
      hourly_rate: Math.round((topic.price + Number(randomRatingOffset)) * 2) / 2 || 1.0,
      category: topic.category,
      ownerName: person.name,
      ownerAvatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${person.name.replace(' ', '')}_${Math.floor(Math.random() * 100)}`
    });
  }
  return generated;
};

export const seedDatabase = async (scale: boolean = false) => {
  try {
    // Check current state
    const q = query(collection(db, 'skills'), limit(1));
    const snap = await getDocs(q);
    const skillsEmpty = snap.empty;

    // Seed dummy users to make it look active
    const dummyUsers = [
      { name: "Elena V.", bio: "Design lead at a top fintech. Here to forge the next gen of UI designers.", time_balance: 15.5, time_earned: 42.0 },
      { name: "Marcus J.", bio: "Open source contributor and performance nut. React/Node expert.", time_balance: 8.0, time_earned: 120.5 },
      { name: "Sarah L.", bio: "Growth at unicorn scale. Passionate about community-led growth.", time_balance: 22.0, time_earned: 85.0 },
      { name: "Chen X.", bio: "SEO veteran. I help startups stop paying for ads.", time_balance: 12.0, time_earned: 30.0 },
      { name: "David K.", bio: "Database architect and cloud scaling specialist.", time_balance: 5.5, time_earned: 150.0 },
    ];

    // Only add basic users if they don't seem to exist or if scaling
    if (scale || skillsEmpty) {
      if (scale) {
        for (let i = 0; i < 15; i++) {
          const person = DYNAMIC_PEOPLE[Math.floor(Math.random() * DYNAMIC_PEOPLE.length)];
          dummyUsers.push({
            name: `${person.name.split(' ')[0]} ${String.fromCharCode(65 + Math.floor(Math.random() * 26))}.`,
            bio: person.bio,
            time_balance: Math.round((Math.random() * 15) * 2) / 2,
            time_earned: Math.round((Math.random() * 100) * 2) / 2
          });
        }
      }

      for (const u of dummyUsers) {
        await addDoc(collection(db, 'users'), {
          ...u,
          email: `dummy_${Math.random().toString(36).substring(7)}@forge.com`,
          createdAt: serverTimestamp(),
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.name}`
        });
      }

      // Seed skills if empty or if scaling (to get variety)
      let skillsToSeed = [...SAMPLE_SKILLS];
      if (scale) {
        // Generate and append 8 completely random innovative skills!
        const randoms = generateRandomSkills(8);
        skillsToSeed = [...skillsToSeed, ...randoms];
      }

      for (const s of skillsToSeed) {
        await addDoc(collection(db, 'skills'), {
          ...s,
          ownerId: "system_forge_" + Math.random().toString(36).substring(7),
          createdAt: serverTimestamp()
        });
      }
    }

    console.log('Forge database successfully seeded with community content.');
    return true;
  } catch (e) {
    console.error('Seeding failed:', e);
    return false;
  }
};
