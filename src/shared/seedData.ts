import { DEFAULT_BOOKING_SLOTS, type BlockedDateConfig, type BookingSlotConfig } from './validation';

export interface ProcedureStep {
  title: string;
  detail: string;
}

export interface TreatmentFaq {
  q: string;
  a: string;
}

export interface TreatmentOption {
  name: string;
  description: string;
}

export interface ClinicStat {
  label: string;
  value: string;
  note: string;
  isPublished: boolean;
}

export interface SeedTreatment {
  slug: string;
  title: string;
  category: string;
  shortDescription: string;
  overview: string;
  benefits: string[];
  options: TreatmentOption[];
  procedureSteps: ProcedureStep[];
  recoveryNotes: string;
  suitabilityNotes: string;
  faqs: TreatmentFaq[];
  seoTitle: string;
  seoDescription: string;
  imageUrl: string;
  displayOrder: number;
}

export interface SeedBlogPost {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  featuredImageUrl: string;
  readingTimeMinutes: number;
  seoTitle: string;
  seoDescription: string;
  isPublished: boolean;
}

export const CLINIC_IMAGES = {
  hero: '/src/assets/images/medical_hero_operatory_1797078712108.jpg',
  about: '/src/assets/images/medical_reception_lounge_1797078712178.jpg',
  consultation: '/src/assets/images/medical_consultation_suite_1797078712008.jpg',
  sterilisation: '/src/assets/images/medical_equipment_sterilisation_1797078714525.jpg',
  examination: '/src/assets/images/medical_clinical_examination_1797078713313.jpg',
  architecture: '/src/assets/images/medical_interior_architecture_1797078712587.jpg',
  // Legacy keys mapped to authentic clinical scenes for backward compatibility
  doctor: '',
  implants: '/src/assets/images/medical_consultation_suite_1797078712008.jpg',
  aligners: '/src/assets/images/medical_clinical_examination_1797078713313.jpg',
  operatory: '/src/assets/images/medical_equipment_sterilisation_1797078714525.jpg',
  demoBefore: '/assets/demo/dental-before-demo.jpg',
  demoAfter: '/assets/demo/dental-after-demo.jpg',
} as const;

export const INITIAL_CLINIC_STATS: ClinicStat[] = [
  {
    label: 'Clinical Disciplines',
    value: '12',
    note: 'Restorative, orthodontic, cosmetic & preventive care',
    isPublished: true,
  },
  {
    label: 'Consultation Model',
    value: '1-on-1',
    note: 'Unhurried evaluation & transparent care plans',
    isPublished: true,
  },
  {
    label: 'Clinic Availability',
    value: 'Mon – Sat',
    note: 'Morning & evening consultation sessions',
    isPublished: true,
  },
  {
    label: 'East Delhi Access',
    value: '110096',
    note: 'Main Road, Old Kondli, Mayur Vihar Phase 3',
    isPublished: true,
  },
];

