/**
 * ============================================================================
 * GYM RPG — BIBLIOTECA PROFESIONAL DE EJERCICIOS Y PLANTILLAS (ETAPA 3)
 * ============================================================================
 */

export const MUSCLE_GROUPS = [
  { id: 'pecho',    name: 'Pecho',    icon: '🫁' },
  { id: 'espalda',  name: 'Espalda',  icon: '🦅' },
  { id: 'hombros',  name: 'Hombros',  icon: '🛡️' },
  { id: 'biceps',   name: 'Bíceps',   icon: '💪' },
  { id: 'triceps',  name: 'Tríceps',  icon: '🔱' },
  { id: 'piernas',  name: 'Piernas',  icon: '🦵' },
  { id: 'abdomen',  name: 'Abdomen',  icon: '🧱' },
  { id: 'cardio',   name: 'Cardio',   icon: '🫀' }
];

export const WEEKDAYS = [
  { id: 1, short: 'L', name: 'Lunes' },
  { id: 2, short: 'M', name: 'Martes' },
  { id: 3, short: 'X', name: 'Miércoles' },
  { id: 4, short: 'J', name: 'Jueves' },
  { id: 5, short: 'V', name: 'Viernes' },
  { id: 6, short: 'S', name: 'Sábado' },
  { id: 0, short: 'D', name: 'Domingo' }
];

