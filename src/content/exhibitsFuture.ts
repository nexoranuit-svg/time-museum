import type { Exhibit } from './types';

/**
 * Every exhibit in the Future wing is an imagined concept. The `today` field states
 * honestly what already exists and what this concept extrapolates from.
 */
export const FUTURE_EXHIBITS: Exhibit[] = [
  {
    id: 'ai-core', world: 'future', hall: 'ai', year: '≈ 2045', readiness: 2,
    title: { en: 'Aletheia — the Civic AI Core', fr: "Aletheia — le noyau d'IA civique", ar: 'أليثيا — النواة المدنية للذكاء الاصطناعي' },
    place: { en: 'A public, audited AI shared by a whole city', fr: "Une IA publique et auditée, partagée par toute une ville", ar: 'ذكاء اصطناعي عام وخاضع للتدقيق تتشاركه مدينة كاملة' },
    people: { en: 'Machine learning · ethics · public governance', fr: 'Apprentissage automatique · éthique · gouvernance publique', ar: 'تعلّم الآلة · الأخلاقيات · الحوكمة العامة' },
    summary: {
      en: 'An imagined artificial intelligence owned by its citizens: it forecasts floods, balances the power grid and translates between any two languages — while every decision it takes can be traced, explained and contested.',
      fr: "Une intelligence artificielle imaginée, détenue par ses citoyens : elle prévoit les crues, équilibre le réseau électrique et traduit entre toutes les langues — chaque décision pouvant être tracée, expliquée et contestée.",
      ar: 'ذكاء اصطناعي متخيَّل يملكه المواطنون: يتنبأ بالفيضانات، ويوازن شبكة الكهرباء، ويترجم بين أي لغتين، مع إمكانية تتبّع كل قرار يتخذه وتفسيره والاعتراض عليه.',
    },
    impact: {
      en: 'Intelligence as public infrastructure — like water or electricity — rather than a private product.',
      fr: "L'intelligence comme infrastructure publique — comme l'eau ou l'électricité — plutôt que comme produit privé.",
      ar: 'الذكاء بوصفه بنية تحتية عامة، كالماء والكهرباء، لا منتَجاً خاصاً.',
    },
    fact: {
      en: 'The glowing nodes around the core represent the human review boards that can pause it at any time.',
      fr: "Les nœuds lumineux autour du noyau représentent les comités humains qui peuvent le mettre en pause à tout moment.",
      ar: 'تمثّل العُقد المضيئة حول النواة لجانَ المراجعة البشرية القادرة على إيقافها في أي لحظة.',
    },
    today: {
      en: 'Today: large language models, AI weather forecasting and early AI-regulation laws already exist.',
      fr: "Aujourd'hui : grands modèles de langage, prévision météo par IA et premières lois encadrant l'IA existent déjà.",
      ar: 'اليوم: توجد بالفعل النماذج اللغوية الكبيرة والتنبؤ الجوي بالذكاء الاصطناعي وأولى قوانين تنظيمه.',
    },
  },
  {
    id: 'humanoid', world: 'future', hall: 'robotics', year: '≈ 2038', readiness: 3,
    title: { en: 'Kora — Care Companion Robot', fr: "Kora — robot compagnon d'aide", ar: 'كورا — الروبوت المرافق للرعاية' },
    place: { en: 'Homes, hospitals and care centres', fr: 'Maisons, hôpitaux et centres de soins', ar: 'المنازل والمستشفيات ومراكز الرعاية' },
    people: { en: 'Robotics · soft materials · computer vision', fr: 'Robotique · matériaux souples · vision par ordinateur', ar: 'الروبوتات · المواد اللينة · الرؤية الحاسوبية' },
    summary: {
      en: 'A gentle humanoid that helps older or disabled people stay independent: lifting, cooking, reminding medication and calling help in an emergency. Soft skin and force-limited joints make it safe to touch.',
      fr: "Un humanoïde bienveillant qui aide les personnes âgées ou handicapées à rester autonomes : porter, cuisiner, rappeler les médicaments, appeler les secours. Peau souple et articulations à force limitée le rendent sûr au contact.",
      ar: 'روبوت بشري لطيف يساعد كبار السن وذوي الإعاقة على الاستقلالية: يرفع ويطبخ ويذكّر بالأدوية ويطلب النجدة عند الطوارئ. وجلده اللين ومفاصله محدودة القوة تجعل لمسه آمناً.',
    },
    impact: {
      en: 'Ageing societies could offer dignified care at home, with humans focusing on companionship.',
      fr: "Les sociétés vieillissantes pourraient offrir des soins dignes à domicile, les humains se consacrant au lien.",
      ar: 'قد تتمكن المجتمعات المتقدمة في السن من تقديم رعاية كريمة في المنزل، ويتفرغ البشر للمؤانسة.',
    },
    fact: {
      en: 'Its visor glows amber when it is listening and blue when it is acting — so you always know its state.',
      fr: "Sa visière brille en ambre quand il écoute et en bleu quand il agit — on connaît toujours son état.",
      ar: 'يتوهّج قناعه بالكهرماني حين يُصغي وبالأزرق حين يتصرّف، لتعرف حالته دائماً.',
    },
    today: {
      en: 'Today: humanoid robots are being tested in factories and warehouses; care robots are in early trials.',
      fr: "Aujourd'hui : des robots humanoïdes sont testés en usine et en entrepôt ; les robots de soin en sont aux premiers essais.",
      ar: 'اليوم: تُختبر الروبوتات البشرية في المصانع والمستودعات، وروبوتات الرعاية في تجاربها الأولى.',
    },
  },
  {
    id: 'smart-city', world: 'future', hall: 'cities', year: '≈ 2050', readiness: 3,
    title: { en: 'Verdant — a Self-Balancing City', fr: "Verdant — une ville qui s'équilibre", ar: 'فيردانت — مدينة تحقق توازنها ذاتياً' },
    place: { en: 'A coastal city of two million people', fr: 'Une ville côtière de deux millions d’habitants', ar: 'مدينة ساحلية يقطنها مليونا نسمة' },
    people: { en: 'Urban planning · sensors · digital twins', fr: 'Urbanisme · capteurs · jumeaux numériques', ar: 'التخطيط العمراني · المستشعرات · التوائم الرقمية' },
    summary: {
      en: 'This holographic model shows a city with a live "digital twin": traffic lights, water pipes and buildings share data so that the city cuts congestion, leaks and wasted energy automatically. Green roofs and parks cool the streets.',
      fr: "Cette maquette holographique montre une ville dotée d'un « jumeau numérique » en temps réel : feux, canalisations et bâtiments partagent leurs données pour réduire automatiquement embouteillages, fuites et gaspillage d'énergie. Toits verts et parcs rafraîchissent les rues.",
      ar: 'يعرض هذا المجسّم الهولوغرافي مدينةً لها «توأم رقمي» حيّ: تتشارك إشارات المرور وأنابيب المياه والمباني بياناتها، فتقلّل المدينة الازدحام والتسرب وهدر الطاقة تلقائياً، وتبرّد الأسطحُ الخضراء والحدائقُ الشوارع.',
    },
    impact: {
      en: 'Cleaner air, shorter journeys and cities that adapt to heatwaves and floods.',
      fr: "Un air plus pur, des trajets plus courts et des villes qui s'adaptent aux canicules et aux crues.",
      ar: 'هواء أنقى ورحلات أقصر ومدن تتكيّف مع موجات الحر والفيضانات.',
    },
    fact: {
      en: 'The moving lights you see are shared autonomous shuttles — the model assumes almost no private cars.',
      fr: "Les points lumineux en mouvement sont des navettes autonomes partagées : la maquette suppose presque aucune voiture privée.",
      ar: 'الأضواء المتحركة التي تراها حافلات ذاتية القيادة مشتركة؛ إذ يفترض المجسّم غياب السيارات الخاصة تقريباً.',
    },
    today: {
      en: 'Today: several cities already run digital twins and smart grids at district scale.',
      fr: "Aujourd'hui : plusieurs villes exploitent déjà des jumeaux numériques et des réseaux intelligents à l'échelle de quartiers.",
      ar: 'اليوم: تشغّل مدن عدة بالفعل توائم رقمية وشبكات ذكية على مستوى الأحياء.',
    },
  },
  {
    id: 'hyperloop', world: 'future', hall: 'mobility', year: '≈ 2042', readiness: 2,
    title: { en: 'Vacuum-Tube Maglev Capsule', fr: 'Capsule maglev en tube sous vide', ar: 'كبسولة المغناطيس في الأنبوب المفرّغ' },
    place: { en: 'Inter-city corridors', fr: 'Corridors interurbains', ar: 'الممرات بين المدن' },
    people: { en: 'Magnetic levitation · vacuum engineering', fr: 'Lévitation magnétique · ingénierie du vide', ar: 'الرفع المغناطيسي · هندسة الفراغ' },
    summary: {
      en: 'A passenger capsule levitates on magnets inside a low-pressure tube. With almost no air resistance or friction, it could link cities hundreds of kilometres apart in well under an hour, powered by solar panels on the tube.',
      fr: "Une capsule de passagers lévite sur des aimants dans un tube à basse pression. Presque sans résistance de l'air ni frottement, elle pourrait relier des villes distantes de centaines de kilomètres en bien moins d'une heure, alimentée par des panneaux solaires posés sur le tube.",
      ar: 'كبسولة ركاب ترتفع بالمغناطيس داخل أنبوب منخفض الضغط. ومع انعدام شبه تام لمقاومة الهواء والاحتكاك، قد تربط مدناً تفصلها مئات الكيلومترات في أقل من ساعة، بطاقة ألواح شمسية فوق الأنبوب.',
    },
    impact: {
      en: 'Fast travel without the emissions of short-haul flights.',
      fr: "Voyager vite sans les émissions des vols court-courriers.",
      ar: 'سفر سريع دون انبعاثات رحلات الطيران القصيرة.',
    },
    fact: {
      en: 'Real maglev trains already run in commercial service — the vacuum tube is the speculative part.',
      fr: "Des trains maglev circulent déjà commercialement : c'est le tube sous vide qui reste spéculatif.",
      ar: 'تعمل قطارات الرفع المغناطيسي تجارياً بالفعل؛ أما الأنبوب المفرّغ فهو الجزء التخيّلي.',
    },
    today: {
      en: 'Today: maglev lines operate in China, Japan and South Korea; low-pressure tube tests remain experimental.',
      fr: "Aujourd'hui : des lignes maglev fonctionnent en Chine, au Japon et en Corée du Sud ; les tubes basse pression restent expérimentaux.",
      ar: 'اليوم: تعمل خطوط الرفع المغناطيسي في الصين واليابان وكوريا الجنوبية، وما زالت أنابيب الضغط المنخفض تجريبية.',
    },
  },
  {
    id: 'air-taxi', world: 'future', hall: 'mobility', year: '≈ 2035', readiness: 4,
    title: { en: 'Electric Air Taxi', fr: 'Taxi aérien électrique', ar: 'التاكسي الجوي الكهربائي' },
    place: { en: 'Rooftop "vertiports" across the city', fr: 'Des « vertiports » sur les toits de la ville', ar: '«مطارات عمودية» فوق أسطح المدينة' },
    people: { en: 'Electric propulsion · batteries · air-traffic automation', fr: 'Propulsion électrique · batteries · contrôle aérien automatisé', ar: 'الدفع الكهربائي · البطاريات · أتمتة الحركة الجوية' },
    summary: {
      en: 'A quiet, battery-powered aircraft with six rotors takes off vertically from a rooftop and flies four passengers across the city. Many small electric motors make it far quieter and simpler than a helicopter.',
      fr: "Un aéronef silencieux à batteries et à six rotors décolle verticalement d'un toit et transporte quatre passagers à travers la ville. Ses nombreux petits moteurs électriques le rendent bien plus silencieux et simple qu'un hélicoptère.",
      ar: 'طائرة هادئة تعمل بالبطاريات بستة دوّارات، تقلع عمودياً من سطح مبنى وتنقل أربعة ركاب عبر المدينة. ومحركاتها الكهربائية الصغيرة العديدة تجعلها أهدأ وأبسط كثيراً من المروحية.',
    },
    impact: {
      en: 'A new layer of urban transport above congested streets.',
      fr: "Une nouvelle couche de transport urbain au-dessus des rues encombrées.",
      ar: 'طبقة جديدة من النقل الحضري فوق الشوارع المزدحمة.',
    },
    fact: {
      en: 'If one rotor fails, the others compensate — redundancy is the key to its safety case.',
      fr: "Si un rotor tombe en panne, les autres compensent : la redondance est au cœur de sa sécurité.",
      ar: 'إذا تعطّل دوّار عوّضته البقية؛ فالتكرار هو أساس سلامتها.',
    },
    today: {
      en: 'Today: several eVTOL prototypes are flying and going through aviation certification.',
      fr: "Aujourd'hui : plusieurs prototypes eVTOL volent et sont en cours de certification aéronautique.",
      ar: 'اليوم: تطير عدة نماذج أولية من هذه الطائرات وتخضع لإجراءات الاعتماد الجوي.',
    },
  },
  {
    id: 'nanobots', world: 'future', hall: 'biomed', year: '≈ 2055', readiness: 1,
    title: { en: 'Medical Nanorobots', fr: 'Nanorobots médicaux', ar: 'الروبوتات النانوية الطبية' },
    place: { en: 'Inside the human bloodstream', fr: 'Dans la circulation sanguine', ar: 'داخل مجرى الدم' },
    people: { en: 'Nanotechnology · DNA origami · oncology', fr: 'Nanotechnologies · origami d’ADN · oncologie', ar: 'تقنية النانو · أوريغامي الحمض النووي · علم الأورام' },
    summary: {
      en: 'Machines thousands of times smaller than a millimetre swim through blood vessels, recognise cancer cells by their surface markers and deliver medicine only where it is needed — sparing healthy tissue.',
      fr: "Des machines des milliers de fois plus petites qu'un millimètre nagent dans les vaisseaux, reconnaissent les cellules cancéreuses à leurs marqueurs de surface et délivrent le médicament uniquement là où il faut, épargnant les tissus sains.",
      ar: 'آلات أصغر من المليمتر بآلاف المرات تسبح في الأوعية الدموية، وتتعرّف على الخلايا السرطانية من علاماتها السطحية، وتوصل الدواء إلى موضعه فقط، فتسلم الأنسجة السليمة.',
    },
    impact: {
      en: 'Treatments with far fewer side effects, and diagnosis from inside the body.',
      fr: "Des traitements avec beaucoup moins d'effets secondaires, et un diagnostic depuis l'intérieur du corps.",
      ar: 'علاجات بآثار جانبية أقل بكثير، وتشخيص من داخل الجسم.',
    },
    fact: {
      en: 'This display is magnified about one million times: each red disc is a red blood cell, about 7–8 micrometres wide.',
      fr: "Cette vitrine est agrandie environ un million de fois : chaque disque rouge est un globule rouge d'environ 7 à 8 micromètres.",
      ar: 'هذا العرض مكبَّر نحو مليون مرة؛ فكل قرص أحمر خلية دم حمراء عرضها نحو 7 إلى 8 ميكرومترات.',
    },
    today: {
      en: 'Today: lipid nanoparticles deliver mRNA vaccines, and DNA "nanorobots" have worked in laboratory animals.',
      fr: "Aujourd'hui : des nanoparticules lipidiques délivrent les vaccins à ARNm, et des « nanorobots » d'ADN ont fonctionné chez l'animal de laboratoire.",
      ar: 'اليوم: توصل الجسيمات النانوية الدهنية لقاحات mRNA، ونجحت «روبوتات» نانوية من الحمض النووي في حيوانات المختبر.',
    },
  },
  {
    id: 'bioprinter', world: 'future', hall: 'biomed', year: '≈ 2048', readiness: 2,
    title: { en: 'Organ Bioprinter', fr: "Bio-imprimante d'organes", ar: 'الطابعة الحيوية للأعضاء' },
    place: { en: 'Regional transplant centres', fr: 'Centres régionaux de greffe', ar: 'مراكز زراعة الأعضاء الإقليمية' },
    people: { en: 'Tissue engineering · stem cells · 3D printing', fr: 'Ingénierie tissulaire · cellules souches · impression 3D', ar: 'هندسة الأنسجة · الخلايا الجذعية · الطباعة ثلاثية الأبعاد' },
    summary: {
      en: "Layer by layer, the printer deposits a 'bio-ink' made from the patient's own cells to build a heart with its own blood vessels. Because the cells are the patient's, the body would not reject the new organ.",
      fr: "Couche après couche, l'imprimante dépose une « bio-encre » faite des propres cellules du patient pour construire un cœur avec ses vaisseaux. Les cellules étant celles du patient, le corps ne rejetterait pas le nouvel organe.",
      ar: 'تُودِع الطابعة طبقةً تلو أخرى «حبراً حيوياً» مصنوعاً من خلايا المريض نفسه لبناء قلب بأوعيته الدموية. ولأن الخلايا خلاياه، فلن يرفض الجسم العضو الجديد.',
    },
    impact: {
      en: 'An end to transplant waiting lists.',
      fr: "La fin des listes d'attente pour les greffes.",
      ar: 'نهاية قوائم انتظار زراعة الأعضاء.',
    },
    fact: {
      en: 'Watch the model: the heart is printed from the bottom up, just as real bioprinters work today on small tissues.',
      fr: "Observez la maquette : le cœur s'imprime de bas en haut, comme le font déjà les bio-imprimantes pour de petits tissus.",
      ar: 'تأمّل المجسّم: يُطبع القلب من الأسفل إلى الأعلى، تماماً كما تعمل الطابعات الحيوية اليوم على أنسجة صغيرة.',
    },
    today: {
      en: 'Today: bioprinted skin, cartilage and small tissue samples are used in research; whole organs are not yet possible.',
      fr: "Aujourd'hui : peau, cartilage et petits tissus bio-imprimés servent à la recherche ; les organes entiers ne sont pas encore possibles.",
      ar: 'اليوم: يُستخدم الجلد والغضروف وعيّنات الأنسجة المطبوعة حيوياً في البحث، ولم تصبح الأعضاء الكاملة ممكنة بعد.',
    },
  },
  {
    id: 'fusion', world: 'future', hall: 'energy', year: '≈ 2050', readiness: 2,
    title: { en: 'Compact Fusion Power Plant', fr: 'Centrale à fusion compacte', ar: 'محطة الاندماج النووي المدمجة' },
    place: { en: 'One plant could power a city of a million homes', fr: "Une centrale pourrait alimenter une ville d'un million de foyers", ar: 'محطة واحدة قد تغذي مدينة من مليون منزل' },
    people: { en: 'Plasma physics · superconducting magnets', fr: 'Physique des plasmas · aimants supraconducteurs', ar: 'فيزياء البلازما · المغناطيسات فائقة التوصيل' },
    summary: {
      en: 'Inside a doughnut-shaped "tokamak", hydrogen plasma hotter than the core of the Sun is held by powerful magnets. When hydrogen nuclei fuse, they release enormous energy — with no carbon emissions and no long-lived high-level waste.',
      fr: "Dans un « tokamak » en forme d'anneau, un plasma d'hydrogène plus chaud que le cœur du Soleil est confiné par de puissants aimants. Quand les noyaux fusionnent, ils libèrent une énergie énorme — sans émissions de carbone ni déchets de haute activité à vie longue.",
      ar: 'داخل «توكاماك» على شكل حلقة، تُحبس بلازما هيدروجين أسخن من قلب الشمس بمغناطيسات قوية. وحين تندمج نوى الهيدروجين تُطلق طاقة هائلة، دون انبعاثات كربونية ولا نفايات عالية الإشعاع طويلة العمر.',
    },
    impact: {
      en: 'Abundant clean electricity from fuel found in seawater.',
      fr: "Une électricité propre et abondante tirée d'un combustible présent dans l'eau de mer.",
      ar: 'كهرباء نظيفة ووفيرة من وقود موجود في مياه البحر.',
    },
    fact: {
      en: 'In December 2022 the US National Ignition Facility produced more fusion energy than its lasers delivered to the target — a historic first.',
      fr: "En décembre 2022, le National Ignition Facility américain a produit plus d'énergie de fusion que ses lasers n'en avaient apporté à la cible — une première historique.",
      ar: 'في ديسمبر 2022 أنتج «المرفق الوطني للإشعال» الأمريكي طاقة اندماج تفوق ما أوصلته ليزراته إلى الهدف، في سابقة تاريخية.',
    },
    today: {
      en: 'Today: the international ITER tokamak is under construction in France; private compact designs are being built.',
      fr: "Aujourd'hui : le tokamak international ITER est en construction en France ; des projets privés compacts sont en cours.",
      ar: 'اليوم: يُبنى مفاعل «إيتر» الدولي في فرنسا، وتُشيَّد تصاميم خاصة مدمجة.',
    },
  },
  {
    id: 'quantum', world: 'future', hall: 'frontier', year: '≈ 2040', readiness: 3,
    title: { en: 'Fault-Tolerant Quantum Computer', fr: 'Ordinateur quantique tolérant aux fautes', ar: 'الحاسوب الكمومي المقاوم للأخطاء' },
    place: { en: 'Research centres and cloud data centres', fr: 'Centres de recherche et centres de données', ar: 'مراكز البحث ومراكز البيانات السحابية' },
    people: { en: 'Quantum physics · cryogenics · error correction', fr: 'Physique quantique · cryogénie · correction d’erreurs', ar: 'الفيزياء الكمومية · التبريد الفائق · تصحيح الأخطاء' },
    summary: {
      en: 'Its golden "chandelier" cools a chip to a few thousandths of a degree above absolute zero. Its qubits exploit superposition and entanglement to simulate molecules, design new materials and medicines, and solve problems beyond any classical computer.',
      fr: "Son « lustre » doré refroidit une puce à quelques millièmes de degré au-dessus du zéro absolu. Ses qubits exploitent superposition et intrication pour simuler des molécules, concevoir matériaux et médicaments, et résoudre des problèmes hors de portée des ordinateurs classiques.",
      ar: 'تبرّد «ثريّاه» الذهبية شريحةً إلى بضعة أجزاء من الألف من الدرجة فوق الصفر المطلق. وتستغل كيوبتاته التراكب والتشابك لمحاكاة الجزيئات وتصميم مواد وأدوية جديدة وحلّ مسائل تفوق قدرة أي حاسوب تقليدي.',
    },
    impact: {
      en: 'Faster discovery of drugs, batteries and fertilisers that today take decades of trial and error.',
      fr: "Découvrir plus vite médicaments, batteries et engrais qui demandent aujourd'hui des décennies d'essais.",
      ar: 'تسريع اكتشاف الأدوية والبطاريات والأسمدة التي تتطلب اليوم عقوداً من التجربة والخطأ.',
    },
    fact: {
      en: 'The machine is mostly refrigerator: the chip itself is smaller than a fingernail.',
      fr: "La machine est surtout un réfrigérateur : la puce elle-même est plus petite qu'un ongle.",
      ar: 'معظم الجهاز ثلاجة، أما الشريحة نفسها فأصغر من ظفر الإصبع.',
    },
    today: {
      en: 'Today: quantum processors with hundreds of noisy qubits exist; reliable error-corrected machines are the next step.',
      fr: "Aujourd'hui : il existe des processeurs de centaines de qubits bruités ; les machines fiables à correction d'erreurs sont la prochaine étape.",
      ar: 'اليوم: توجد معالجات كمومية بمئات الكيوبتات غير المستقرة، والخطوة التالية هي أجهزة موثوقة مصحَّحة الأخطاء.',
    },
  },
  {
    id: 'mars-base', world: 'future', hall: 'spacefuture', year: '≈ 2060', readiness: 1,
    title: { en: 'Ares Station — First Mars Settlement', fr: 'Station Arès — première colonie martienne', ar: 'محطة آريس — أول مستوطنة على المريخ' },
    place: { en: 'Arcadia Planitia, Mars', fr: 'Arcadia Planitia, Mars', ar: 'سهل أركاديا، المريخ' },
    people: { en: 'Space agencies · in-situ resource utilisation', fr: 'Agences spatiales · utilisation des ressources locales', ar: 'وكالات الفضاء · استغلال الموارد المحلية' },
    summary: {
      en: 'Pressurised domes shielded by Martian soil host a research crew. Underground ice is mined for water and oxygen, solar arrays and a small reactor provide power, and greenhouses grow food under LED light.',
      fr: "Des dômes pressurisés protégés par le sol martien abritent un équipage de chercheurs. La glace souterraine fournit eau et oxygène, panneaux solaires et petit réacteur l'énergie, et des serres cultivent la nourriture sous LED.",
      ar: 'قِباب مضغوطة محمية بتربة المريخ تؤوي طاقماً بحثياً. يُستخرج الجليد من تحت السطح لإنتاج الماء والأكسجين، وتوفّر الألواح الشمسية ومفاعل صغير الطاقة، وتُزرع الأغذية في دفيئات تحت إضاءة LED.',
    },
    impact: {
      en: 'Humanity becoming a multi-planetary species — and learning to live sustainably in extreme places.',
      fr: "L'humanité devient multiplanétaire — et apprend à vivre durablement dans des milieux extrêmes.",
      ar: 'أن تصبح البشرية متعددة الكواكب، وأن تتعلّم العيش المستدام في البيئات القاسية.',
    },
    fact: {
      en: "In 2021 NASA's MOXIE experiment on the Perseverance rover made oxygen from the Martian atmosphere.",
      fr: "En 2021, l'expérience MOXIE de la NASA, à bord du rover Perseverance, a produit de l'oxygène à partir de l'atmosphère martienne.",
      ar: 'في عام 2021 أنتجت تجربة «موكسي» التابعة لناسا على متن المركبة «برسيفيرانس» أكسجيناً من غلاف المريخ الجوي.',
    },
    today: {
      en: 'Today: rovers and a helicopter have explored Mars; crewed missions are being planned for the coming decades.',
      fr: "Aujourd'hui : des rovers et un hélicoptère ont exploré Mars ; des missions habitées sont envisagées pour les prochaines décennies.",
      ar: 'اليوم: استكشفت المريخَ مركباتٌ جوّالة ومروحية، وتُخطَّط بعثات مأهولة للعقود المقبلة.',
    },
  },
];