export const INITIAL_TREATMENTS: SeedTreatment[] = [
  {
    slug: 'dental-implants',
    title: 'Dental Implants',
    category: 'Restorative',
    shortDescription:
      'Fixed tooth replacement solutions planned with diagnostic imaging to restore natural biting function and smile continuity.',
    overview:
      'Dental implants provide a stable, long-term foundation for replacing one or more missing teeth. At Dr Pawar Dental Hospital, implant planning begins with a thorough oral examination and radiographic assessment of jawbone volume and gum health before discussing suitable restorative options.',
    benefits: [
      'Preserves neighbouring healthy teeth without grinding them down for bridge support',
      'Helps maintain jawbone volume and natural facial contours after tooth loss',
      'Engineered for stable everyday chewing comfort and natural-looking aesthetics',
      'Fixed restoration that is brushed and cared for alongside natural teeth',
    ],
    options: [
      {
        name: 'Single-Tooth Implant & Crown',
        description:
          'An individual titanium fixture supporting a custom shade-matched ceramic crown to replace one missing tooth.',
      },
      {
        name: 'Multiple-Tooth Implant Bridge',
        description:
          'Strategic implant placements supporting a fixed multi-unit bridge when several adjacent teeth are missing.',
      },
      {
        name: 'Implant-Supported Dentures',
        description:
          'Full-arch prostheses stabilised by implants to improve retention, speech clarity, and biting confidence.',
      },
    ],
    procedureSteps: [
      {
        title: 'Clinical & Radiographic Assessment',
        detail:
          'Evaluation of bone support, adjacent teeth, and medical history to determine suitability and treatment sequencing.',
      },
      {
        title: 'Implant Placement Under Local Anaesthesia',
        detail:
          'Careful placement of the biocompatible titanium fixture into the jawbone with attention to patient comfort and sterile protocols.',
      },
      {
        title: 'Healing & Integration Period',
        detail:
          'Guided follow-up visits while the surrounding bone heals securely around the implant.',
      },
      {
        title: 'Custom Crown Restoration',
        detail:
          'Fabrication and fitting of a shade-matched dental crown engineered for balanced bite alignment.',
      },
    ],
    recoveryNotes:
      'Mild tenderness or localised swelling may occur for two to three days following placement and is typically managed with cold compresses, soft foods, and clinician-prescribed guidance. Keeping the surgical site clean, avoiding smoking, and attending review appointments support healthy bone integration.',
    suitabilityNotes:
      'Suitability depends on jawbone density, gum health, and general medical conditions such as uncontrolled diabetes or tobacco use. An in-person clinical evaluation is required before confirming an implant plan.',
    faqs: [
      {
        q: 'How long does dental implant treatment take?',
        a: 'Timelines vary based on bone quality and healing response. Your dentist will outline the expected stages and follow-up schedule during consultation.',
      },
      {
        q: 'Is the procedure performed under anaesthesia?',
        a: 'Yes, local anaesthesia is routinely used to keep patients comfortable throughout implant placement.',
      },
      {
        q: 'How do I care for a dental implant long term?',
        a: 'Twice-daily gentle brushing, interdental cleaning around the crown margin, and scheduled dental hygiene check-ups keep surrounding gums healthy.',
      },
    ],
    seoTitle: 'Dental Implants in Mayur Vihar Phase 3, Delhi | Dr Pawar Dental Hospital',
    seoDescription:
      'Consult Dr Pawar Dental Hospital in Mayur Vihar Phase 3 for planned single-tooth, bridge, and implant-supported restorations.',
    imageUrl: CLINIC_IMAGES.implants,
    displayOrder: 1,
  },
  {
    slug: 'root-canal-treatment',
    title: 'Root Canal Treatment',
    category: 'Restorative',
    shortDescription:
      'Tooth-preserving endodontic care focused on relieving infection, cleaning internal canals, and restoring structural strength.',
    overview:
      'Root canal therapy treats inflammation or infection within the pulp chamber of a compromised tooth, allowing the natural tooth structure to be retained rather than extracted whenever clinically feasible.',
    benefits: [
      'Saves your natural tooth and maintains original chewing alignment',
      'Relieves persistent toothache and deep temperature sensitivity caused by pulp infection',
      'Prevents infection from spreading to neighbouring teeth or jawbone',
      'Restores everyday function when paired with a protective filling or crown',
    ],
    options: [
      {
        name: 'Conventional Endodontic Therapy',
        description:
          'Careful cleaning, shaping, and biocompatible sealing of infected canals across one or staged visits depending on clinical findings.',
      },
      {
        name: 'Endodontic Re-Treatment',
        description:
          'Re-evaluation and thorough re-disinfection of a previously treated tooth experiencing renewed symptoms or micro-leakage.',
      },
      {
        name: 'Post-Endodontic Core & Crown',
        description:
          'Structural reinforcement and protective ceramic crown restoration for molars and premolars bearing strong bite loads.',
      },
    ],
    procedureSteps: [
      {
        title: 'Diagnostic Evaluation & Digital X-Ray',
        detail:
          'Pinpointing the affected tooth, root canal anatomy, and extent of decay or periapical involvement.',
      },
      {
        title: 'Gentle Cleaning & Shaping',
        detail:
          'Removal of infected pulp tissue and thorough disinfection of the internal root canals under local anaesthesia.',
      },
      {
        title: 'Canal Sealing',
        detail:
          'Filling and sealing the cleaned canals with biocompatible endodontic material to help prevent reinfection.',
      },
      {
        title: 'Protective Restoration',
        detail:
          'Placement of a permanent filling or custom dental crown to protect the treated tooth during everyday chewing.',
      },
    ],
    recoveryNotes:
      'The treated tooth may feel slightly tender to biting pressure for a few days as surrounding ligaments settle. Avoid biting hard nuts or sticky foods on the treated side until your permanent filling or protective crown is completed.',
    suitabilityNotes:
      'Recommended when deep decay, cracks, or trauma affect the inner nerve of a salvageable tooth. Number of appointments depends on tooth anatomy and clinical findings.',
    faqs: [
      {
        q: 'Does every root canal treated tooth need a crown?',
        a: 'Back teeth that bear heavy chewing forces frequently benefit from a protective crown; your clinician will advise based on remaining tooth structure.',
      },
      {
        q: 'Can I return to normal activities afterward?',
        a: 'Most patients resume regular daily routines soon after their visit while avoiding hard foods on the treated side until final restoration.',
      },
    ],
    seoTitle: 'Root Canal Treatment in Mayur Vihar Phase 3, Delhi | Dr Pawar Dental Hospital',
    seoDescription:
      'Gentle, tooth-preserving root canal care and protective crown restoration at Dr Pawar Dental Hospital, Old Kondli, Delhi.',
    imageUrl: CLINIC_IMAGES.operatory,
    displayOrder: 2,
  },
  {
    slug: 'teeth-whitening',
    title: 'Teeth Whitening',
    category: 'Cosmetic',
    shortDescription:
      'Clinically supervised shade brightening designed to address surface staining while protecting enamel and gum comfort.',
    overview:
      'Professional teeth whitening is performed under dental supervision to help reduce discolouration caused by tea, coffee, ageing, or dietary staining, following an enamel and gum health check.',
    benefits: [
      'Supervised gum isolation helps protect soft tissues during brightening',
      'Addresses tea, coffee, and surface dietary discolouration evenly',
      'Enamel-conscious protocols calibrated to individual sensitivity levels',
      'Conservative cosmetic enhancement with zero alteration to tooth shape',
    ],
    options: [
      {
        name: 'In-Clinic Supervised Whitening',
        description:
          'Controlled chairside application with protective gingival barrier for carefully monitored brightening.',
      },
      {
        name: 'Pre-Whitening Polish & Stain Removal',
        description:
          'Ultrasonic scaling and polishing prior to brightening to remove surface plaque and extrinsic deposits.',
      },
      {
        name: 'Desensitising Enamel Conditioning',
        description:
          'Post-treatment remineralising care to support enamel comfort after shade brightening.',
      },
    ],
    procedureSteps: [
      {
        title: 'Shade Assessment & Oral Check',
        detail:
          'Checking for cavities, gum sensitivity, or existing restorations that do not change shade with whitening gels.',
      },
      {
        title: 'Surface Preparation',
        detail:
          'Gentle cleaning and protective isolation of the gums and soft tissues prior to application.',
      },
      {
        title: 'Controlled Whitening Application',
        detail:
          'Monitored application of dentist-grade whitening agents tailored to tooth sensitivity levels.',
      },
      {
        title: 'Post-Care Guidance',
        detail:
          'Practical dietary and oral hygiene advice to help maintain brightness and manage any temporary sensitivity.',
      },
    ],
    recoveryNotes:
      'For 48 hours after whitening, limit deeply pigmented beverages such as black tea, coffee, red wine, or dark spices. If mild cold sensitivity appears, use lukewarm water and a gentle desensitising toothpaste as recommended.',
    suitabilityNotes:
      'Results vary by natural enamel shade and stain type. Existing crowns, veneers, or tooth-coloured fillings do not lighten with whitening treatments.',
    faqs: [
      {
        q: 'Will whitening cause tooth sensitivity?',
        a: 'Mild, temporary sensitivity can occur in some individuals and typically settles quickly. Your dentist adjusts the protocol to prioritise comfort.',
      },
      {
        q: 'Should I get scaling done before teeth whitening?',
        a: 'Often yes—removing tartar and surface deposits beforehand allows the whitening agent to contact enamel evenly.',
      },
    ],
    seoTitle: 'Professional Teeth Whitening in Mayur Vihar Phase 3 | Dr Pawar Dental Hospital',
    seoDescription:
      'Clinically supervised teeth whitening and stain care tailored for enamel comfort at Dr Pawar Dental Hospital, Delhi.',
    imageUrl: CLINIC_IMAGES.aligners,
    displayOrder: 3,
  },
  {
    slug: 'dental-braces',
    title: 'Dental Braces',
    category: 'Orthodontics',
    shortDescription:
      'Structured orthodontic alignment for crowded, spaced, or misaligned teeth across teens and adults.',
    overview:
      'Fixed orthodontic braces gradually guide teeth and jaw bite relationships into healthier alignment, improving both oral hygiene access and balanced chewing function.',
    benefits: [
      'Effectively addresses crowding, spacing, overbite, crossbite, and rotated teeth',
      'Easier daily brushing and flossing once overlapping teeth are aligned',
      'Supports balanced jaw contact and reduces uneven enamel wear',
      'Predictable clinician-monitored progression across all complexity levels',
    ],
    options: [
      {
        name: 'Conventional Metal Braces',
        description:
          'Durable stainless-steel brackets offering reliable orthodontic control for teen and adult alignment.',
      },
      {
        name: 'Tooth-Coloured Ceramic Braces',
        description:
          'Aesthetic ceramic brackets designed to blend more discreetly with natural enamel shade.',
      },
      {
        name: 'Self-Ligating Bracket Systems',
        description:
          'Low-friction clip mechanisms discussed during orthodontic evaluation when clinically suitable.',
      },
    ],
    procedureSteps: [
      {
        title: 'Orthodontic Records & Bite Study',
        detail:
          'Comprehensive evaluation of tooth alignment, jaw bite, and facial balance to map out appliance selection.',
      },
      {
        title: 'Bracket Placement',
        detail:
          'Precision bonding of metal or ceramic brackets and placement of initial orthodontic archwires.',
      },
      {
        title: 'Scheduled Adjustments',
        detail:
          'Periodic progress visits to gently guide tooth movement and monitor gum health.',
      },
      {
        title: 'Retention Phase',
        detail:
          'Custom retainers provided after active treatment to help preserve the achieved alignment.',
      },
    ],
    recoveryNotes:
      'Mild pressure or lip irritation is normal for a few days after bracket bonding or wire adjustments. Soft meals, orthodontic wax on rubbing spots, thorough interdental brushing, and avoiding hard or sticky foods protect brackets throughout care.',
    suitabilityNotes:
      'Suitable for adolescents and adults with healthy gums and bone support. Treatment duration depends on the complexity of bite correction.',
    faqs: [
      {
        q: 'How often are adjustment visits required?',
        a: 'Routine orthodontic review visits are typically scheduled every four to six weeks depending on the treatment stage.',
      },
      {
        q: 'Are retainers needed after braces are removed?',
        a: 'Yes. Consistent retainer wear after active braces prevents teeth from gradually drifting back toward their original positions.',
      },
    ],
    seoTitle: 'Orthodontics & Dental Braces in Mayur Vihar Phase 3 | Dr Pawar Dental Hospital',
    seoDescription:
      'Structured metal, ceramic, and self-ligating dental braces for teens and adults at Dr Pawar Dental Hospital, East Delhi.',
    imageUrl: '',
    displayOrder: 4,
  },
  {
    slug: 'clear-aligners',
    title: 'Clear Aligners',
    category: 'Orthodontics',
    shortDescription:
      'Removable, discreet custom-fitted trays planned digitally for convenient everyday orthodontic alignment.',
    overview:
      'Clear aligners offer a low-visibility orthodontic option using a sequential series of removable transparent trays designed to move teeth incrementally.',
    benefits: [
      'Discreet transparent appearance suitable for working professionals and students',
      'Removable for meals, brushing, and flossing with no food restrictions',
      'Smooth trimmed edges minimise cheek and lip irritation',
      'Clinician-supervised milestone checks keep tooth movement safe and healthy',
    ],
    options: [
      {
        name: 'Single-Arch or Dual-Arch Aligner Therapy',
        description:
          'Custom sequential trays planned for mild to moderate crowding, spacing, or orthodontic relapse.',
      },
      {
        name: 'Attachment-Assisted Alignment',
        description:
          'Tooth-coloured composite grips placed selectively to guide rotational or vertical tooth movements.',
      },
      {
        name: 'Custom Clear Retainers',
        description:
          'Post-treatment retention trays engineered to preserve newly aligned arches.',
      },
    ],
    procedureSteps: [
      {
        title: 'Digital Assessment & Impressions',
        detail:
          'Capturing detailed dental records to evaluate whether aligners are clinically appropriate for your bite.',
      },
      {
        title: 'Staged Alignment Plan',
        detail:
          'Reviewing the sequence of aligner trays and expected wear milestones before starting.',
      },
      {
        title: 'Guided Tray Progression',
        detail:
          'Wearing trays as instructed and transitioning to subsequent sets alongside periodic dental reviews.',
      },
      {
        title: 'Long-Term Retention',
        detail:
          'Using prescribed retainers once tooth movement is complete to maintain alignment stability.',
      },
    ],
    recoveryNotes:
      'Each new tray set may feel snug for 24 to 48 hours as gentle pressure activates movement. Rinse trays with cool water (never hot water), brush teeth before reinserting after meals, and store aligners in their protective case.',
    suitabilityNotes:
      'Consistent daily wear (typically 20–22 hours per day) is essential for predictable progress. Certain complex bite discrepancies may be better addressed with fixed braces.',
    faqs: [
      {
        q: 'Can clear aligners be removed for meals?',
        a: 'Yes, aligners are removed while eating, drinking anything other than plain water, and brushing your teeth.',
      },
      {
        q: 'How many hours a day must aligners be worn?',
        a: 'Most treatment plans require 20 to 22 hours of consistent daily wear for teeth to track smoothly.',
      },
    ],
    seoTitle: 'Clear Aligners in Mayur Vihar Phase 3, Delhi | Dr Pawar Dental Hospital',
    seoDescription:
      'Discreet removable clear aligner orthodontics planned and monitored by clinicians at Dr Pawar Dental Hospital, Delhi.',
    imageUrl: CLINIC_IMAGES.aligners,
    displayOrder: 5,
  },
  {
    slug: 'crowns-and-bridges',
    title: 'Crowns & Bridges',
    category: 'Restorative',
    shortDescription:
      'Custom-crafted ceramic and metal-ceramic restorations to reinforce weakened teeth or bridge missing gaps.',
    overview:
      'Dental crowns encase and protect structurally weakened or root-canal-treated teeth, while fixed bridges restore one or more adjacent missing teeth anchored by neighbouring teeth or implants.',
    benefits: [
      'Shields heavily filled, fractured, or root-canal-treated teeth from splitting',
      'Closes empty spaces to stop adjacent teeth from tilting or drifting',
      'Shade-matched ceramic materials blend seamlessly with neighbouring enamel',
      'Restores balanced, comfortable chewing efficiency',
    ],
    options: [
      {
        name: 'All-Ceramic & Zirconia Crowns',
        description:
          'Metal-free, high-strength restorations offering lifelike translucency and smooth gum margins.',
      },
      {
        name: 'Porcelain-Fused-to-Metal (PFM) Crowns',
        description:
          'Time-tested restorative option pairing a supportive metal core with a tooth-coloured ceramic exterior.',
      },
      {
        name: 'Fixed Dental Bridges',
        description:
          'Custom joined restorations spanning one or more missing teeth where implants are not chosen.',
      },
    ],
    procedureSteps: [
      {
        title: 'Restorative Evaluation',
        detail:
          'Assessing tooth structure, bite contacts, and suitable material options such as zirconia or porcelain-fused crowns.',
      },
      {
        title: 'Tooth Preparation & Impressions',
        detail:
          'Careful shaping of the tooth and recording accurate impressions along with natural shade matching.',
      },
      {
        title: 'Provisional Protection',
        detail:
          'Placement of a temporary restoration while the custom crown or bridge is crafted.',
      },
      {
        title: 'Final Fitting & Bite Calibration',
        detail:
          'Checking margins, comfort, and chewing harmony before final cementation.',
      },
    ],
    recoveryNotes:
      'After final cementation, wait an hour before eating and avoid sticky foods on the first day. Keep gum margins plaque-free with soft brushing, floss threaders or interdental brushes beneath bridge spans, and routine six-month reviews.',
    suitabilityNotes:
      'Material selection depends on tooth position, biting forces, and aesthetic priorities discussed with your clinician.',
    faqs: [
      {
        q: 'How should I care for a dental crown or bridge?',
        a: 'Brush twice daily, clean carefully around margins and under bridge spans as demonstrated, and keep routine dental check-ups.',
      },
    ],
    seoTitle: 'Dental Crowns & Bridges in Mayur Vihar Phase 3 | Dr Pawar Dental Hospital',
    seoDescription:
      'Custom zirconia, ceramic, and porcelain-fused dental crowns and fixed bridges at Dr Pawar Dental Hospital, Delhi.',
    imageUrl: '',
    displayOrder: 6,
  },
  {
    slug: 'scaling-and-polishing',
    title: 'Scaling & Polishing',
    category: 'Preventive',
    shortDescription:
      'Thorough ultrasonic removal of plaque and hardened calculus deposits to support healthy gums and fresh breath.',
    overview:
      'Routine professional scaling and polishing removes mineralised tartar that everyday brushing cannot reach, helping protect gums against inflammation and periodontal bone loss.',
    benefits: [
      'Clears stubborn plaque and hardened tartar along and beneath the gumline',
      'Helps calm bleeding gums, puffiness, and early gingivitis',
      'Reduces persistent odour caused by trapped bacterial deposits',
      'Leaves enamel smooth so fresh plaque adheres more slowly',
    ],
    options: [
      {
        name: 'Routine Preventive Ultrasonic Scaling',
        description:
          'Gentle six-month prophylaxis to keep gums firm and plaque-free.',
      },
      {
        name: 'Stain Polishing & Interdental Finishing',
        description:
          'Low-abrasion polishing paste to lift surface coffee, tea, or lifestyle stains.',
      },
      {
        name: 'Periodontal Deep Gum Maintenance',
        description:
          'Staged sub-gingival cleaning advised when deeper gum pockets or heavy calculus are detected.',
      },
    ],
    procedureSteps: [
      {
        title: 'Gum & Plaque Examination',
        detail:
          'Checking gum margins for bleeding, tartar accumulation, or early signs of gingivitis.',
      },
      {
        title: 'Ultrasonic Scaling',
        detail:
          'Gentle dislodging of calculus deposits above and along the gumline using sterilised ultrasonic tips.',
      },
      {
        title: 'Surface Polishing',
        detail:
          'Smoothing tooth surfaces to reduce light surface stains and slow fresh plaque adhesion.',
      },
      {
        title: 'Home Hygiene Guidance',
        detail:
          'Personalised brushing and interdental cleaning tips tailored to your gum health.',
      },
    ],
    recoveryNotes:
      'Gums may feel briefly tender or slightly sensitive to very cold drinks for 24 to 48 hours after heavy tartar removal. Warm saltwater rinses and gentle soft-bristle brushing help gum tissue settle quickly.',
    suitabilityNotes:
      'Generally recommended every six months as part of preventive dental maintenance, or more frequently if advised for gum care.',
    faqs: [
      {
        q: 'Does scaling weaken or loosen teeth?',
        a: 'No. Scaling removes hardened deposits that irritate gums. When heavy tartar is removed, teeth may briefly feel different, but clean gums heal firmer and healthier.',
      },
    ],
    seoTitle: 'Scaling & Polishing in Mayur Vihar Phase 3, Delhi | Dr Pawar Dental Hospital',
    seoDescription:
      'Ultrasonic teeth cleaning, tartar removal, and preventive gum maintenance at Dr Pawar Dental Hospital, East Delhi.',
    imageUrl: '',
    displayOrder: 7,
  },
  {
    slug: 'tooth-extraction',
    title: 'Tooth Extraction',
    category: 'Surgical',
    shortDescription:
      'Careful, gentle removal of severely damaged, non-restorable, or impacted wisdom teeth under sterile conditions.',
    overview:
      'While preserving natural teeth is always prioritised, extraction is performed safely when a tooth is severely fractured, impacted, or beyond restorative repair.',
    benefits: [
      'Resolves pain and infection from non-restorable or impacted teeth',
      'Protects neighbouring teeth from crowding or cyst formation caused by wisdom teeth',
      'Performed under effective local anaesthesia with sterile surgical protocols',
      'Atraumatic techniques help preserve surrounding bone for future replacement',
    ],
    options: [
      {
        name: 'Simple Tooth Extraction',
        description:
          'Controlled removal of fully erupted teeth that are severely decayed, loose, or fractured.',
      },
      {
        name: 'Impacted Wisdom Tooth Removal',
        description:
          'Planned minor oral surgery for angled, partially erupted, or recurrently inflamed third molars.',
      },
      {
        name: 'Socket Preservation Planning',
        description:
          'Gentle site care and discussion of future implant or bridge options when appropriate.',
      },
    ],
    procedureSteps: [
      {
        title: 'X-Ray & Medical Review',
        detail:
          'Reviewing root curvature, nearby nerves, and any medications or medical history prior to treatment.',
      },
      {
        title: 'Comfortable Local Anaesthesia',
        detail:
          'Ensuring thorough numbness of the area before beginning the procedure.',
      },
      {
        title: 'Atraumatic Tooth Removal',
        detail:
          'Controlled removal designed to preserve surrounding jawbone and promote smooth healing.',
      },
      {
        title: 'Aftercare & Replacement Discussion',
        detail:
          'Clear written healing instructions and discussion of future tooth replacement options where needed.',
      },
    ],
    recoveryNotes:
      'Bite gently on the placed gauze pad for 30 to 45 minutes to allow a stable healing clot. For the first 24 hours, choose cool soft foods, avoid vigorous spitting, rinsing, hot drinks, straws, or smoking, and follow prescribed care instructions.',
    suitabilityNotes:
      'Please inform the clinician of blood thinners, blood pressure, diabetes, or other ongoing medications before any surgical dental procedure.',
    faqs: [
      {
        q: 'What should I eat after an extraction?',
        a: 'Soft, cool-to-lukewarm foods are generally advised for the first 24 hours, avoiding hot drinks, smoking, or using a straw while the healing clot forms.',
      },
    ],
    seoTitle: 'Gentle Tooth & Wisdom Tooth Extraction in Mayur Vihar Phase 3 | Dr Pawar Dental',
    seoDescription:
      'Atraumatic tooth and impacted wisdom tooth extractions under sterile local anaesthesia at Dr Pawar Dental Hospital.',
    imageUrl: '',
    displayOrder: 8,
  },
  {
    slug: 'pediatric-dentistry',
    title: 'Pediatric Dentistry',
    category: 'Pediatric',
    shortDescription:
      'Calm, age-appropriate preventive check-ups, cavity care, and habit guidance tailored for children and young smiles.',
    overview:
      'Early positive dental visits build lifelong oral health habits. Pediatric consultations focus on gentle communication, cavity prevention, monitoring developing teeth, and guiding parents on daily brushing.',
    benefits: [
      'Builds calm, fear-free familiarity with dental visits from an early age',
      'Protects developing primary teeth needed for speech, nutrition, and jaw spacing',
      'Early detection of enamel demineralisation, cavities, or thumb-sucking habits',
      'Practical brushing and dietary routines tailored for growing families',
    ],
    options: [
      {
        name: 'First Dental Visit & Growth Check',
        description:
          'Gentle evaluation of erupting milk teeth, permanent tooth guidance, and jaw alignment.',
      },
      {
        name: 'Preventive Fluoride & Pit-Fissure Sealants',
        description:
          'Protective coatings over deep molar grooves to shield back teeth from decay.',
      },
      {
        name: 'Gentle Pediatric Restorations',
        description:
          'Child-friendly cavity management focused on comfort and preserving natural spacing.',
      },
    ],
    procedureSteps: [
      {
        title: 'Child-Friendly Introduction',
        detail:
          'Helping young patients feel relaxed and familiar with the dental environment at their own pace.',
      },
      {
        title: 'Growth & Cavity Check',
        detail:
          'Assessing milk teeth, emerging permanent teeth, and bite development.',
      },
      {
        title: 'Preventive Protection',
        detail:
          'Fluoride care, pit-and-fissure sealants, or gentle restorative care when clinically indicated.',
      },
      {
        title: 'Parent Guidance',
        detail:
          'Practical brushing techniques, nutrition tips, and scheduled recall check-ups.',
      },
    ],
    recoveryNotes:
      'After fluoride applications or sealants, children can return to school and play right away while avoiding sticky snacks for the rest of the day. Consistent parent-supervised brushing at bedtime makes the biggest difference in cavity prevention.',
    suitabilityNotes:
      'Children can begin routine dental check-ups early as milk teeth erupt so concerns are addressed gently and proactively.',
    faqs: [
      {
        q: 'Why is caring for milk teeth important if they fall out?',
        a: 'Healthy primary teeth help children chew comfortably, speak clearly, and hold space properly for incoming permanent teeth.',
      },
    ],
    seoTitle: 'Pediatric Dentistry in Mayur Vihar Phase 3, Delhi | Dr Pawar Dental Hospital',
    seoDescription:
      'Calm, child-friendly preventive check-ups, sealants, and cavity care at Dr Pawar Dental Hospital, Mayur Vihar Phase 3.',
    imageUrl: '',
    displayOrder: 9,
  },
  {
    slug: 'smile-makeover',
    title: 'Smile Makeover',
    category: 'Cosmetic',
    shortDescription:
      'Coordinated cosmetic and restorative treatment planning harmonised with tooth proportions, shade, and bite health.',
    overview:
      'A smile makeover combines selected conservative treatments—such as whitening, composite bonding, porcelain veneers, aligners, or crowns—into one cohesive, personalised plan grounded in long-term dental health.',
    benefits: [
      'Harmonises tooth shade, edge symmetry, spacing, and gumline proportions',
      'Prioritises foundational oral health and conservative enamel preservation',
      'Phased treatment blueprint tailored to individual goals and timelines',
      'Natural-looking aesthetics calibrated to facial features rather than artificial brightness',
    ],
    options: [
      {
        name: 'Conservative Composite Bonding',
        description:
          'Minimal-preparation resin artistry to refine chipped edges or close small front gaps.',
      },
      {
        name: 'Porcelain & Ceramic Veneers',
        description:
          'Ultra-thin custom shells crafted for stain resistance and refined tooth contours.',
      },
      {
        name: 'Combined Alignment & Brightening',
        description:
          'Sequencing clear aligners, gum health care, and whitening for balanced natural improvements.',
      },
    ],
    procedureSteps: [
      {
        title: 'Goals & Smile Analysis',
        detail:
          'Listening to what you wish to improve while evaluating tooth wear, symmetry, gumline contour, and bite.',
      },
      {
        title: 'Conservative Plan Design',
        detail:
          'Outlining step-by-step options, timelines, and expected maintenance before any treatment begins.',
      },
      {
        title: 'Phased Clinical Care',
        detail:
          'Addressing foundational gum or tooth health first, followed by planned aesthetic refinements.',
      },
      {
        title: 'Maintenance Follow-Up',
        detail:
          'Routine reviews and protective nightguards where indicated to preserve aesthetic restorations.',
      },
    ],
    recoveryNotes:
      'After aesthetic bonding or veneers, avoid biting pens, ice, or hard shells with front teeth. Maintain gentle non-abrasive brushing, routine polishing, and a nightguard if teeth grinding is present.',
    suitabilityNotes:
      'Every smile plan is individualised; foundational gum health and cavity control are always addressed before cosmetic procedures.',
    faqs: [
      {
        q: 'Can cosmetic improvements be done conservatively?',
        a: 'Yes, modern adhesive dentistry and orthodontics often allow meaningful enhancements while conserving healthy natural enamel.',
      },
    ],
    seoTitle: 'Smile Makeover & Cosmetic Dentistry in Mayur Vihar Phase 3 | Dr Pawar Dental',
    seoDescription:
      'Conservative cosmetic dentistry, veneers, bonding, and coordinated smile planning at Dr Pawar Dental Hospital, Delhi.',
    imageUrl: '',
    displayOrder: 10,
  },
  {
    slug: 'dentures',
    title: 'Dentures',
    category: 'Restorative',
    shortDescription:
      'Custom-fitted complete, partial, and implant-supported dentures designed for comfortable speech and chewing.',
    overview:
      'Well-fitted dentures restore facial support, clear speech, and everyday chewing comfort for patients missing several or all natural teeth.',
    benefits: [
      'Restores natural lip and cheek support for balanced facial aesthetics',
      'Improves speech clarity and ability to enjoy a varied nutritious diet',
      'Custom-calibrated bite reduces sore spots and improves everyday stability',
      'Flexible choices ranging from removable partials to implant-retained arches',
    ],
    options: [
      {
        name: 'Complete Acrylic Dentures',
        description:
          'Custom-contoured full upper or lower prostheses designed for natural appearance and balanced bite.',
      },
      {
        name: 'Cast Partial & Flexible Partial Dentures',
        description:
          'Targeted replacements filling multiple gaps while preserving remaining healthy natural teeth.',
      },
      {
        name: 'Implant-Retained Overdentures',
        description:
          'Removable dentures anchored onto implants for markedly enhanced chewing stability.',
      },
    ],
    procedureSteps: [
      {
        title: 'Oral Arch Assessment',
        detail:
          'Evaluating ridge support, gum tissues, and whether partial, complete, or implant-retained dentures fit best.',
      },
      {
        title: 'Precision Impressions & Bite Registration',
        detail:
          'Recording exact jaw relationships for natural lip support and balanced tooth contact.',
      },
      {
        title: 'Trial Fitting',
        detail:
          'Reviewing comfort, tooth alignment, and aesthetics prior to final laboratory processing.',
      },
      {
        title: 'Delivery & Adjustment Visits',
        detail:
          'Fine-tuning comfort spots during the initial adaptation period along with daily denture care guidance.',
      },
    ],
    recoveryNotes:
      'During the first two weeks, start with soft bite-sized foods chewed evenly on both sides and practise reading aloud to adapt smoothly. Remove dentures overnight to rest gum tissues and soak them in plain water or mild cleanser.',
    suitabilityNotes:
      'Mild adjustment visits are normal during the first few weeks with new dentures to ensure comfortable fit.',
    faqs: [
      {
        q: 'How should dentures be cleaned daily?',
        a: 'Rinse after meals, brush gently with a soft denture brush and non-abrasive cleanser, and soak overnight as advised.',
      },
    ],
    seoTitle: 'Custom Dentures in Mayur Vihar Phase 3, Delhi | Dr Pawar Dental Hospital',
    seoDescription:
      'Comfortable complete, partial, and implant-retained dentures crafted at Dr Pawar Dental Hospital, Old Kondli, Delhi.',
    imageUrl: '',
    displayOrder: 11,
  },
  {
    slug: 'general-dental-check-up',
    title: 'General Dental Check-up',
    category: 'Preventive',
    shortDescription:
      'Comprehensive oral examination, gum screening, and personalised preventive guidance for the entire family.',
    overview:
      'Routine general dental check-ups help detect early tooth decay, gum inflammation, enamel wear, and oral tissue changes before they require complex intervention.',
    benefits: [
      'Identifies silent early decay and gum inflammation before pain begins',
      'Helps prevent complex procedures through timely conservative care',
      'Includes bite assessment, restoration review, and oral hygiene coaching',
      'Clear written findings with zero pressure or unnecessary treatment',
    ],
    options: [
      {
        name: 'Comprehensive New-Patient Consultation',
        description:
          'Full medical history review, tooth-by-tooth charting, gum screening, and personalised care roadmap.',
      },
      {
        name: 'Six-Month Preventive Recall',
        description:
          'Routine check-up paired with scaling or early remineralisation care as needed.',
      },
      {
        name: 'Second-Opinion Diagnostic Review',
        description:
          'Unhurried clinical evaluation and transparent discussion of available dental alternatives.',
      },
    ],
    procedureSteps: [
      {
        title: 'Medical & Dental History Review',
        detail:
          'Understanding current concerns, sensitivities, and overall health factors affecting oral care.',
      },
      {
        title: 'Thorough Oral & Gum Examination',
        detail:
          'Checking every tooth, existing restoration, gum health, and jaw bite alignment.',
      },
      {
        title: 'Diagnostic Imaging When Needed',
        detail:
          'Targeted dental X-rays only when clinically necessary to view areas between teeth or below the gumline.',
      },
      {
        title: 'Clear Written Care Plan',
        detail:
          'Transparent explanation of findings, preventive advice, and any recommended follow-up options.',
      },
    ],
    recoveryNotes:
      'A diagnostic dental check-up requires zero downtime—you can resume work, meals, and normal daily activities immediately afterward.',
    suitabilityNotes:
      'Ideal for new patients, routine six-month visits, and anyone seeking a clear, pressure-free second opinion on their oral health.',
    faqs: [
      {
        q: 'How should I prepare for my first dental visit?',
        a: 'Bring a list of any current medications, previous dental X-rays if available, and any questions or symptoms you would like to discuss.',
      },
    ],
    seoTitle: 'General Dental Check-up in Mayur Vihar Phase 3 | Dr Pawar Dental Hospital',
    seoDescription:
      'Thorough preventive dental check-ups, gum screening, and transparent oral health planning at Dr Pawar Dental Hospital.',
    imageUrl: '',
    displayOrder: 12,
  },
];