export const EXERCISE_LIBRARY = [
  // ===================== PECHO =====================
  {
    id: 'press_banca_barra',
    name: 'Press de Banca con Barra',
    group: 'pecho',
    type: 'barra',
    equipment: 'Barra olímpica, discos y banco plano',
    primary: ['Pectoral mayor'],
    secondary: ['Tríceps', 'Deltoides anterior'],
    description: 'Ejercicio compuesto base para fuerza y masa del tren superior.',
    instructions: [
      'Retrae y deprime las escápulas apoyando firme la espalda alta y los pies en el suelo.',
      'Baja la barra de forma controlada hacia la línea media-baja del pecho con codos a ~45°.',
      'Empuja explosivamente hacia arriba y ligeramente atrás hasta bloquear con control.'
    ],
    variants: ['Press con pausa', 'Press en máquina Smith', 'Press con mancuernas'],
    defaultRest: 150
  },
  {
    id: 'press_inclinado_mancuernas',
    name: 'Press Inclinado con Mancuernas',
    group: 'pecho',
    type: 'mancuerna',
    equipment: 'Mancuernas y banco inclinado (30°)',
    primary: ['Pectoral superior (haz clavicular)'],
    secondary: ['Deltoides anterior', 'Tríceps'],
    description: 'Enfoca la parte superior del pecho con un recorrido natural e independiente por brazo.',
    instructions: [
      'Ajusta el banco a 30° para evitar cargar en exceso el hombro.',
      'Desciende las mancuernas hasta lograr un buen estiramiento a los lados del pecho.',
      'Empuja convergiendo suavemente arriba sin chocar las mancuernas.'
    ],
    variants: ['Press inclinado con barra', 'Press inclinado en máquina convergente'],
    defaultRest: 120
  },
  {
    id: 'aperturas_polea_pecdeck',
    name: 'Aperturas en Polea o Pec Deck',
    group: 'pecho',
    type: 'maquina',
    equipment: 'Máquina Pec Deck o cruce de poleas',
    primary: ['Pectoral mayor (aducción)'],
    secondary: ['Deltoides anterior'],
    description: 'Aislamiento con tensión constante para hipertrofia pectoral.',
    instructions: [
      'Mantén el pecho alto y los codos semiflexionados y fijos durante todo el recorrido.',
      'Junta las manos al frente apretando el pectoral durante 1 segundo.',
      'Abre lentamente controlando el estiramiento sin perder la postura escapular.'
    ],
    variants: ['Cruce de poleas bajas', 'Aperturas con mancuernas en banco'],
    defaultRest: 75
  },
  {
    id: 'fondos_pecho',
    name: 'Fondos en Paralelas (Pecho)',
    group: 'pecho',
    type: 'peso_corporal',
    equipment: 'Barras paralelas (opcional cinturón de lastre)',
    primary: ['Pectoral inferior', 'Pectoral mayor'],
    secondary: ['Tríceps', 'Deltoides anterior'],
    description: 'Movimiento de peso corporal de alto estímulo para pecho bajo y empuje.',
    instructions: [
      'Inclina el torso ligeramente hacia adelante y abre un poco los codos.',
      'Desciende hasta que los hombros queden paralelos a los codos sin dolor articular.',
      'Empuja firme manteniendo la inclinación para priorizar el pecho.'
    ],
    variants: ['Fondos asistidos en máquina', 'Fondos con lastre'],
    defaultRest: 120
  },
  {
    id: 'press_maquina_pecho',
    name: 'Press de Pecho en Máquina',
    group: 'pecho',
    type: 'maquina',
    equipment: 'Máquina de press sentado',
    primary: ['Pectoral mayor'],
    secondary: ['Tríceps', 'Deltoides anterior'],
    description: 'Empuje estable ideal para acumular volumen seguro cerca del fallo.',
    instructions: [
      'Ajusta el asiento para que los agarres queden a la altura media del pecho.',
      'Empuja extendiendo los brazos sin despegar los hombros del respaldo.',
      'Regresa despacio en 2–3 segundos hasta el estiramiento completo.'
    ],
    variants: ['Press unilateral en máquina', 'Press plano con mancuernas'],
    defaultRest: 90
  },

  // ===================== ESPALDA =====================
  {
    id: 'peso_muerto_convencional',
    name: 'Peso Muerto Convencional',
    group: 'espalda',
    type: 'barra',
    equipment: 'Barra olímpica y discos',
    primary: ['Cadena posterior', 'Erectores espinales', 'Glúteos'],
    secondary: ['Isquiotibiales', 'Trapecio', 'Antebrazos'],
    description: 'Levantamiento compuesto rey para fuerza general y densidad de espalda.',
    instructions: [
      'Coloca la barra sobre la mitad del pie, genera tensión abdominal y bloquea dorsales.',
      'Empuja el suelo con las piernas manteniendo la barra pegada a las espinillas.',
      'Extiende caderas y rodillas al unísono sin hiperextender la zona lumbar arriba.'
    ],
    variants: ['Peso muerto sumo', 'Peso muerto con barra hexagonal'],
    defaultRest: 180
  },
  {
    id: 'dominadas',
    name: 'Dominadas Pronas',
    group: 'espalda',
    type: 'peso_corporal',
    equipment: 'Barra de dominadas (opcional lastre o banda)',
    primary: ['Dorsal ancho'],
    secondary: ['Bíceps', 'Romboides', 'Trapecio inferior'],
    description: 'Tracción vertical de referencia para amplitud de espalda.',
    instructions: [
      'Sujeta la barra un poco más ancho que los hombros y cuélgate con escápulas activas.',
      'Lleva los codos hacia abajo y atrás buscando acercar el pecho a la barra.',
      'Desciende por completo controlando el movimiento sin balancearte.'
    ],
    variants: ['Dominadas supinas (chin-ups)', 'Dominadas neutras', 'Dominadas asistidas'],
    defaultRest: 120
  },
  {
    id: 'jalon_pecho',
    name: 'Jalón al Pecho en Polea',
    group: 'espalda',
    type: 'maquina',
    equipment: 'Torre de polea alta y barra ancha o agarre neutro',
    primary: ['Dorsal ancho'],
    secondary: ['Bíceps', 'Redondo mayor', 'Romboides'],
    description: 'Tracción vertical progresiva para desarrollar amplitud dorsal.',
    instructions: [
      'Asegura los muslos bajo el soporte e inclina el torso apenas 10–15°.',
      'Tira de la barra hacia la clavícula dirigiendo los codos hacia las costillas.',
      'Sube controladamente permitiendo el estiramiento dorsal arriba.'
    ],
    variants: ['Jalón agarre neutro cerrado', 'Jalón unilateral en polea'],
    defaultRest: 90
  },
  {
    id: 'remo_barra',
    name: 'Remo con Barra',
    group: 'espalda',
    type: 'barra',
    equipment: 'Barra olímpica y discos',
    primary: ['Espalda media', 'Dorsal ancho', 'Romboides'],
    secondary: ['Trapecio medio', 'Bíceps', 'Deltoides posterior'],
    description: 'Tracción horizontal pesada para grosor y fuerza de espalda.',
    instructions: [
      'Inclina el torso unos 45° manteniendo la espalda neutra y abdomen firme.',
      'Lleva la barra hacia la parte baja del esternón o el ombligo juntando escápulas.',
      'Baja con control sin perder la posición del torso.'
    ],
    variants: ['Remo Pendlay', 'Remo en barra T', 'Remo con pecho apoyado'],
    defaultRest: 120
  },
  {
    id: 'remo_polea_sentado',
    name: 'Remo Sentado en Polea',
    group: 'espalda',
    type: 'maquina',
    equipment: 'Polea baja y triángulo o barra neutra',
    primary: ['Dorsal ancho', 'Romboides', 'Trapecio medio'],
    secondary: ['Bíceps', 'Deltoides posterior'],
    description: 'Remo con tensión continua muy fácil de sobrecargar de forma segura.',
    instructions: [
      'Siéntate erguido con rodillas ligeramente flexionadas y pecho abierto.',
      'Jala el agarre hacia el abdomen manteniendo los codos cerca del cuerpo.',
      'Extiende hacia adelante con control evitando encorvar la zona lumbar.'
    ],
    variants: ['Remo con mancuerna a 1 mano', 'Remo en máquina Hammer'],
    defaultRest: 90
  },

  // ===================== HOMBROS =====================
  {
    id: 'press_militar_barra',
    name: 'Press Militar con Barra',
    group: 'hombros',
    type: 'barra',
    equipment: 'Barra olímpica y rack',
    primary: ['Deltoides anterior', 'Deltoides medio'],
    secondary: ['Tríceps', 'Trapecio superior', 'Core'],
    description: 'Empuje vertical estricto de pie para fuerza de hombros y estabilidad.',
    instructions: [
      'Aprieta glúteos y abdomen con la barra descansando sobre las clavículas.',
      'Empuja en línea vertical apartando ligeramente la barbilla y mete la cabeza al pasar.',
      'Desciende controlado hasta la posición inicial sin impulso de piernas.'
    ],
    variants: ['Press de hombro sentado con mancuernas', 'Press en máquina'],
    defaultRest: 120
  },
  {
    id: 'press_hombro_mancuernas',
    name: 'Press de Hombro con Mancuernas',
    group: 'hombros',
    type: 'mancuerna',
    equipment: 'Mancuernas y banco con respaldo casi vertical',
    primary: ['Deltoides anterior', 'Deltoides medio'],
    secondary: ['Tríceps', 'Trapecio'],
    description: 'Empuje vertical sentado con gran rango de movimiento y comodidad articular.',
    instructions: [
      'Coloca el respaldo a ~80° y sitúa los codos ligeramente adelantados (plano escapular).',
      'Empuja las mancuernas sobre la cabeza sin arquear la espalda baja.',
      'Baja con control hasta la altura de las orejas o barbilla.'
    ],
    variants: ['Press Arnold', 'Press unilateral de pie'],
    defaultRest: 90
  },
  {
    id: 'elevaciones_laterales',
    name: 'Elevaciones Laterales',
    group: 'hombros',
    type: 'mancuerna',
    equipment: 'Mancuernas o polea baja',
    primary: ['Deltoides lateral (medio)'],
    secondary: ['Trapecio superior'],
    description: 'Aislamiento clave para dar anchura y forma redondeada al hombro.',
    instructions: [
      'De pie con leve inclinación frontal, eleva los brazos hacia los costados.',
      'Detente a la altura de los hombros liderando con los codos, sin encoger trapecios.',
      'Desciende despacio resistiendo la gravedad.'
    ],
    variants: ['Elevaciones laterales en polea', 'Elevaciones laterales en máquina'],
    defaultRest: 60
  },
  {
    id: 'face_pull',
    name: 'Face Pull / Pájaros Posterior',
    group: 'hombros',
    type: 'maquina',
    equipment: 'Polea alta con cuerda (o mancuernas)',
    primary: ['Deltoides posterior'],
    secondary: ['Rotadores externos', 'Trapecio medio', 'Romboides'],
    description: 'Fortalece la parte trasera del hombro y protege la salud articular.',
    instructions: [
      'Coloca la polea a la altura de la cara y sujeta la cuerda con agarre neutro.',
      'Jala hacia la frente separando las manos y rotando externamente los hombros.',
      'Sostén 1 segundo atrás y regresa sin perder tensión.'
    ],
    variants: ['Pec Deck inverso', 'Pájaros con mancuernas en banco inclinado'],
    defaultRest: 60
  },

  // ===================== BÍCEPS =====================
  {
    id: 'curl_barra_z',
    name: 'Curl de Bíceps con Barra Z',
    group: 'biceps',
    type: 'barra',
    equipment: 'Barra Z o barra recta y discos',
    primary: ['Bíceps braquial'],
    secondary: ['Braquial', 'Braquiorradial'],
    description: 'Clásico de sobrecarga progresiva para volumen y fuerza de bíceps.',
    instructions: [
      'Mantén los codos pegados a los costados y el torso quieto sin balanceo.',
      'Flexiona llevando la barra hacia los hombros contrayendo firme arriba.',
      'Baja en 2–3 segundos hasta extender casi por completo los brazos.'
    ],
    variants: ['Curl con barra recta', 'Curl en polea baja con barra'],
    defaultRest: 75
  },
  {
    id: 'curl_inclinado_mancuernas',
    name: 'Curl Inclinado con Mancuernas',
    group: 'biceps',
    type: 'mancuerna',
    equipment: 'Mancuernas y banco a 45°',
    primary: ['Cabeza larga del bíceps'],
    secondary: ['Braquial'],
    description: 'Trabaja el bíceps desde máximo estiramiento con los brazos detrás del torso.',
    instructions: [
      'Recuesta la espalda en el banco a 45° dejando los brazos colgar verticalmente.',
      'Flexiona rotando la palma hacia arriba sin adelantar los codos.',
      'Baja lentamente sintiendo el estiramiento en la parte baja.'
    ],
    variants: ['Curl alterno de pie', 'Curl Bayesiano en polea'],
    defaultRest: 75
  },
  {
    id: 'curl_martillo',
    name: 'Curl Martillo con Mancuernas',
    group: 'biceps',
    type: 'mancuerna',
    equipment: 'Mancuernas',
    primary: ['Braquial', 'Braquiorradial'],
    secondary: ['Bíceps braquial', 'Antebrazos'],
    description: 'Aporta grosor al brazo y fortalece antebrazos con agarre neutro.',
    instructions: [
      'Sujeta las mancuernas con las palmas mirándose entre sí.',
      'Sube controladamente manteniendo las muñecas firmes y codos fijos.',
      'Desciende por completo antes de iniciar la siguiente repetición.'
    ],
    variants: ['Curl martillo en polea con cuerda', 'Curl cruzado al pecho'],
    defaultRest: 60
  },
  {
    id: 'curl_predicador',
    name: 'Curl Predicador (Banco Scott)',
    group: 'biceps',
    type: 'maquina',
    equipment: 'Banco predicador o máquina de bíceps',
    primary: ['Bíceps braquial (cabeza corta)', 'Braquial'],
    secondary: ['Antebrazos'],
    description: 'Elimina cualquier impulso del cuerpo aislando completamente el codo.',
    instructions: [
      'Apoya la parte posterior de los brazos firme sobre el cojín.',
      'Flexiona hasta el pico de contracción sin despegar los codos.',
      'Controla especialmente la bajada evitando rebotes abajo.'
    ],
    variants: ['Curl predicador unilateral con mancuerna', 'Curl concentrado'],
    defaultRest: 75
  },

  // ===================== TRÍCEPS =====================
  {
    id: 'extension_triceps_polea',
    name: 'Extensión de Tríceps en Polea',
    group: 'triceps',
    type: 'maquina',
    equipment: 'Polea alta con cuerda o barra V',
    primary: ['Tríceps (cabeza lateral y medial)'],
    secondary: ['Ancóneo'],
    description: 'Aislamiento seguro y de tensión constante para la extensión de codo.',
    instructions: [
      'Pega los codos a las costillas e inclina ligeramente el torso.',
      'Extiende los brazos hacia abajo bloqueando el tríceps con control.',
      'Sube hasta superar los 90° de flexión manteniendo los codos inmóviles.'
    ],
    variants: ['Empuje con barra recta', 'Extensión unilateral en polea'],
    defaultRest: 60
  },
  {
    id: 'press_frances',
    name: 'Press Francés con Barra Z',
    group: 'triceps',
    type: 'barra',
    equipment: 'Barra Z y banco plano',
    primary: ['Tríceps (cabeza larga)'],
    secondary: ['Cabeza lateral y medial'],
    description: 'Gran constructor de masa en tríceps gracias a su alto estiramiento.',
    instructions: [
      'Acostado en banco plano, lleva los brazos ligeramente inclinados hacia atrás.',
      'Flexiona los codos bajando la barra detrás de la cabeza de forma controlada.',
      'Extiende manteniendo los codos apuntando hacia el techo.'
    ],
    variants: ['Rompecráneos con mancuernas', 'Press francés en banco declinado'],
    defaultRest: 90
  },
  {
    id: 'extension_trasnuca_polea',
    name: 'Extensión Trasnuca en Polea (Overhead)',
    group: 'triceps',
    type: 'maquina',
    equipment: 'Polea baja/media con cuerda',
    primary: ['Cabeza larga del tríceps'],
    secondary: ['Cabeza lateral y medial'],
    description: 'Maximiza el estiramiento de la cabeza larga del tríceps para hipertrofia.',
    instructions: [
      'Colócate de espaldas a la polea con los brazos elevados junto a la cabeza.',
      'Extiende hacia adelante y arriba manteniendo los codos estables.',
      'Flexiona atrás con control aprovechando todo el rango.'
    ],
    variants: ['Copa a dos manos con mancuerna', 'Extensión trasnuca unilateral'],
    defaultRest: 75
  },
  {
    id: 'fondos_triceps',
    name: 'Fondos para Tríceps',
    group: 'triceps',
    type: 'peso_corporal',
    equipment: 'Paralelas estrechas o máquina de fondos',
    primary: ['Tríceps braquial'],
    secondary: ['Pectoral inferior', 'Deltoides anterior'],
    description: 'Ejercicio compuesto pesado para fuerza total de tríceps.',
    instructions: [
      'Mantén el torso lo más vertical posible y los codos pegados al cuerpo.',
      'Baja hasta ~90° de flexión en codos manteniendo control escapular.',
      'Empuja hasta extender sin bloquear agresivamente.'
    ],
    variants: ['Press banca agarre cerrado', 'Fondos en máquina sentada'],
    defaultRest: 90
  },

  // ===================== PIERNAS =====================
  {
    id: 'sentadilla_libre',
    name: 'Sentadilla Libre con Barra',
    group: 'piernas',
    type: 'barra',
    equipment: 'Barra olímpica, discos y rack de seguridad',
    primary: ['Cuádriceps', 'Glúteo mayor'],
    secondary: ['Aductores', 'Erectores espinales', 'Core'],
    description: 'Base fundamental de fuerza e hipertrofia para el tren inferior.',
    instructions: [
      'Apoya la barra en trapecios, inhala profundo creando presión abdominal.',
      'Desciende rompiendo el paralelo con rodillas alineadas hacia las puntas de los pies.',
      'Empuja fuerte contra el suelo subiendo cadera y pecho al mismo ritmo.'
    ],
    variants: ['Sentadilla frontal', 'Sentadilla Hack', 'Sentadilla en Smith'],
    defaultRest: 180
  },
  {
    id: 'prensa_pierna',
    name: 'Prensa de Pierna 45°',
    group: 'piernas',
    type: 'maquina',
    equipment: 'Prensa inclinada y discos',
    primary: ['Cuádriceps', 'Glúteos'],
    secondary: ['Aductores', 'Isquiotibiales'],
    description: 'Permite cargar mucho volumen de pierna sin fatigar la espalda baja.',
    instructions: [
      'Coloca los pies al ancho de hombros y mantén la cadera siempre pegada al asiento.',
      'Desciende controlando la profundidad sin que se levante la zona lumbar.',
      'Empuja sin hiperextender o bloquear por completo las rodillas.'
    ],
    variants: ['Prensa unilateral', 'Prensa horizontal'],
    defaultRest: 120
  },
  {
    id: 'peso_muerto_rumano',
    name: 'Peso Muerto Rumano (RDL)',
    group: 'piernas',
    type: 'barra',
    equipment: 'Barra olímpica o mancuernas',
    primary: ['Isquiotibiales', 'Glúteos'],
    secondary: ['Erectores espinales', 'Antebrazos'],
    description: 'Bisagra de cadera enfocada en el estiramiento pesado de femorales y glúteos.',
    instructions: [
      'Con rodillas ligeramente semiflexionadas y fijas, empuja la cadera hacia atrás.',
      'Desliza la barra pegada a los muslos hasta sentir estiramiento máximo en femorales.',
      'Contrae glúteos para regresar a la vertical manteniendo la espalda recta.'
    ],
    variants: ['RDL con mancuernas', 'RDL unilateral (B-stance)'],
    defaultRest: 120
  },
  {
    id: 'hip_thrust',
    name: 'Hip Thrust con Barra',
    group: 'piernas',
    type: 'barra',
    equipment: 'Barra, discos, almohadilla y banco (o máquina)',
    primary: ['Glúteo mayor'],
    secondary: ['Isquiotibiales', 'Cuádriceps'],
    description: 'Ejercicio de máxima activación y sobrecarga progresiva para glúteos.',
    instructions: [
      'Apoya la parte baja de las escápulas en el banco y coloca pies para formar 90° arriba.',
      'Empuja con los talones elevando la cadera con retroversión pélvica y mentón recogido.',
      'Sostén 1 segundo arriba y baja controlado.'
    ],
    variants: ['Hip Thrust en máquina', 'Puente de glúteo en suelo'],
    defaultRest: 120
  },
  {
    id: 'extension_cuadriceps',
    name: 'Extensión de Cuádriceps',
    group: 'piernas',
    type: 'maquina',
    equipment: 'Máquina de extensión de pierna',
    primary: ['Cuádriceps (incluido recto femoral)'],
    secondary: [],
    description: 'Aislamiento directo y completo para la parte frontal del muslo.',
    instructions: [
      'Alinea el eje de la máquina con tu rodilla y sujeta las asas para fijar la cadera.',
      'Extiende completamente haciendo una breve pausa arriba.',
      'Controla el descenso en 2–3 segundos.'
    ],
    variants: ['Extensión unilateral', 'Sentadilla búlgara'],
    defaultRest: 75
  },
  {
    id: 'curl_femoral',
    name: 'Curl Femoral Sentado o Acostado',
    group: 'piernas',
    type: 'maquina',
    equipment: 'Máquina de curl femoral',
    primary: ['Isquiotibiales'],
    secondary: ['Gemelos (gastrocnemio)'],
    description: 'Aislamiento esencial de flexión de rodilla para equilibrar la pierna.',
    instructions: [
      'Fija los muslos con el rodillo superior y ajusta el apoyo sobre los tobillos.',
      'Flexiona con control buscando el rango completo.',
      'Regresa despacio resistiendo el peso.'
    ],
    variants: ['Curl femoral tumbado', 'Curl femoral de pie unilateral'],
    defaultRest: 75
  },
  {
    id: 'elevacion_talones',
    name: 'Elevación de Talones (Gemelos)',
    group: 'piernas',
    type: 'maquina',
    equipment: 'Máquina de gemelos de pie, sentado o en prensa',
    primary: ['Gastrocnemio', 'Sóleo'],
    secondary: [],
    description: 'Fortalece pantorrillas con estiramiento completo y pausa abajo.',
    instructions: [
      'Baja los talones al máximo haciendo una pausa de 1 segundo para quitar el rebote.',
      'Sube empujando con la punta del pie hasta la máxima contracción.',
      'Repite con ritmo controlado.'
    ],
    variants: ['Gemelos en prensa', 'Gemelos sentado'],
    defaultRest: 60
  },

  // ===================== ABDOMEN =====================
  {
    id: 'crunch_polea',
    name: 'Crunch Abdominal en Polea',
    group: 'abdomen',
    type: 'maquina',
    equipment: 'Polea alta con cuerda',
    primary: ['Recto abdominal'],
    secondary: ['Oblicuos'],
    description: 'Flexión espinal cargable de forma progresiva como cualquier otro músculo.',
    instructions: [
      'Arrodíllate con la cuerda fijada junto a la cabeza y la cadera inmóvil.',
      'Flexiona la columna llevando las costillas hacia la pelvis (no bajes la cadera).',
      'Regresa controladamente extendiendo el abdomen.'
    ],
    variants: ['Crunch en máquina abdominal', 'Crunch en banco declinado'],
    defaultRest: 60
  },
  {
    id: 'elevacion_piernas_colgado',
    name: 'Elevación de Piernas Colgado',
    group: 'abdomen',
    type: 'peso_corporal',
    equipment: 'Barra de dominadas o silla romana',
    primary: ['Recto abdominal (zona inferior)', 'Flexores de cadera'],
    secondary: ['Oblicuos', 'Antebrazos'],
    description: 'Excelente ejercicio de control abdominal y fuerza de agarre.',
    instructions: [
      'Cuelga estable evitando balancearte.',
      'Eleva piernas o rodillas enrollando la pelvis hacia arriba al final.',
      'Desciende lento sin dejar caer el cuerpo.'
    ],
    variants: ['Elevación de rodillas en paralelas', 'Toes to bar'],
    defaultRest: 60
  },
  {
    id: 'plancha_isometrica',
    name: 'Plancha Abdominal (con o sin lastre)',
    group: 'abdomen',
    type: 'peso_corporal',
    equipment: 'Colchoneta (opcional disco en espalda)',
    primary: ['Transverso abdominal', 'Recto abdominal'],
    secondary: ['Oblicuos', 'Glúteos', 'Hombros'],
    description: 'Estabilidad anti-extensión para un core sólido en levantamientos pesados.',
    instructions: [
      'Apoya antebrazos y puntas de los pies formando una línea recta.',
      'Aprieta glúteos y abdomen manteniendo respiración controlada.',
      'Anota los segundos sostenidos en repeticiones o en observaciones.'
    ],
    variants: ['Rueda abdominal (Ab Wheel)', 'Plancha lateral'],
    defaultRest: 60
  },
  {
    id: 'pallof_press',
    name: 'Press Pallof en Polea',
    group: 'abdomen',
    type: 'maquina',
    equipment: 'Polea a altura del pecho y agarre individual',
    primary: ['Oblicuos', 'Transverso abdominal'],
    secondary: ['Core profundo'],
    description: 'Trabajo anti-rotación que mejora la estabilidad lumbar y atlética.',
    instructions: [
      'Colócate de lado a la polea con el agarre al centro del pecho.',
      'Empuja los brazos al frente resistiendo que el cable te gire el torso.',
      'Mantén 2 segundos al frente y regresa despacio.'
    ],
    variants: ['Leñador en polea (Woodchopper)', 'Giros rusos con disco'],
    defaultRest: 60
  },

  // ===================== CARDIO =====================
  {
    id: 'caminadora_inclinada',
    name: 'Caminata Inclinada en Banda',
    group: 'cardio',
    type: 'cardio',
    equipment: 'Caminadora eléctrica',
    primary: ['Sistema cardiovascular'],
    secondary: ['Glúteos', 'Gemelos', 'Isquiotibiales'],
    description: 'Cardio de bajo impacto articular ideal para quema calórica y resistencia base.',
    instructions: [
      'Configura inclinación entre 8% y 12% a paso firme sin sujetarte de las barandas.',
      'Mantén una respiración constante en Zona 2 (puedes hablar frases cortas).',
      'Registra duración en minutos y distancia recorrida en km.'
    ],
    variants: ['Trote continuo en banda', 'Intervalos HIIT en banda'],
    defaultRest: 60
  },
  {
    id: 'bicicleta_estatica',
    name: 'Bicicleta Estática / Spinning',
    group: 'cardio',
    type: 'cardio',
    equipment: 'Bicicleta fija o de spinning',
    primary: ['Sistema cardiovascular'],
    secondary: ['Cuádriceps', 'Gemelos'],
    description: 'Entrenamiento aeróbico o de intervalos con cero impacto en rodillas.',
    instructions: [
      'Ajusta el asiento a la altura de tu cadera para extender casi por completo la pierna.',
      'Elige ritmo constante (LISS) o bloques de 30s fuerte / 60s suave.',
      'Registra el tiempo total y distancia.'
    ],
    variants: ['Air Bike / Assault Bike', 'Elíptica'],
    defaultRest: 60
  },
  {
    id: 'escaladora',
    name: 'Escaladora (StairMaster)',
    group: 'cardio',
    type: 'cardio',
    equipment: 'Máquina escaladora',
    primary: ['Sistema cardiovascular'],
    secondary: ['Glúteos', 'Cuádriceps', 'Gemelos'],
    description: 'Cardio intenso de gran demanda muscular en tren inferior.',
    instructions: [
      'Mantén postura erguida apoyando apenas los dedos para equilibrio, sin recargar peso.',
      'Pisa con toda la planta para activar mejor los glúteos.',
      'Registra tiempo sostenido y nivel promedio en notas.'
    ],
    variants: ['Subida de escaleras al aire libre', 'Caminata inclinada'],
    defaultRest: 60
  },
  {
    id: 'remo_ergometro',
    name: 'Remo Ergómetro (Concept2)',
    group: 'cardio',
    type: 'cardio',
    equipment: 'Máquina de remo cardio',
    primary: ['Sistema cardiovascular', 'Cuerpo completo'],
    secondary: ['Piernas', 'Espalda', 'Core', 'Brazos'],
    description: 'Cardio integral de alta eficiencia metabólica que combina empuje y tracción.',
    instructions: [
      'Secuencia de tracción: empuja primero con piernas, inclina levemente cadera y remata con brazos.',
      'Regreso inverso: extiende brazos, inclina torso y flexiona rodillas.',
      'Registra duración y distancia total.'
    ],
    variants: ['Salto de cuerda', 'Carrera al aire libre'],
    defaultRest: 60
  }
];

