import type { Exhibit } from './types';

const wiki = (slug: string, label = 'Wikipedia') => ({ label, url: `https://en.wikipedia.org/wiki/${slug}` });

export const PAST_EXHIBITS: Exhibit[] = [
  // ═════════ HALL OF COMPUTING ═════════
  {
    id: 'difference-engine', world: 'past', hall: 'computing', year: '1822',
    title: { en: "Babbage's Difference Engine", fr: 'La machine à différences de Babbage', ar: 'آلة الفروق لتشارلز بابيج' },
    place: { en: 'London, United Kingdom', fr: 'Londres, Royaume-Uni', ar: 'لندن، المملكة المتحدة' },
    people: { en: 'Charles Babbage', fr: 'Charles Babbage', ar: 'تشارلز بابيج' },
    summary: {
      en: 'In 1822 Charles Babbage proposed a hand-cranked machine that would compute mathematical tables automatically, using columns of numbered wheels and the method of finite differences. A working demonstration section was assembled in 1832.',
      fr: "En 1822, Charles Babbage propose une machine à manivelle capable de calculer automatiquement des tables mathématiques, grâce à des colonnes de roues numérotées et à la méthode des différences finies. Une section de démonstration fonctionnelle est assemblée en 1832.",
      ar: 'اقترح تشارلز بابيج عام 1822 آلةً تُدار بذراع يدوية لحساب الجداول الرياضية تلقائياً، باستخدام أعمدة من العجلات المرقّمة وطريقة الفروق المنتهية. وجُمِّع جزء تجريبي عامل منها عام 1832.',
    },
    impact: {
      en: 'It was the first serious design for an automatic calculating machine — the conceptual ancestor of every computer.',
      fr: "C'est le premier projet sérieux de machine à calculer automatique, l'ancêtre conceptuel de tous les ordinateurs.",
      ar: 'كانت أول تصميم جادّ لآلة حاسبة آلية، والسَّلف المفاهيمي لكل الحواسيب.',
    },
    fact: {
      en: "Babbage never finished it. In 1991 London's Science Museum built his later Difference Engine No. 2 from the original drawings — and it worked.",
      fr: "Babbage ne l'a jamais achevée. En 1991, le Science Museum de Londres a construit sa Machine à différences n° 2 d'après les plans d'origine — et elle a fonctionné.",
      ar: 'لم يُكمل بابيج آلته قط. وفي عام 1991 بنى متحف العلوم في لندن «آلة الفروق رقم 2» وفق مخططاته الأصلية، فاشتغلت بنجاح.',
    },
    sources: [wiki('Difference_engine'), wiki('Charles_Babbage')],
  },
  {
    id: 'eniac', world: 'past', hall: 'computing', year: '1945',
    title: { en: 'ENIAC', fr: 'ENIAC', ar: 'حاسوب إينياك (ENIAC)' },
    place: { en: 'University of Pennsylvania, USA', fr: 'Université de Pennsylvanie, États-Unis', ar: 'جامعة بنسلفانيا، الولايات المتحدة' },
    people: {
      en: 'J. Presper Eckert, John Mauchly; programmers Kay McNulty, Betty Jennings, Betty Snyder, Marlyn Wescoff, Fran Bilas, Ruth Lichterman',
      fr: 'J. Presper Eckert, John Mauchly ; programmeuses Kay McNulty, Betty Jennings, Betty Snyder, Marlyn Wescoff, Fran Bilas, Ruth Lichterman',
      ar: 'جون بريسبر إيكرت وجون موكلي؛ والمبرمِجات كاي ماكنلتي وبيتي جينينغز وبيتي سنايدر ومارلين ويسكوف وفران بيلاس وروث ليشترمان',
    },
    summary: {
      en: 'Completed in 1945 and unveiled in February 1946, ENIAC was one of the first general-purpose electronic digital computers. It filled a room of about 167 m², weighed some 27 tonnes and used around 17,500 vacuum tubes.',
      fr: "Achevé en 1945 et présenté en février 1946, l'ENIAC fut l'un des premiers ordinateurs électroniques numériques polyvalents. Il occupait une salle d'environ 167 m², pesait près de 27 tonnes et utilisait environ 17 500 tubes à vide.",
      ar: 'اكتمل إينياك عام 1945 وكُشف عنه في فبراير 1946، وكان من أوائل الحواسيب الإلكترونية الرقمية متعددة الأغراض. شغل غرفةً مساحتها نحو 167 متراً مربعاً، ووزن قرابة 27 طناً، واستخدم نحو 17,500 صمام مفرّغ.',
    },
    impact: {
      en: 'It proved that electronic computing could be thousands of times faster than electromechanical machines.',
      fr: "Il a prouvé que le calcul électronique pouvait être des milliers de fois plus rapide que les machines électromécaniques.",
      ar: 'أثبت أن الحوسبة الإلكترونية قد تفوق الآلات الكهروميكانيكية سرعةً بآلاف المرات.',
    },
    fact: {
      en: 'ENIAC was programmed by six women who rewired it by hand with cables and switches — there was no stored program yet.',
      fr: "L'ENIAC était programmé par six femmes qui le recâblaient à la main avec des câbles et des interrupteurs : le programme enregistré n'existait pas encore.",
      ar: 'برمجت إينياك ست نساء أعدن توصيله يدوياً بالكوابل والمفاتيح، إذ لم يكن مفهوم البرنامج المخزَّن قد وُجد بعد.',
    },
    sources: [wiki('ENIAC'), { label: 'Britannica', url: 'https://www.britannica.com/technology/ENIAC' }],
  },
  {
    id: 'personal-computer', world: 'past', hall: 'computing', year: '1981',
    title: { en: 'IBM Personal Computer 5150', fr: "L'IBM Personal Computer 5150", ar: 'الحاسوب الشخصي IBM 5150' },
    place: { en: 'Boca Raton, Florida, USA', fr: 'Boca Raton, Floride, États-Unis', ar: 'بوكا راتون، فلوريدا، الولايات المتحدة' },
    people: { en: 'IBM team led by Don Estridge', fr: "Équipe IBM dirigée par Don Estridge", ar: 'فريق IBM بقيادة دون إستريدج' },
    summary: {
      en: 'Announced on 12 August 1981, the IBM PC ran an Intel 8088 processor at 4.77 MHz with 16 KB of memory in its base model. Its open architecture let other manufacturers build compatible machines.',
      fr: "Annoncé le 12 août 1981, l'IBM PC utilisait un processeur Intel 8088 à 4,77 MHz et 16 Ko de mémoire dans sa version de base. Son architecture ouverte a permis à d'autres fabricants de construire des machines compatibles.",
      ar: 'أُعلن عن حاسوب IBM الشخصي في 12 أغسطس 1981، وعمل بمعالج إنتل 8088 بسرعة 4.77 ميغاهرتز وذاكرة 16 كيلوبايت في طرازه الأساسي. وأتاحت بنيته المفتوحة لمصنّعين آخرين بناء أجهزة متوافقة معه.',
    },
    impact: {
      en: 'The "PC-compatible" standard it created brought computers into offices and homes worldwide.',
      fr: "Le standard « compatible PC » qu'il a créé a fait entrer l'ordinateur dans les bureaux et les foyers du monde entier.",
      ar: 'أدخل معيار «المتوافق مع PC» الذي أرساه الحاسوبَ إلى المكاتب والبيوت حول العالم.',
    },
    fact: {
      en: 'Most of its parts were off-the-shelf components, which is exactly why it could be cloned so easily.',
      fr: "La plupart de ses composants étaient disponibles dans le commerce — c'est précisément pour cela qu'il a pu être cloné si facilement.",
      ar: 'كانت معظم مكوّناته قطعاً متوفرة تجارياً، ولهذا تحديداً سهُل استنساخه.',
    },
    sources: [wiki('IBM_Personal_Computer'), wiki('Intel_8088')],
  },

  // ═════════ HALL OF COMMUNICATION ═════════
  {
    id: 'printing-press', world: 'past', hall: 'communication', year: 'c. 1440',
    title: { en: "Gutenberg's Printing Press", fr: "La presse d'imprimerie de Gutenberg", ar: 'مطبعة غوتنبرغ' },
    place: { en: 'Mainz, Holy Roman Empire', fr: 'Mayence, Saint-Empire romain germanique', ar: 'ماينتس، الإمبراطورية الرومانية المقدسة' },
    people: { en: 'Johannes Gutenberg', fr: 'Johannes Gutenberg', ar: 'يوهانس غوتنبرغ' },
    summary: {
      en: 'Around 1440 Johannes Gutenberg combined metal movable type, oil-based ink and a screw press adapted from wine-making. His Bible, finished around 1455, was printed in roughly 180 copies.',
      fr: "Vers 1440, Johannes Gutenberg associe caractères mobiles en métal, encre à base d'huile et presse à vis inspirée des pressoirs à vin. Sa Bible, achevée vers 1455, fut imprimée à environ 180 exemplaires.",
      ar: 'نحو عام 1440 جمع يوهانس غوتنبرغ بين الحروف المعدنية المتحركة والحبر الزيتي ومكبس لولبي مقتبس من معاصر النبيذ. وطُبع كتابه المقدس، الذي اكتمل نحو عام 1455، في قرابة 180 نسخة.',
    },
    impact: {
      en: 'Books became affordable; literacy, science and the spread of ideas accelerated across Europe and beyond.',
      fr: "Les livres deviennent abordables ; l'alphabétisation, la science et la diffusion des idées s'accélèrent en Europe et au-delà.",
      ar: 'صارت الكتب في المتناول، فتسارع انتشار القراءة والعلم والأفكار في أوروبا وخارجها.',
    },
    fact: {
      en: 'Movable type existed earlier in China (Bi Sheng, c. 1040) and Korea, where metal type was used before Gutenberg.',
      fr: "Les caractères mobiles existaient déjà en Chine (Bi Sheng, vers 1040) et en Corée, où l'on utilisait des caractères métalliques avant Gutenberg.",
      ar: 'عُرفت الحروف المتحركة قبل ذلك في الصين (بي شنغ، نحو 1040) وفي كوريا التي استخدمت الحروف المعدنية قبل غوتنبرغ.',
    },
    sources: [wiki('Printing_press'), wiki('Gutenberg_Bible')],
  },
  {
    id: 'telegraph', world: 'past', hall: 'communication', year: '1844',
    title: { en: 'The Morse Electric Telegraph', fr: 'Le télégraphe électrique de Morse', ar: 'التلغراف الكهربائي لمورس' },
    place: { en: 'Washington, D.C. – Baltimore, USA', fr: 'Washington – Baltimore, États-Unis', ar: 'واشنطن – بالتيمور، الولايات المتحدة' },
    people: { en: 'Samuel Morse, Alfred Vail', fr: 'Samuel Morse, Alfred Vail', ar: 'صموئيل مورس وألفريد فيل' },
    summary: {
      en: 'On 24 May 1844 Samuel Morse sent the message "What hath God wrought" over a line from Washington to Baltimore. Short and long pulses — Morse code — were recorded as marks on a moving paper tape.',
      fr: "Le 24 mai 1844, Samuel Morse envoie le message « What hath God wrought » sur une ligne reliant Washington à Baltimore. Impulsions courtes et longues — le code Morse — s'inscrivaient sur une bande de papier.",
      ar: 'في 24 مايو 1844 أرسل صموئيل مورس رسالة «What hath God wrought» عبر خط يصل واشنطن ببالتيمور. وكانت النبضات القصيرة والطويلة — شيفرة مورس — تُسجَّل علامات على شريط ورقي متحرك.',
    },
    impact: {
      en: 'For the first time, information travelled faster than any horse, train or ship.',
      fr: "Pour la première fois, l'information voyageait plus vite que n'importe quel cheval, train ou navire.",
      ar: 'لأول مرة انتقلت المعلومة أسرع من أي حصان أو قطار أو سفينة.',
    },
    fact: {
      en: 'By 1866 a cable across the Atlantic seabed linked Europe and America by telegraph.',
      fr: "Dès 1866, un câble posé au fond de l'Atlantique reliait l'Europe et l'Amérique par télégraphe.",
      ar: 'بحلول عام 1866 ربط كابل ممدود في قاع الأطلسي أوروبا بأمريكا تلغرافياً.',
    },
    sources: [wiki('Electrical_telegraph'), wiki('Morse_code')],
  },
  {
    id: 'telephone', world: 'past', hall: 'communication', year: '1876',
    title: { en: 'The Telephone', fr: 'Le téléphone', ar: 'الهاتف' },
    place: { en: 'Boston, USA', fr: 'Boston, États-Unis', ar: 'بوسطن، الولايات المتحدة' },
    people: { en: 'Alexander Graham Bell, Thomas Watson (and rival Elisha Gray)', fr: 'Alexander Graham Bell, Thomas Watson (et son rival Elisha Gray)', ar: 'ألكسندر غراهام بيل وتوماس واتسون (ومنافسه إليشا غراي)' },
    summary: {
      en: 'Bell received US patent 174,465 on 7 March 1876. Three days later he spoke the first words through it: "Mr. Watson, come here, I want to see you." The candlestick model on display is a typical early-20th-century design.',
      fr: "Bell obtient le brevet américain 174 465 le 7 mars 1876. Trois jours plus tard, il y prononce les premiers mots : « Mr. Watson, come here, I want to see you. » Le modèle « chandelier » exposé est typique du début du XXᵉ siècle.",
      ar: 'حصل بيل على براءة الاختراع الأمريكية رقم 174,465 في 7 مارس 1876، وبعد ثلاثة أيام نطق عبره أولى الكلمات: «سيد واتسون، تعال إلى هنا، أريد أن أراك». أما الطراز المعروض فهو تصميم «الشمعدان» الشائع مطلع القرن العشرين.',
    },
    impact: {
      en: 'Voice could cross cities and, later, oceans — reshaping business, family life and emergency help.',
      fr: "La voix pouvait traverser les villes puis les océans, transformant les affaires, la vie familiale et les secours.",
      ar: 'صار الصوت يعبر المدن ثم المحيطات، فتغيّرت التجارة والحياة الأسرية وخدمات النجدة.',
    },
    fact: {
      en: 'Elisha Gray filed a caveat for a similar device at the patent office on the very same day as Bell’s application.',
      fr: "Elisha Gray a déposé un avis de brevet pour un appareil similaire le même jour que la demande de Bell.",
      ar: 'قدّم إليشا غراي إشعاراً ببراءة جهاز مشابه في اليوم نفسه الذي قدّم فيه بيل طلبه.',
    },
    sources: [wiki('Invention_of_the_telephone'), wiki('Alexander_Graham_Bell')],
  },

  // ═════════ HALL OF TRANSPORT ═════════
  {
    id: 'rocket-locomotive', world: 'past', hall: 'transport', year: '1829',
    title: { en: "Stephenson's Rocket", fr: 'La Rocket de Stephenson', ar: 'قاطرة «روكيت» لستيفنسون' },
    place: { en: 'Newcastle & Rainhill, United Kingdom', fr: 'Newcastle et Rainhill, Royaume-Uni', ar: 'نيوكاسل ورينهِل، المملكة المتحدة' },
    people: { en: 'George and Robert Stephenson', fr: 'George et Robert Stephenson', ar: 'جورج وروبرت ستيفنسون' },
    summary: {
      en: 'Built in 1829, Rocket won the Rainhill Trials held to choose engines for the Liverpool and Manchester Railway. Its multi-tube boiler and blast-pipe exhaust set the pattern for steam locomotives for over a century.',
      fr: "Construite en 1829, la Rocket remporte les essais de Rainhill organisés pour choisir les machines du chemin de fer Liverpool–Manchester. Sa chaudière tubulaire et son échappement forcé ont servi de modèle aux locomotives à vapeur pendant plus d'un siècle.",
      ar: 'بُنيت «روكيت» عام 1829 وفازت في سباقات رينهِل لاختيار قاطرات سكة ليفربول–مانشستر. وصار مرجلها متعدد الأنابيب ونظام عادمها نموذجاً للقاطرات البخارية لأكثر من قرن.',
    },
    impact: {
      en: 'Railways shrank distances, moved industry, and made mass travel possible.',
      fr: "Le chemin de fer a raccourci les distances, porté l'industrie et rendu possible le voyage de masse.",
      ar: 'قلّصت السكك الحديدية المسافات ودفعت الصناعة وجعلت السفر الجماعي ممكناً.',
    },
    fact: {
      en: 'During the trials Rocket reached about 30 mph (48 km/h) — astonishing in 1829. The original is preserved at the National Railway Museum, York.',
      fr: "Pendant les essais, la Rocket atteint environ 48 km/h — prodigieux en 1829. L'original est conservé au National Railway Museum d'York.",
      ar: 'بلغت «روكيت» أثناء السباق نحو 48 كم/س، وهي سرعة مذهلة عام 1829. والقاطرة الأصلية محفوظة في المتحف الوطني للسكك الحديدية في يورك.',
    },
    sources: [wiki("Stephenson's_Rocket"), wiki('Rainhill_trials')],
  },
  {
    id: 'benz-motorwagen', world: 'past', hall: 'transport', year: '1886',
    title: { en: 'Benz Patent-Motorwagen', fr: 'La Benz Patent-Motorwagen', ar: 'عربة بنز ذات المحرك' },
    place: { en: 'Mannheim, Germany', fr: 'Mannheim, Allemagne', ar: 'مانهايم، ألمانيا' },
    people: { en: 'Carl Benz, Bertha Benz', fr: 'Carl Benz, Bertha Benz', ar: 'كارل بنز وبيرتا بنز' },
    summary: {
      en: 'Carl Benz filed patent DRP 37435 on 29 January 1886 for a "vehicle powered by a gas engine". The three-wheeler had a single-cylinder four-stroke engine mounted at the rear and a large horizontal flywheel.',
      fr: "Carl Benz dépose le brevet DRP 37435 le 29 janvier 1886 pour un « véhicule à moteur à gaz ». Ce tricycle possédait un moteur monocylindre à quatre temps monté à l'arrière et un grand volant horizontal.",
      ar: 'قدّم كارل بنز براءة الاختراع DRP 37435 في 29 يناير 1886 لـ«مركبة تعمل بمحرك غازي». وكانت عربة بثلاث عجلات بمحرك رباعي الأشواط أحادي الأسطوانة مثبّت في الخلف ودولاب موازنة أفقي كبير.',
    },
    impact: {
      en: 'It is widely regarded as the first practical automobile — the start of the motor age.',
      fr: "Elle est largement considérée comme la première automobile pratique — le début de l'ère du moteur.",
      ar: 'تُعدّ على نطاق واسع أول سيارة عملية، وبداية عصر المحرّكات.',
    },
    fact: {
      en: 'In August 1888 Bertha Benz drove it about 106 km from Mannheim to Pforzheim with her two sons — the first long-distance car journey.',
      fr: "En août 1888, Bertha Benz parcourt environ 106 km de Mannheim à Pforzheim avec ses deux fils : le premier long trajet en automobile.",
      ar: 'في أغسطس 1888 قادتها بيرتا بنز نحو 106 كيلومترات من مانهايم إلى فورتسهايم برفقة ابنيها، في أول رحلة طويلة بالسيارة.',
    },
    sources: [wiki('Benz_Patent-Motorwagen'), wiki('Bertha_Benz')],
  },
  {
    id: 'wright-flyer', world: 'past', hall: 'transport', year: '1903',
    title: { en: 'The Wright Flyer', fr: 'Le Wright Flyer', ar: 'طائرة الأخوين رايت' },
    place: { en: 'Kill Devil Hills, near Kitty Hawk, North Carolina, USA', fr: 'Kill Devil Hills, près de Kitty Hawk, Caroline du Nord', ar: 'كيل ديفيل هيلز قرب كيتي هوك، كارولاينا الشمالية' },
    people: { en: 'Orville and Wilbur Wright', fr: 'Orville et Wilbur Wright', ar: 'أورفيل وويلبر رايت' },
    summary: {
      en: 'On 17 December 1903 Orville Wright flew 36.5 metres in 12 seconds — the first controlled, sustained flight of a powered, heavier-than-air aircraft. Wilbur made the longest of the day’s four flights: 260 metres in 59 seconds.',
      fr: "Le 17 décembre 1903, Orville Wright vole 36,5 mètres en 12 secondes : le premier vol contrôlé et soutenu d'un avion motorisé plus lourd que l'air. Wilbur réalise le plus long des quatre vols du jour : 260 mètres en 59 secondes.",
      ar: 'في 17 ديسمبر 1903 طار أورفيل رايت 36.5 متراً في 12 ثانية، في أول طيران متحكَّم فيه ومستدام لطائرة آلية أثقل من الهواء. وحقق ويلبر أطول رحلات ذلك اليوم الأربع: 260 متراً في 59 ثانية.',
    },
    impact: {
      en: 'Within 66 years, flight would carry humans from a sand dune to the Moon.',
      fr: "En 66 ans, le vol mènera l'humain d'une dune de sable jusqu'à la Lune.",
      ar: 'خلال 66 عاماً فقط، نقل الطيرانُ الإنسانَ من كثيب رملي إلى سطح القمر.',
    },
    fact: {
      en: 'The original Flyer hangs in the Smithsonian National Air and Space Museum in Washington. A piece of its fabric flew to the Moon on Apollo 11.',
      fr: "Le Flyer original est exposé au National Air and Space Museum de Washington. Un morceau de sa toile est allé sur la Lune avec Apollo 11.",
      ar: 'تُعرض الطائرة الأصلية في المتحف الوطني للطيران والفضاء في واشنطن، وقد حملت «أبولو 11» قطعة من قماشها إلى القمر.',
    },
    sources: [wiki('Wright_Flyer'), { label: 'Smithsonian NASM', url: 'https://airandspace.si.edu/collection-objects/1903-wright-flyer/nasm_A19610048000' }],
  },

  // ═════════ HALL OF MEDICINE & SCIENCE ═════════
  {
    id: 'microscope', world: 'past', hall: 'science', year: '1665',
    title: { en: "Hooke's Compound Microscope", fr: 'Le microscope composé de Hooke', ar: 'مجهر روبرت هوك المركّب' },
    place: { en: 'London, England', fr: 'Londres, Angleterre', ar: 'لندن، إنجلترا' },
    people: { en: 'Robert Hooke (and later Antonie van Leeuwenhoek)', fr: 'Robert Hooke (puis Antonie van Leeuwenhoek)', ar: 'روبرت هوك (ثم أنطوني فان ليفينهوك)' },
    summary: {
      en: 'In his book Micrographia (1665), Robert Hooke published detailed drawings of what he saw through his compound microscope, lit by an oil lamp and a water-filled glass globe. Looking at cork, he named its tiny compartments "cells".',
      fr: "Dans son livre Micrographia (1665), Robert Hooke publie des dessins détaillés de ce qu'il observe au microscope composé, éclairé par une lampe à huile et un globe d'eau. En observant du liège, il nomme ses minuscules compartiments « cellules ».",
      ar: 'نشر روبرت هوك في كتابه «ميكروغرافيا» (1665) رسوماً دقيقة لما رآه عبر مجهره المركّب المُضاء بمصباح زيتي وكرة زجاجية مملوءة بالماء. وحين تأمّل الفلّين سمّى حجيراته الدقيقة «خلايا».',
    },
    impact: {
      en: 'A hidden world opened up: cells, microbes and, eventually, the germ theory of disease.',
      fr: "Un monde caché s'ouvre : cellules, microbes et, plus tard, la théorie microbienne des maladies.",
      ar: 'انفتح عالم خفيّ: الخلايا والميكروبات، ثم لاحقاً النظرية الجرثومية للأمراض.',
    },
    fact: {
      en: 'In the 1670s Antonie van Leeuwenhoek, using tiny single-lens microscopes, became the first person to describe bacteria and other microorganisms.',
      fr: "Dans les années 1670, Antonie van Leeuwenhoek, avec de minuscules microscopes à une seule lentille, est le premier à décrire bactéries et micro-organismes.",
      ar: 'في سبعينيات القرن السابع عشر صار أنطوني فان ليفينهوك، بمجاهر صغيرة أحادية العدسة، أول من وصف البكتيريا والكائنات الدقيقة.',
    },
    sources: [wiki('Micrographia'), wiki('Robert_Hooke')],
  },
  {
    id: 'penicillin', world: 'past', hall: 'science', year: '1928',
    title: { en: 'The Discovery of Penicillin', fr: 'La découverte de la pénicilline', ar: 'اكتشاف البنسلين' },
    place: { en: "St Mary's Hospital, London", fr: "Hôpital St Mary's, Londres", ar: 'مستشفى سانت ماري، لندن' },
    people: { en: 'Alexander Fleming; Howard Florey, Ernst Chain, Norman Heatley', fr: 'Alexander Fleming ; Howard Florey, Ernst Chain, Norman Heatley', ar: 'ألكسندر فليمنغ؛ هوارد فلوري وإرنست تشين ونورمان هيتلي' },
    summary: {
      en: 'In September 1928 Alexander Fleming noticed that a Penicillium mould contaminating a culture dish had killed the surrounding bacteria. In the 1940s an Oxford team led by Florey and Chain turned it into a mass-produced medicine.',
      fr: "En septembre 1928, Alexander Fleming remarque qu'une moisissure Penicillium ayant contaminé une boîte de culture a tué les bactéries autour d'elle. Dans les années 1940, une équipe d'Oxford menée par Florey et Chain en fait un médicament produit en masse.",
      ar: 'في سبتمبر 1928 لاحظ ألكسندر فليمنغ أن عفن «البنسليوم» الذي لوّث طبق مزرعة قد قتل البكتيريا المحيطة به. وفي الأربعينيات حوّله فريق من أكسفورد بقيادة فلوري وتشين إلى دواء يُنتَج على نطاق واسع.',
    },
    impact: {
      en: 'The first widely used antibiotic; antibiotics have since saved hundreds of millions of lives.',
      fr: "Premier antibiotique largement utilisé ; les antibiotiques ont depuis sauvé des centaines de millions de vies.",
      ar: 'أول مضاد حيوي يُستخدم على نطاق واسع، وقد أنقذت المضادات الحيوية منذئذٍ مئات الملايين من الأرواح.',
    },
    fact: {
      en: 'Fleming, Florey and Chain shared the 1945 Nobel Prize in Physiology or Medicine.',
      fr: "Fleming, Florey et Chain ont partagé le prix Nobel de physiologie ou médecine 1945.",
      ar: 'تقاسم فليمنغ وفلوري وتشين جائزة نوبل في الطب لعام 1945.',
    },
    sources: [wiki('History_of_penicillin'), { label: 'NobelPrize.org', url: 'https://www.nobelprize.org/prizes/medicine/1945/summary/' }],
  },
  {
    id: 'dna', world: 'past', hall: 'science', year: '1953',
    title: { en: 'The DNA Double Helix', fr: "La double hélice de l'ADN", ar: 'اللولب المزدوج للحمض النووي' },
    place: { en: "Cambridge & King's College London, UK", fr: "Cambridge et King's College de Londres", ar: 'كامبريدج وكلية كينغز في لندن' },
    people: { en: 'James Watson, Francis Crick, Rosalind Franklin, Maurice Wilkins, Raymond Gosling', fr: 'James Watson, Francis Crick, Rosalind Franklin, Maurice Wilkins, Raymond Gosling', ar: 'جيمس واتسون وفرانسيس كريك وروزاليند فرانكلين وموريس ويلكنز وريموند غوسلينغ' },
    summary: {
      en: "On 25 April 1953 the journal Nature published Watson and Crick's model of DNA as a double helix of paired bases. Their model relied on X-ray diffraction data from Rosalind Franklin and Raymond Gosling, including the famous Photo 51.",
      fr: "Le 25 avril 1953, la revue Nature publie le modèle de Watson et Crick : l'ADN est une double hélice de bases appariées. Leur modèle s'appuyait sur les données de diffraction X de Rosalind Franklin et Raymond Gosling, dont la célèbre Photo 51.",
      ar: 'في 25 أبريل 1953 نشرت مجلة «نيتشر» نموذج واتسون وكريك للحمض النووي بوصفه لولباً مزدوجاً من القواعد المتزاوجة. واعتمد نموذجهما على بيانات حيود الأشعة السينية لروزاليند فرانكلين وريموند غوسلينغ، ومنها «الصورة 51» الشهيرة.',
    },
    impact: {
      en: 'It explained how life copies itself, opening the way to genetics, biotechnology and genome sequencing.',
      fr: "Elle explique comment le vivant se recopie, ouvrant la voie à la génétique, aux biotechnologies et au séquençage du génome.",
      ar: 'فسّر كيف تنسخ الحياة نفسها، فمهّد الطريق لعلم الوراثة والتقنية الحيوية وقراءة الجينوم.',
    },
    fact: {
      en: 'Franklin died in 1958; the 1962 Nobel Prize went to Watson, Crick and Wilkins, and is not awarded posthumously.',
      fr: "Franklin est morte en 1958 ; le Nobel 1962 a été attribué à Watson, Crick et Wilkins, et il n'est pas décerné à titre posthume.",
      ar: 'تُوفّيت فرانكلين عام 1958، ومُنحت جائزة نوبل لعام 1962 لواتسون وكريك وويلكنز، وهي لا تُمنح بعد الوفاة.',
    },
    sources: [wiki('Molecular_Structure_of_Nucleic_Acids:_A_Structure_for_Deoxyribose_Nucleic_Acid', 'Nature, 1953 (Wikipedia)'), wiki('Photo_51')],
  },

  // ═════════ HALL OF ASTRONOMY & SPACE ═════════
  {
    id: 'galileo-telescope', world: 'past', hall: 'space', year: '1609',
    title: { en: "Galileo's Telescope", fr: 'La lunette de Galilée', ar: 'مقراب غاليليو' },
    place: { en: 'Padua, Republic of Venice', fr: 'Padoue, République de Venise', ar: 'بادوفا، جمهورية البندقية' },
    people: { en: 'Galileo Galilei', fr: 'Galilée', ar: 'غاليليو غاليلي' },
    summary: {
      en: 'In 1609 Galileo built his own improved telescopes after hearing of a Dutch invention. In January 1610 he discovered four moons orbiting Jupiter and published his observations in Sidereus Nuncius (March 1610).',
      fr: "En 1609, Galilée construit ses propres lunettes améliorées après avoir entendu parler d'une invention hollandaise. En janvier 1610, il découvre quatre lunes autour de Jupiter et publie ses observations dans le Sidereus Nuncius (mars 1610).",
      ar: 'بنى غاليليو عام 1609 مقاريبه المحسَّنة بعد سماعه عن اختراع هولندي. وفي يناير 1610 اكتشف أربعة أقمار تدور حول المشتري، ونشر أرصاده في كتاب «الرسول النجمي» (مارس 1610).',
    },
    impact: {
      en: 'Proof that not everything orbits the Earth — a turning point for the heliocentric model of Copernicus.',
      fr: "La preuve que tout ne tourne pas autour de la Terre : un tournant pour le modèle héliocentrique de Copernic.",
      ar: 'دليل على أن ليس كل شيء يدور حول الأرض، ونقطة تحوّل لصالح نموذج مركزية الشمس لكوبرنيكوس.',
    },
    fact: {
      en: 'Those four moons — Io, Europa, Ganymede and Callisto — are still called the Galilean moons.',
      fr: "Ces quatre lunes — Io, Europe, Ganymède et Callisto — sont toujours appelées les satellites galiléens.",
      ar: 'ما زالت تلك الأقمار الأربعة — آيو ويوروبا وغانيميد وكاليستو — تُسمّى «الأقمار الغاليلية».',
    },
    sources: [wiki('Sidereus_Nuncius'), wiki('Galilean_moons')],
  },
  {
    id: 'sputnik', world: 'past', hall: 'space', year: '1957',
    title: { en: 'Sputnik 1', fr: 'Spoutnik 1', ar: 'سبوتنيك 1' },
    place: { en: 'Baikonur Cosmodrome, USSR (today Kazakhstan)', fr: 'Cosmodrome de Baïkonour, URSS (Kazakhstan actuel)', ar: 'قاعدة بايكونور، الاتحاد السوفيتي (كازاخستان حالياً)' },
    people: { en: 'Sergei Korolev and the Soviet space programme', fr: 'Sergueï Korolev et le programme spatial soviétique', ar: 'سيرغي كوروليوف والبرنامج الفضائي السوفيتي' },
    summary: {
      en: 'Launched on 4 October 1957, Sputnik 1 was the first artificial satellite. A polished 58 cm sphere weighing 83.6 kg, it broadcast radio beeps from four antennas for 21 days.',
      fr: "Lancé le 4 octobre 1957, Spoutnik 1 est le premier satellite artificiel. Sphère polie de 58 cm pesant 83,6 kg, il émet des bips radio depuis quatre antennes pendant 21 jours.",
      ar: 'أُطلق سبوتنيك 1 في 4 أكتوبر 1957 ليكون أول قمر صناعي. كان كرة مصقولة قطرها 58 سم ووزنها 83.6 كغ، وبثّ إشارات لاسلكية عبر أربعة هوائيات لمدة 21 يوماً.',
    },
    impact: {
      en: 'It opened the Space Age and triggered the space race between the USSR and the USA.',
      fr: "Il ouvre l'ère spatiale et déclenche la course à l'espace entre l'URSS et les États-Unis.",
      ar: 'افتتح عصر الفضاء وأشعل سباق الفضاء بين الاتحاد السوفيتي والولايات المتحدة.',
    },
    fact: {
      en: 'Radio amateurs around the world could hear its signal. It burned up on re-entry on 4 January 1958.',
      fr: "Les radioamateurs du monde entier pouvaient capter son signal. Il s'est désintégré en rentrant dans l'atmosphère le 4 janvier 1958.",
      ar: 'كان هواة اللاسلكي حول العالم يلتقطون إشارته، واحترق عند عودته إلى الغلاف الجوي في 4 يناير 1958.',
    },
    sources: [wiki('Sputnik_1'), { label: 'NASA History', url: 'https://history.nasa.gov/sputnik/' }],
  },
  {
    id: 'lunar-module', world: 'past', hall: 'space', year: '1969',
    title: { en: 'Apollo 11 Lunar Module "Eagle"', fr: 'Le module lunaire « Eagle » d’Apollo 11', ar: 'المركبة القمرية «إيغل» لأبولو 11' },
    place: { en: 'Sea of Tranquillity, the Moon', fr: 'Mer de la Tranquillité, la Lune', ar: 'بحر السكون، القمر' },
    people: { en: 'Neil Armstrong, Buzz Aldrin, Michael Collins; NASA & Grumman', fr: 'Neil Armstrong, Buzz Aldrin, Michael Collins ; NASA et Grumman', ar: 'نيل آرمسترونغ وباز ألدرين ومايكل كولينز؛ ناسا وغرومان' },
    summary: {
      en: 'On 20 July 1969 the Lunar Module Eagle landed in the Sea of Tranquillity. Neil Armstrong and Buzz Aldrin walked on the Moon while Michael Collins orbited above in the command module Columbia.',
      fr: "Le 20 juillet 1969, le module lunaire Eagle se pose dans la mer de la Tranquillité. Neil Armstrong et Buzz Aldrin marchent sur la Lune pendant que Michael Collins tourne en orbite à bord du module de commande Columbia.",
      ar: 'في 20 يوليو 1969 هبطت المركبة القمرية «إيغل» في بحر السكون، ومشى نيل آرمسترونغ وباز ألدرين على سطح القمر بينما بقي مايكل كولينز في المدار على متن مركبة القيادة «كولومبيا».',
    },
    impact: {
      en: 'The first time humans set foot on another world, watched live by hundreds of millions of people.',
      fr: "La première fois que des humains posent le pied sur un autre monde, sous les yeux de centaines de millions de téléspectateurs.",
      ar: 'أول مرة تطأ فيها قدم الإنسان عالماً آخر، وتابعها مباشرةً مئات الملايين من البشر.',
    },
    fact: {
      en: 'The gold-coloured wrapping is not gold leaf but layers of thin, metal-coated insulation that protected the craft from extreme temperatures.',
      fr: "L'enveloppe dorée n'est pas de la feuille d'or mais des couches d'isolant fin métallisé, protégeant l'engin des températures extrêmes.",
      ar: 'الغلاف الذهبي اللون ليس ذهباً بل طبقات عازلة رقيقة مطلية بالمعدن، تحمي المركبة من درجات الحرارة القصوى.',
    },
    sources: [wiki('Apollo_11'), wiki('Apollo_Lunar_Module')],
  },
];