export const INITIAL_BLOG_POSTS: SeedBlogPost[] = [
  {
    slug: 'understanding-dental-implants-planning-and-healing',
    title: 'Understanding Dental Implants: Clinical Planning, Healing & Long-Term Care',
    category: 'Dental Implants',
    excerpt:
      'A straightforward guide to how clinicians evaluate jawbone support, sequence implant placement, and help patients care for fixed restorations over time.',
    content: [
      'Losing a permanent tooth affects more than a gap in your smile. Over time, the surrounding jawbone receives less chewing stimulation and neighbouring teeth can gradually drift into the empty space, altering how your upper and lower teeth meet.',
      'A dental implant acts as a biocompatible replacement root placed gently into the jawbone. Once the surrounding bone heals securely around the fixture, a custom crown or bridge is fitted on top so the tooth looks and functions closely like natural enamel.',
      'Safe implant planning always starts with an in-person clinical examination and diagnostic imaging. Your dentist assesses bone height, gum health, bite forces, and general health considerations such as blood sugar control or tobacco habits before recommending whether an implant is suitable.',
      'Long-term implant health relies on the same consistent habits that protect natural teeth: gentle twice-daily brushing, cleaning carefully around the gum margin with interdental brushes or floss, and keeping routine professional hygiene visits.',
      'Note: This educational overview provides general dental awareness only. Suitability and timelines vary per individual and are confirmed strictly after direct clinical evaluation.',
    ].join('\n\n'),
    featuredImageUrl: CLINIC_IMAGES.implants,
    readingTimeMinutes: 4,
    seoTitle: 'Understanding Dental Implants: Planning & Care | Dr Pawar Dental Hospital',
    seoDescription:
      'Learn how dental implants are evaluated, placed, and maintained for long-term oral health in our patient education guide.',
    isPublished: true,
  },
  {
    slug: 'daily-oral-hygiene-preventing-gum-inflammation',
    title: 'Daily Oral Hygiene: Practical Habits That Prevent Gum Inflammation',
    category: 'Oral Hygiene',
    excerpt:
      'Why bleeding gums are an early warning sign, how plaque hardens into tartar, and the simple brushing and interdental habits that keep gums healthy.',
    content: [
      'Healthy gums should appear firm and pale pink and should not routinely bleed during gentle brushing. Noticeable bleeding or tenderness along the gumline is often an early sign of gingivitis—reversible gum inflammation caused by undisturbed plaque buildup.',
      'Plaque is a soft bacterial film that forms continuously along tooth surfaces. When missed near the gum margin or between teeth, minerals in saliva gradually harden it into calculus (tartar), which can no longer be removed by a toothbrush alone.',
      'Using a soft-bristled brush angled gently at 45 degrees toward the gumline for two full minutes twice daily cleans enamel without wearing down delicate tissue. Pairing brushing with daily flossing or appropriately sized interdental brushes addresses the tight contact spaces where decay and gum irritation commonly begin.',
      'Routine professional scaling and polishing every six months—or at intervals recommended by your dentist—removes hardened deposits early and allows silent changes to be detected before discomfort develops.',
      'Note: General preventive dental guidance. If you experience persistent gum bleeding, swelling, or tooth mobility, schedule an in-person examination.',
    ].join('\n\n'),
    featuredImageUrl: CLINIC_IMAGES.operatory,
    readingTimeMinutes: 3,
    seoTitle: 'Daily Oral Hygiene & Gum Care Guide | Dr Pawar Dental Hospital',
    seoDescription:
      'Practical daily brushing, interdental cleaning, and preventive scaling insights for healthier gums from Dr Pawar Dental Hospital.',
    isPublished: true,
  },
  {
    slug: 'conservative-cosmetic-dentistry-whitening-and-aligners',
    title: 'Conservative Cosmetic Dentistry: Choosing Between Whitening, Bonding & Aligners',
    category: 'Cosmetic Dentistry',
    excerpt:
      'How modern aesthetic dentistry balances shade brightening, edge refinement, and alignment while keeping natural enamel preservation at the centre.',
    content: [
      'Thoughtful cosmetic dentistry begins with healthy gums and cavity-free teeth. Rather than rushing into aggressive tooth reshaping, conservative aesthetic planning explores the least invasive way to achieve natural balance.',
      'When teeth are well-aligned but darkened by tea, coffee, or everyday staining, clinically supervised teeth whitening can brighten natural enamel safely while protecting sensitive gum margins. Keep in mind that existing fillings or ceramic crowns do not change shade with whitening gels.',
      'For minor edge chips or small spaces between front teeth, tooth-coloured composite bonding blends directly onto enamel with minimal alteration. When crowding or rotated teeth affect both appearance and cleaning access, clear aligners or braces move natural teeth into healthier alignment without cutting away tooth structure.',
      'During a smile consultation, your clinician evaluates bite stability, enamel thickness, and your personal goals so you understand the benefits and maintenance of every option before deciding.',
      'Note: Aesthetic outcomes depend on individual enamel, bite, and oral health. Consult a dentist in person before starting any whitening or cosmetic procedure.',
    ].join('\n\n'),
    featuredImageUrl: CLINIC_IMAGES.aligners,
    readingTimeMinutes: 4,
    seoTitle: 'Conservative Cosmetic Dentistry Guide | Dr Pawar Dental Hospital',
    seoDescription:
      'Compare supervised teeth whitening, composite bonding, and clear aligners in our enamel-first cosmetic dental guide.',
    isPublished: true,
  },
  {
    slug: 'childrens-first-dental-visit-and-cavity-prevention',
    title: "Children's Dentistry: Making Early Dental Visits Calm & Cavity-Free",
    category: "Children's Dentistry",
    excerpt:
      'Why healthy milk teeth matter for growing jaws, how parents can prevent dental anxiety, and simple bedtime routines that protect young enamel.',
    content: [
      'Many parents wonder whether primary (milk) teeth require full dental care since they eventually shed. In reality, healthy milk teeth play three vital roles: supporting comfortable chewing during crucial growth years, guiding clear speech development, and holding natural space for incoming permanent teeth.',
      'Introducing children to the dental clinic early—before a toothache ever occurs—turns dental visits into a calm, ordinary routine. Speaking neutrally about the visit and avoiding words that suggest pain helps children arrive curious rather than anxious.',
      'At home, the bedtime brush is the most important habit of the day. Saliva flow slows down overnight, so milk, juices, or snacks left on teeth after brushing allow cavity-causing acids to act for hours. Using an age-appropriate pea-sized amount of fluoridated toothpaste under parent supervision protects young enamel effectively.',
      'During preventive pediatric visits, your dentist monitors tooth eruption, checks deep molar grooves where food traps easily, and discusses sealants or fluoride protection only when clinically helpful.',
      'Note: This article provides general parent education. Schedule a pediatric oral examination for advice tailored to your child.',
    ].join('\n\n'),
    featuredImageUrl: CLINIC_IMAGES.about,
    readingTimeMinutes: 3,
    seoTitle: "Children's Dental Care & Early Visits Guide | Dr Pawar Dental Hospital",
    seoDescription:
      "Learn how to make children's dental visits calm and protect developing milk teeth with practical preventive care.",
    isPublished: true,
  },
  {
    slug: 'when-does-a-toothache-need-root-canal-care',
    title: 'When Does a Toothache Need a Root Canal vs. a Simple Filling?',
    category: 'Dental Treatments',
    excerpt:
      'Understanding the difference between shallow enamel decay and deep nerve inflammation, and why early assessment often preserves more tooth structure.',
    content: [
      'Not every sensitive or aching tooth requires a root canal. Sensitivity to cold water or sweets can stem from early surface decay, worn enamel, gum recession, or a loose filling—issues that are often resolved comfortably with conservative preventive or restorative care.',
      'When decay penetrates deeply through the outer enamel and middle dentine layer into the inner pulp chamber, bacteria irritate the living nerve tissue inside the tooth. Common signs include lingering ache after hot or cold drinks, pain when biting down, or throbbing discomfort that interrupts sleep.',
      'A clinical examination paired with a targeted dental X-ray allows the dentist to see how close decay sits to the nerve and whether surrounding bone shows inflammation. If the pulp can no longer heal on its own, root canal therapy cleans and seals the internal canals so the natural tooth can be preserved rather than extracted.',
      'Seeking evaluation early—as soon as sensitivity or food trapping begins—gives you the widest, simplest range of treatment options.',
      'Note: Dental symptoms cannot be diagnosed online. Please arrange an in-person clinical evaluation for any persistent tooth pain or swelling.',
    ].join('\n\n'),
    featuredImageUrl: CLINIC_IMAGES.hero,
    readingTimeMinutes: 4,
    seoTitle: 'Toothache: Filling vs. Root Canal Guide | Dr Pawar Dental Hospital',
    seoDescription:
      'Understand when tooth sensitivity needs a simple filling versus root canal therapy in our patient education guide.',
    isPublished: true,
  },
];