export const EXERCISE_MAP = Object.fromEntries(EXERCISE_LIBRARY.map((e) => [e.id, e]));

export function getExerciseById(id) {
  return EXERCISE_MAP[id] || null;
}

export function getMuscleGroupMeta(groupId) {
  return MUSCLE_GROUPS.find((g) => g.id === groupId) || { id: groupId, name: groupId, icon: '🏋️' };
}

export const STARTER_TEMPLATES = [
  {
    id: 'tpl_push',
    name: 'Empuje (Pecho · Hombro · Tríceps)',
    description: 'Enfoque en fuerza e hipertrofia de empuje.',
    scheduled_days: [1, 4],
    exercises: [
      { exercise_id: 'press_banca_barra', target_sets: 4, target_reps: '6-8', rest_sec: 150 },
      { exercise_id: 'press_inclinado_mancuernas', target_sets: 3, target_reps: '8-10', rest_sec: 120 },
      { exercise_id: 'press_hombro_mancuernas', target_sets: 3, target_reps: '8-10', rest_sec: 90 },
      { exercise_id: 'elevaciones_laterales', target_sets: 4, target_reps: '12-15', rest_sec: 60 },
      { exercise_id: 'extension_triceps_polea', target_sets: 3, target_reps: '10-12', rest_sec: 60 }
    ]
  },
  {
    id: 'tpl_pull',
    name: 'Jalón (Espalda · Bíceps · Posterior)',
    description: 'Tracción vertical y horizontal con trabajo directo de bíceps.',
    scheduled_days: [2, 5],
    exercises: [
      { exercise_id: 'jalon_pecho', target_sets: 4, target_reps: '8-10', rest_sec: 90 },
      { exercise_id: 'remo_barra', target_sets: 4, target_reps: '6-10', rest_sec: 120 },
      { exercise_id: 'remo_polea_sentado', target_sets: 3, target_reps: '10-12', rest_sec: 90 },
      { exercise_id: 'face_pull', target_sets: 3, target_reps: '15', rest_sec: 60 },
      { exercise_id: 'curl_barra_z', target_sets: 3, target_reps: '8-12', rest_sec: 75 },
      { exercise_id: 'curl_martillo', target_sets: 3, target_reps: '10-12', rest_sec: 60 }
    ]
  },
  {
    id: 'tpl_legs',
    name: 'Pierna Completa + Abdomen',
    description: 'Equilibrio entre cuádriceps, cadena posterior, gemelos y core.',
    scheduled_days: [3, 6],
    exercises: [
      { exercise_id: 'sentadilla_libre', target_sets: 4, target_reps: '6-8', rest_sec: 180 },
      { exercise_id: 'peso_muerto_rumano', target_sets: 3, target_reps: '8-10', rest_sec: 120 },
      { exercise_id: 'prensa_pierna', target_sets: 3, target_reps: '10-12', rest_sec: 120 },
      { exercise_id: 'curl_femoral', target_sets: 3, target_reps: '10-12', rest_sec: 75 },
      { exercise_id: 'elevacion_talones', target_sets: 3, target_reps: '12-15', rest_sec: 60 },
      { exercise_id: 'crunch_polea', target_sets: 3, target_reps: '12-15', rest_sec: 60 }
    ]
  },
  {
    id: 'tpl_fullbody',
    name: 'Full Body 3 Días + Cardio',
    description: 'Ideal para metas de 3 entrenamientos semanales eficientes.',
    scheduled_days: [1, 3, 5],
    exercises: [
      { exercise_id: 'sentadilla_libre', target_sets: 3, target_reps: '6-8', rest_sec: 150 },
      { exercise_id: 'press_banca_barra', target_sets: 3, target_reps: '6-10', rest_sec: 120 },
      { exercise_id: 'remo_polea_sentado', target_sets: 3, target_reps: '8-12', rest_sec: 90 },
      { exercise_id: 'press_hombro_mancuernas', target_sets: 3, target_reps: '8-12', rest_sec: 90 },
      { exercise_id: 'caminadora_inclinada', target_sets: 1, target_reps: '20 min', rest_sec: 60 }
    ]
  }
];
