import type { Hall } from './types';

export const HALLS: Hall[] = [
  // ───────── THE PAST ─────────
  {
    id: 'computing', world: 'past', icon: 'computing',
    name: { en: 'Hall of Computing', fr: 'Salle du Calcul', ar: 'قاعة الحوسبة' },
    tagline: {
      en: 'From brass gears to the personal computer',
      fr: "Des engrenages de laiton à l'ordinateur personnel",
      ar: 'من التروس النحاسية إلى الحاسوب الشخصي',
    },
  },
  {
    id: 'communication', world: 'past', icon: 'communication',
    name: { en: 'Hall of Communication', fr: 'Salle de la Communication', ar: 'قاعة الاتصال' },
    tagline: {
      en: 'How ideas learned to travel',
      fr: 'Comment les idées ont appris à voyager',
      ar: 'كيف تعلّمت الأفكار السفر',
    },
  },
  {
    id: 'transport', world: 'past', icon: 'transport',
    name: { en: 'Hall of Transport', fr: 'Salle des Transports', ar: 'قاعة النقل' },
    tagline: {
      en: 'Steam, petrol and the conquest of the air',
      fr: "La vapeur, le moteur et la conquête de l'air",
      ar: 'البخار والمحرّك وغزو السماء',
    },
  },
  {
    id: 'science', world: 'past', icon: 'science',
    name: { en: 'Hall of Medicine & Science', fr: 'Salle de la Médecine et des Sciences', ar: 'قاعة الطب والعلوم' },
    tagline: {
      en: 'Seeing the invisible, healing the incurable',
      fr: "Voir l'invisible, guérir l'incurable",
      ar: 'رؤية ما لا يُرى وشفاء ما لا يُشفى',
    },
  },
  {
    id: 'space', world: 'past', icon: 'space',
    name: { en: 'Hall of Astronomy & Space', fr: "Salle de l'Astronomie et de l'Espace", ar: 'قاعة الفلك والفضاء' },
    tagline: {
      en: 'From the first lens to the first footprint',
      fr: 'De la première lentille au premier pas',
      ar: 'من العدسة الأولى إلى الخطوة الأولى',
    },
  },

  // ───────── THE FUTURE ─────────
  {
    id: 'ai', world: 'future', icon: 'ai',
    name: { en: 'Artificial Intelligence', fr: 'Intelligence artificielle', ar: 'الذكاء الاصطناعي' },
    tagline: { en: 'The central core', fr: 'Le noyau central', ar: 'النواة المركزية' },
  },
  {
    id: 'robotics', world: 'future', icon: 'robot',
    name: { en: 'Robotics', fr: 'Robotique', ar: 'الروبوتات' },
    tagline: { en: 'Machines that share our world', fr: 'Des machines qui partagent notre monde', ar: 'آلات تشاركنا عالمنا' },
  },
  {
    id: 'cities', world: 'future', icon: 'city',
    name: { en: 'Smart Cities', fr: 'Villes intelligentes', ar: 'المدن الذكية' },
    tagline: { en: 'Cities that think and breathe', fr: 'Des villes qui pensent et respirent', ar: 'مدن تفكّر وتتنفّس' },
  },
  {
    id: 'mobility', world: 'future', icon: 'mobility',
    name: { en: 'Future Mobility', fr: 'Mobilité du futur', ar: 'تنقّل المستقبل' },
    tagline: { en: 'Faster, cleaner, higher', fr: 'Plus vite, plus propre, plus haut', ar: 'أسرع وأنظف وأعلى' },
  },
  {
    id: 'biomed', world: 'future', icon: 'bio',
    name: { en: 'Medicine & Biotech', fr: 'Médecine et biotechnologies', ar: 'الطب والتقنية الحيوية' },
    tagline: { en: 'Repairing life from within', fr: "Réparer le vivant de l'intérieur", ar: 'إصلاح الحياة من الداخل' },
  },
  {
    id: 'energy', world: 'future', icon: 'energy',
    name: { en: 'Clean Energy', fr: 'Énergie propre', ar: 'الطاقة النظيفة' },
    tagline: { en: 'A star in a bottle', fr: 'Une étoile en bouteille', ar: 'نجمٌ في قارورة' },
  },
  {
    id: 'frontier', world: 'future', icon: 'quantum',
    name: { en: 'Frontier Inventions', fr: 'Inventions de frontière', ar: 'اختراعات الحدود القصوى' },
    tagline: { en: 'Computing with the laws of nature', fr: 'Calculer avec les lois de la nature', ar: 'الحوسبة بقوانين الطبيعة' },
  },
  {
    id: 'spacefuture', world: 'future', icon: 'space',
    name: { en: 'Space Exploration', fr: "Exploration spatiale", ar: 'استكشاف الفضاء' },
    tagline: { en: 'Humanity, multi-planetary', fr: "L'humanité multiplanétaire", ar: 'البشرية متعددة الكواكب' },
  },
];

export const hallById = (id: string) => HALLS.find((h) => h.id === id)!;
export const hallsOf = (world: 'past' | 'future') => HALLS.filter((h) => h.world === world);