export const INITIAL_DOCTOR = {
  name: 'Dr. Tarun Pawar',
  roleTitle: 'Lead Dental Clinician',
  qualifications: 'Qualifications to be confirmed with hospital',
  specialisation: 'Multispeciality Dental Care (confirm details before launch)',
  experience: 'Clinical experience details to be verified with doctor',
  registrationNote: 'State Dental Council Registration — Pending Client Confirmation',
  bio: 'Dr. Tarun Pawar oversees patient consultations, conservative diagnosis, and personalised dental treatment planning at Dr Pawar Dental Hospital in Mayur Vihar Phase 3, Delhi. Verified academic degrees, clinical specialisations, and registration details can be updated directly from the hospital administration dashboard.',
  portraitUrl: '',
  verificationNote:
    'Profile credentials, official doctor photograph, and registration details are editable placeholders ready for confirmation by Dr. Tarun Pawar via the Admin Dashboard.',
};

export const INITIAL_GALLERY_ITEMS = [
  {
    title: 'Daylight Clinical Operatory Suite',
    category: 'Treatment Room',
    caption:
      'Illustrative medical reference view of a naturally lit dental treatment suite with ergonomic patient seating and uncluttered clinical ergonomics. Original hospital photographs can be uploaded anytime in Staff Admin.',
    beforeImageUrl: CLINIC_IMAGES.hero,
    afterImageUrl: CLINIC_IMAGES.hero,
    consentVerified: false,
    isIllustrative: true,
    displayOrder: 1,
  },
  {
    title: 'Reception Desk & Patient Waiting Lounge',
    category: 'Hospital Reception',
    caption:
      'Illustrative medical reference view of a calm reception and patient lounge designed to welcome individuals and families without clinical stress.',
    beforeImageUrl: CLINIC_IMAGES.about,
    afterImageUrl: CLINIC_IMAGES.about,
    consentVerified: false,
    isIllustrative: true,
    displayOrder: 2,
  },
  {
    title: 'Digital Radiograph & Consultation Suite',
    category: 'Consultation',
    caption:
      'Illustrative medical reference view showing visual radiograph review during an unhurried clinician-patient treatment discussion.',
    beforeImageUrl: CLINIC_IMAGES.consultation,
    afterImageUrl: CLINIC_IMAGES.consultation,
    consentVerified: false,
    isIllustrative: true,
    displayOrder: 3,
  },
  {
    title: 'Autoclave & Sterile Instrument Bay',
    category: 'Sterilisation & Hygiene',
    caption:
      'Illustrative medical reference view highlighting structured autoclave sterilisation cycles and sealed stainless steel clinical instrumentation.',
    beforeImageUrl: CLINIC_IMAGES.sterilisation,
    afterImageUrl: CLINIC_IMAGES.sterilisation,
    consentVerified: false,
    isIllustrative: true,
    displayOrder: 4,
  },
  {
    title: 'Precision Chairside Dental Examination',
    category: 'Clinical Care',
    caption:
      'Illustrative medical reference view depicting calm, detail-focused chairside examination with clinical lighting and protective protocols.',
    beforeImageUrl: CLINIC_IMAGES.examination,
    afterImageUrl: CLINIC_IMAGES.examination,
    consentVerified: false,
    isIllustrative: true,
    displayOrder: 5,
  },
  {
    title: 'Frosted-Glass Clinical Corridor',
    category: 'Hospital Architecture',
    caption:
      'Illustrative medical reference view of private frosted-glass treatment suites and quiet clinical circulation spaces.',
    beforeImageUrl: CLINIC_IMAGES.architecture,
    afterImageUrl: CLINIC_IMAGES.architecture,
    consentVerified: false,
    isIllustrative: true,
    displayOrder: 6,
  },
  {
    title: 'Interactive Comparison Viewer – Alignment Reference',
    category: 'Before & After Comparison',
    caption:
      'Temporary illustrative dental comparison demo illustrating interactive before-and-after inspection. Not an actual patient result. Both before and after images can be replaced anytime from the Admin Dashboard.',
    beforeImageUrl: CLINIC_IMAGES.demoBefore,
    afterImageUrl: CLINIC_IMAGES.demoAfter,
    consentVerified: false,
    isIllustrative: true,
    displayOrder: 10,
  },
];

export interface ClinicTiming {
  days: string;
  hours: string;
  note?: string;
}

export const HOME_FAQS: TreatmentFaq[] = [
  {
    q: 'How can I book an appointment?',
    a: 'You can submit your preferred treatment, date, and available time slot directly through the online Appointment Booking section on this website, call the reception desk, or message us on WhatsApp. Our team confirms your consultation slot promptly.',
  },
  {
    q: 'What dental treatments are available?',
    a: 'Multispeciality dental categories include Dental Implants, Root Canal Treatment, Teeth Whitening, Orthodontics & Braces, Clear Aligners, Crowns & Bridges, Scaling & Polishing, Tooth Extraction, Pediatric Dentistry, Smile Makeovers, Dentures, and General Dental Check-ups. Specific procedure availability is confirmed during consultation.',
  },
  {
    q: 'How should I prepare for my first dental visit?',
    a: 'Arrive 10 minutes early if possible and carry a list of any current medications, allergies, medical conditions, and recent dental X-rays if you have them. Feel free to note down any tooth sensitivity or questions you wish to discuss.',
  },
  {
    q: 'Are dental implants suitable for everyone?',
    a: 'Dental implants are a widely used tooth-replacement option, but suitability varies from person to person depending on jawbone support, gum health, and overall medical history. Only an in-person clinical examination and diagnostic imaging can determine the safest restorative choice for you.',
  },
  {
    q: 'Can I enquire about a dental concern before booking a full procedure?',
    a: 'Yes. You can use the Patient Concern Selector on our homepage or message our reception desk on WhatsApp to share your concern and request a callback. Please note that clinical diagnosis is always performed in person by the doctor.',
  },
  {
    q: 'How can I find the hospital?',
    a: 'Dr Pawar Dental Hospital is located at Main Road, Old Kondli, Mayur Vihar Phase 3, Delhi – 110096. Use the interactive map or click "Get Directions" in our Contact section to open live navigation via Google Maps.',
  },
];

export const INITIAL_SITE_SETTINGS = {
  key: 'primary',
  businessName: 'Dr Pawar Dental Hospital',
  addressLine1: 'Main Road, Old Kondli',
  addressLine2: 'Mayur Vihar Phase 3',
  city: 'Delhi',
  pincode: '110096',
  phone: '9013257881',
  whatsappNumber: '919013257881',
  email: 'appointments@drpawardental.in',
  googleProfileUrl: 'https://share.google/iVEN4daDcwW9xX6g',
  timings: [
    {
      days: 'Monday – Saturday (Morning)',
      hours: '09:30 AM – 01:30 PM',
      note: 'Confirm hours with hospital',
    },
    {
      days: 'Monday – Saturday (Evening)',
      hours: '04:00 PM – 08:00 PM',
      note: 'Confirm hours with hospital',
    },
    {
      days: 'Sunday',
      hours: 'By Prior Appointment',
      note: 'Call before visiting',
    },
  ] as ClinicTiming[],
  stats: INITIAL_CLINIC_STATS,
  bookingSlots: DEFAULT_BOOKING_SLOTS as BookingSlotConfig[],
  blockedDates: [] as BlockedDateConfig[],
  homeFaqs: HOME_FAQS,
  cghsStatus: 'Verification Pending — Confirm at Hospital Reception',
  cghsNote:
    'Central Government Health Scheme (CGHS) empanelment details, referral procedures, and eligible dental coverage are published only after direct verification with Dr Pawar Dental Hospital. Please call the reception desk prior to your visit to confirm current applicability.',
  dgehsStatus: 'Verification Pending — Confirm at Hospital Reception',
  dgehsNote:
    'Delhi Government Employees Health Scheme (DGEHS) empanelment status and documentation guidelines will be updated here once confirmed by hospital administration. Contact reception to verify before scheduling.',
};
