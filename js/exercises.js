/**
 * ============================================================================
 * GYM RPG — BIBLIOTECA AMPLIADA DE EJERCICIOS + PROPIOS (v3.2)
 * ============================================================================
 * - 86 ejercicios detallados en 8 grupos musculares y 7 tipos de equipo
 * - Alias en español/inglés y búsqueda sin acentos
 * - Posición inicial, pasos, errores comunes, tip clave y mapa muscular SVG
 * - Soporte para ejercicios personalizados guardados en profile_config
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

export const EQUIPMENT_TYPES = [
  { id: 'barra',         name: 'Barra',        icon: '🏋️' },
  { id: 'mancuerna',     name: 'Mancuernas',   icon: '💪' },
  { id: 'polea',         name: 'Polea',        icon: '⛓️' },
  { id: 'maquina',       name: 'Máquina',      icon: '⚙️' },
  { id: 'smith',         name: 'Smith',        icon: '🔩' },
  { id: 'peso_corporal', name: 'Calistenia',   icon: '🤸' },
  { id: 'cardio',        name: 'Cardio',       icon: '🫀' }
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

const GROUP_DEFAULT_MP = {
  pecho: ['chest'],
  espalda: ['lats', 'upper_back'],
  hombros: ['front_delts', 'side_delts'],
  biceps: ['biceps'],
  triceps: ['triceps'],
  piernas: ['quads', 'glutes'],
  abdomen: ['abs'],
  cardio: ['cardio']
};

export const EXERCISE_LIBRARY = [
  {
    "id": "press_banca_barra",
    "name": "Press de Banca con Barra",
    "aliases": [
      "bench press",
      "pecho plano barra",
      "press plano"
    ],
    "group": "pecho",
    "type": "barra",
    "category": "compuesto",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Barra olímpica, discos y banco plano",
    "primary": [
      "Pectoral mayor"
    ],
    "secondary": [
      "Tríceps",
      "Deltoides anterior"
    ],
    "mp": [
      "chest"
    ],
    "ms": [
      "triceps",
      "front_delts"
    ],
    "description": "Ejercicio compuesto base para fuerza y masa del tren superior.",
    "setup": "Acuéstate con los ojos bajo la barra. Apoya toda la planta de los pies en el suelo, junta y baja las escápulas contra el banco creando un ligero arco torácico natural.",
    "instructions": [
      "Saca la barra con agarre ligeramente más ancho que los hombros y bloquéala sobre la línea del pecho.",
      "Inhala y baja la barra de forma controlada hacia la parte media-baja del esternón con los codos a ~45° del torso.",
      "Toca suavemente el pecho sin rebotar y empuja con firmeza hacia arriba y ligeramente atrás hasta extender."
    ],
    "mistakes": [
      "Abrir los codos a 90° en forma de T (sobrecarga el hombro).",
      "Despegar los glúteos del banco o rebotar la barra en el pecho."
    ],
    "tip": "Piensa en 'doblar la barra' hacia adentro con las manos para mantener dorsales activos y hombros seguros.",
    "variants": [
      "Press con pausa",
      "Press con mancuernas",
      "Press en máquina Smith"
    ],
    "defaultRest": 150
  },
  {
    "id": "press_plano_mancuernas",
    "name": "Press de Banca con Mancuernas",
    "aliases": [
      "dumbbell bench press",
      "pecho plano mancuernas"
    ],
    "group": "pecho",
    "type": "mancuerna",
    "category": "compuesto",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Mancuernas y banco plano",
    "primary": [
      "Pectoral mayor"
    ],
    "secondary": [
      "Tríceps",
      "Deltoides anterior"
    ],
    "mp": [
      "chest"
    ],
    "ms": [
      "triceps",
      "front_delts"
    ],
    "description": "Permite mayor estiramiento y corrige desbalances entre brazo izquierdo y derecho.",
    "setup": "Siéntate con las mancuernas en los muslos, recuéstate impulsándolas con las rodillas y fija escápulas y pies firmes.",
    "instructions": [
      "Coloca las mancuernas a los costados del pecho con muñecas neutras y codos a ~45°.",
      "Empuja hacia arriba siguiendo un ligero arco convergente sin chocarlas al final.",
      "Desciende lento en 2–3 segundos hasta sentir un buen estiramiento pectoral."
    ],
    "mistakes": [
      "Chocar fuerte las mancuernas arriba perdiendo tensión.",
      "Dejar caer los codos demasiado abajo forzando la cápsula del hombro."
    ],
    "tip": "Gira ligeramente las mancuernas unos 15–20° hacia adentro para mayor comodidad articular.",
    "variants": [
      "Press neutro con mancuernas",
      "Press alterno con mancuernas"
    ],
    "defaultRest": 120
  },
  {
    "id": "press_inclinado_barra",
    "name": "Press Inclinado con Barra",
    "aliases": [
      "incline bench press",
      "pecho superior barra"
    ],
    "group": "pecho",
    "type": "barra",
    "category": "compuesto",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Barra olímpica y banco inclinado (30°)",
    "primary": [
      "Pectoral superior (haz clavicular)"
    ],
    "secondary": [
      "Deltoides anterior",
      "Tríceps"
    ],
    "mp": [
      "chest"
    ],
    "ms": [
      "front_delts",
      "triceps"
    ],
    "description": "Construye volumen y fuerza en la zona alta del pecho.",
    "setup": "Ajusta el banco entre 25° y 35°. Mantén pies firmes, glúteos apoyados y escápulas retraídas.",
    "instructions": [
      "Desciende la barra con control hacia la parte superior del pecho (debajo de las clavículas).",
      "Mantén los antebrazos verticales bajo la barra en todo momento.",
      "Empuja explosivamente en línea recta hacia arriba."
    ],
    "mistakes": [
      "Usar un banco demasiado vertical (45°+), lo que convierte el ejercicio en press de hombro.",
      "Bajar la barra hacia el cuello en vez de la parte alta del pecho."
    ],
    "tip": "Si sientes más los hombros que el pecho, baja un punto la inclinación del banco.",
    "variants": [
      "Press inclinado en máquina Smith",
      "Press inclinado con mancuernas"
    ],
    "defaultRest": 150
  },
  {
    "id": "press_inclinado_mancuernas",
    "name": "Press Inclinado con Mancuernas",
    "aliases": [
      "incline dumbbell press",
      "pecho superior mancuernas"
    ],
    "group": "pecho",
    "type": "mancuerna",
    "category": "compuesto",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Mancuernas y banco inclinado (30°)",
    "primary": [
      "Pectoral superior (haz clavicular)"
    ],
    "secondary": [
      "Deltoides anterior",
      "Tríceps"
    ],
    "mp": [
      "chest"
    ],
    "ms": [
      "front_delts",
      "triceps"
    ],
    "description": "Enfoca la parte superior del pecho con un recorrido natural e independiente por brazo.",
    "setup": "Ajusta el banco a 30°, apoya la espalda completa y sube las mancuernas con ayuda de las rodillas.",
    "instructions": [
      "Desciende las mancuernas a los lados del pecho superior con codos a ~45°.",
      "Haz una breve pausa en el estiramiento inferior sin relajar la tensión.",
      "Empuja convergiendo suavemente arriba sin perder el apoyo de los hombros en el respaldo."
    ],
    "mistakes": [
      "Adelantar los hombros al final del empuje.",
      "Arquear excesivamente la zona lumbar al fatigarse."
    ],
    "tip": "Exhala al pasar el punto más difícil de la subida manteniendo el pecho alto.",
    "variants": [
      "Press inclinado con barra",
      "Press inclinado en máquina convergente"
    ],
    "defaultRest": 120
  },
  {
    "id": "press_smith_pecho",
    "name": "Press de Pecho en Máquina Smith",
    "aliases": [
      "smith bench press",
      "press multipower",
      "smith inclinado"
    ],
    "group": "pecho",
    "type": "smith",
    "category": "compuesto",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Máquina Smith (Multipower) y banco plano o inclinado",
    "primary": [
      "Pectoral mayor"
    ],
    "secondary": [
      "Tríceps",
      "Deltoides anterior"
    ],
    "mp": [
      "chest"
    ],
    "ms": [
      "triceps",
      "front_delts"
    ],
    "description": "Trayectoria guiada de alta estabilidad para enfocarte 100% en el estímulo del pectoral.",
    "setup": "Alinea el banco para que la barra baje exactamente sobre la línea media del pecho (o superior si usas banco inclinado). Coloca los topes de seguridad.",
    "instructions": [
      "Gira la barra para desengancharla y baja en 2–3 segundos controlados.",
      "Toca suavemente el pecho manteniendo los codos bajo la barra.",
      "Empuja con control sin despegar los omóplatos del respaldo."
    ],
    "mistakes": [
      "Colocar el banco mal centrado, obligando a las muñecas a torcerse.",
      "Usar rebote rápido aprovechando las guías."
    ],
    "tip": "Ideal para entrenar cerca del fallo con seguridad cuando entrenas solo.",
    "variants": [
      "Press inclinado en Smith",
      "Press plano libre"
    ],
    "defaultRest": 120
  },
  {
    "id": "press_declinado_barra",
    "name": "Press Declinado (Barra o Mancuernas)",
    "aliases": [
      "decline bench press",
      "pecho bajo"
    ],
    "group": "pecho",
    "type": "barra",
    "category": "compuesto",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Banco declinado y barra o mancuernas",
    "primary": [
      "Pectoral inferior"
    ],
    "secondary": [
      "Pectoral mayor",
      "Tríceps"
    ],
    "mp": [
      "chest"
    ],
    "ms": [
      "triceps",
      "front_delts"
    ],
    "description": "Enfatiza las fibras inferiores del pectoral con menor estrés en el hombro anterior.",
    "setup": "Asegura firmemente los tobillos en los rodillos del banco declinado y retrae escápulas.",
    "instructions": [
      "Baja la carga hacia la línea inferior del pecho con codos controlados.",
      "Mantén las muñecas firmes alineadas con los antebrazos.",
      "Empuja verticalmente hacia el techo sin perder el control al bloquear."
    ],
    "mistakes": [
      "Deslizarse hacia atrás por no fijar bien las piernas.",
      "Bajar la barra hacia el abdomen en lugar de la parte baja del pecho."
    ],
    "tip": "Usa un compañero o máquina Smith si cargas pesado en declinado.",
    "variants": [
      "Fondos en paralelas",
      "Cruce de poleas altas"
    ],
    "defaultRest": 120
  },
  {
    "id": "press_maquina_pecho",
    "name": "Press de Pecho en Máquina",
    "aliases": [
      "chest press machine",
      "press sentado",
      "hammer pecho"
    ],
    "group": "pecho",
    "type": "maquina",
    "category": "compuesto",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Máquina de press sentado o convergente",
    "primary": [
      "Pectoral mayor"
    ],
    "secondary": [
      "Tríceps",
      "Deltoides anterior"
    ],
    "mp": [
      "chest"
    ],
    "ms": [
      "triceps",
      "front_delts"
    ],
    "description": "Empuje estable ideal para principiantes y para acumular volumen efectivo seguro.",
    "setup": "Ajusta la altura del asiento para que las empuñaduras queden alineadas con la mitad de tu pecho.",
    "instructions": [
      "Apoya firme la espalda alta y la cabeza en el respaldo.",
      "Empuja al frente extendiendo los brazos sin encoger los hombros.",
      "Regresa despacio en 2–3 segundos hasta el estiramiento completo sin soltar las placas."
    ],
    "mistakes": [
      "Asiento demasiado bajo (sube los codos y molesta los hombros).",
      "Despegar la espalda del respaldo para mover más peso."
    ],
    "tip": "Si tu máquina es convergente (brazos independientes), aprieta 1 segundo al frente.",
    "variants": [
      "Press inclinado en máquina",
      "Press unilateral en máquina"
    ],
    "defaultRest": 90
  },
  {
    "id": "aperturas_polea_pecdeck",
    "name": "Aperturas en Pec Deck (Mariposa)",
    "aliases": [
      "pec deck",
      "pec fly",
      "mariposa pecho",
      "contractor"
    ],
    "group": "pecho",
    "type": "maquina",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Máquina Pec Deck / Contractora",
    "primary": [
      "Pectoral mayor (aducción)"
    ],
    "secondary": [
      "Deltoides anterior"
    ],
    "mp": [
      "chest"
    ],
    "ms": [
      "front_delts"
    ],
    "description": "Aislamiento con tensión constante para máxima contracción del pectoral.",
    "setup": "Ajusta el asiento para que los brazos queden paralelos al suelo y los topes traseros no fuercen el hombro.",
    "instructions": [
      "Mantén el pecho alto y los codos semiflexionados y fijos durante todo el recorrido.",
      "Cierra los brazos al frente pensando en juntar tus bíceps, no solo las manos.",
      "Sostén 1 segundo apretando el pecho y abre lento controlando el estiramiento."
    ],
    "mistakes": [
      "Flexionar y extender los codos convirtiéndolo en un press.",
      "Encorvar los hombros hacia adelante al cerrar."
    ],
    "tip": "Piensa en 'abrazar un árbol grueso' manteniendo los hombros pegados al respaldo.",
    "variants": [
      "Cruce de poleas",
      "Aperturas con mancuernas"
    ],
    "defaultRest": 75
  },
  {
    "id": "cruce_poleas_pecho",
    "name": "Cruce de Poleas (Cable Fly)",
    "aliases": [
      "cable fly",
      "cruces polea alta",
      "cruces polea baja",
      "crossover"
    ],
    "group": "pecho",
    "type": "polea",
    "category": "aislamiento",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Doble polea ajustable con agarres individuales",
    "primary": [
      "Pectoral mayor"
    ],
    "secondary": [
      "Deltoides anterior",
      "Core"
    ],
    "mp": [
      "chest"
    ],
    "ms": [
      "front_delts",
      "abs"
    ],
    "description": "Versátil para trabajar pecho superior (polea baja), medio (media) o inferior (alta).",
    "setup": "Coloca las poleas a la altura deseada, da un paso firme al frente para estabilizar el torso y abre el pecho.",
    "instructions": [
      "Con codos levemente flexionados y bloqueados en ese ángulo, junta los agarres al frente.",
      "Cruza ligeramente o junta las manos apretando 1 segundo el pectoral.",
      "Regresa controladamente siguiendo la línea de los cables hasta estirar el pecho."
    ],
    "mistakes": [
      "Usar demasiado peso y empujar con todo el cuerpo balanceándose.",
      "Dejar que los cables jalen los hombros hacia atrás sin control."
    ],
    "tip": "Polea alta → pecho bajo; polea a altura del pecho → pecho medio; polea baja → pecho superior.",
    "variants": [
      "Cruce unilateral en polea",
      "Aperturas en banco con polea"
    ],
    "defaultRest": 75
  },
  {
    "id": "aperturas_mancuernas",
    "name": "Aperturas con Mancuernas",
    "aliases": [
      "dumbbell fly",
      "cristos pecho",
      "vuelos pecho"
    ],
    "group": "pecho",
    "type": "mancuerna",
    "category": "aislamiento",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Mancuernas y banco plano o inclinado",
    "primary": [
      "Pectoral mayor"
    ],
    "secondary": [
      "Deltoides anterior",
      "Bíceps (estabilizador)"
    ],
    "mp": [
      "chest"
    ],
    "ms": [
      "front_delts"
    ],
    "description": "Aislamiento clásico centrado en el estiramiento profundo bajo carga.",
    "setup": "Recuéstate con mancuernas sobre el pecho, palmas mirándose entre sí y ligera flexión de codos.",
    "instructions": [
      "Abre los brazos en arco amplio bajando hasta sentir un estiramiento cómodo a la altura del pecho.",
      "Cierra trazando el mismo arco sin llegar a juntar totalmente las mancuernas (para no perder tensión).",
      "Controla la bajada en 3 segundos."
    ],
    "mistakes": [
      "Bajar demasiado con los brazos estirados (riesgo en hombro y tendón del bíceps).",
      "Usar pesos excesivos perdiendo la forma de arco."
    ],
    "tip": "Detén el recorrido arriba unos 15 cm antes de tocar las mancuernas para mantener tensión continua.",
    "variants": [
      "Aperturas inclinadas con mancuernas",
      "Aperturas en polea"
    ],
    "defaultRest": 75
  },
  {
    "id": "fondos_pecho",
    "name": "Fondos en Paralelas (Pecho)",
    "aliases": [
      "dips pecho",
      "parallel dips",
      "fondos lastrados"
    ],
    "group": "pecho",
    "type": "peso_corporal",
    "category": "compuesto",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Barras paralelas (opcional cinturón de lastre)",
    "primary": [
      "Pectoral inferior",
      "Pectoral mayor"
    ],
    "secondary": [
      "Tríceps",
      "Deltoides anterior"
    ],
    "mp": [
      "chest"
    ],
    "ms": [
      "triceps",
      "front_delts"
    ],
    "description": "Movimiento de peso corporal de altísimo estímulo para pecho bajo y fuerza de empuje.",
    "setup": "Sujeta las paralelas con brazos extendidos, cruza ligeramente las piernas atrás e inclina el torso ~20–30° al frente.",
    "instructions": [
      "Desciende controlado abriendo ligeramente los codos hasta que los hombros queden a la altura de los codos.",
      "Mantén la inclinación del torso al empujar hacia arriba.",
      "Sube sin encoger los hombros hacia las orejas."
    ],
    "mistakes": [
      "Bajar en exceso si sientes tirón en la parte frontal del hombro.",
      "Mantener el torso completamente vertical (eso enfoca más tríceps)."
    ],
    "tip": "Si aún no sacas 6 repeticiones limpias, usa la máquina de fondos asistidos o una banda elástica.",
    "variants": [
      "Fondos asistidos",
      "Fondos con lastre"
    ],
    "defaultRest": 120
  },
  {
    "id": "flexiones_pecho",
    "name": "Flexiones / Lagartijas",
    "aliases": [
      "push ups",
      "lagartijas",
      "planchas pecho",
      "calistenia pecho"
    ],
    "group": "pecho",
    "type": "peso_corporal",
    "category": "compuesto",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Peso corporal (suelo o agarres push-up)",
    "primary": [
      "Pectoral mayor"
    ],
    "secondary": [
      "Tríceps",
      "Deltoides anterior",
      "Core"
    ],
    "mp": [
      "chest"
    ],
    "ms": [
      "triceps",
      "front_delts",
      "abs"
    ],
    "description": "Básico de calistenia entrenable en casa o gym con múltiples niveles de dificultad.",
    "setup": "Apoya manos un poco más anchas que los hombros y forma una línea recta de cabeza a talones apretando glúteos y abdomen.",
    "instructions": [
      "Baja el pecho casi hasta tocar el suelo llevando los codos a ~45° hacia atrás.",
      "Empuja el suelo con fuerza hasta extender los brazos y separar escápulas arriba.",
      "Mantén la cadera firme sin que se hunda ni suba."
    ],
    "mistakes": [
      "Dejar caer la cadera arqueando la espalda baja.",
      "Hacer medias repeticiones bajando solo la cabeza."
    ],
    "tip": "Más fácil: manos elevadas en banco. Más difícil: pies elevados o mochila/chaleco.",
    "variants": [
      "Flexiones inclinadas",
      "Flexiones declinadas",
      "Flexiones con pausa"
    ],
    "defaultRest": 75
  },
  {
    "id": "pullover_mancuerna",
    "name": "Pullover con Mancuerna",
    "aliases": [
      "dumbbell pullover",
      "pullover pecho espalda"
    ],
    "group": "pecho",
    "type": "mancuerna",
    "category": "aislamiento",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Una mancuerna y banco plano",
    "primary": [
      "Pectoral mayor",
      "Dorsal ancho"
    ],
    "secondary": [
      "Serrato anterior",
      "Tríceps (cabeza larga)"
    ],
    "mp": [
      "chest",
      "lats"
    ],
    "ms": [
      "triceps",
      "abs"
    ],
    "description": "Trabaja la caja torácica combinando estiramiento de pectoral y dorsal.",
    "setup": "Apoya la espalda en el banco (a lo largo o atravesado) sosteniendo un extremo de la mancuerna con ambas palmas.",
    "instructions": [
      "Con codos semiflexionados y abdomen firme, baja la mancuerna en arco detrás de la cabeza.",
      "Detente cuando los brazos queden alineados con tu torso y sientas el estiramiento.",
      "Regresa sobre el pecho contrayendo pectoral y dorsales."
    ],
    "mistakes": [
      "Arquear en exceso las costillas y la zona lumbar al bajar.",
      "Doblar mucho los codos convirtiéndolo en press francés."
    ],
    "tip": "Mantén la cadera ligeramente abajo para estirar mejor sin forzar la lumbar.",
    "variants": [
      "Pullover en polea alta",
      "Pullover en máquina"
    ],
    "defaultRest": 90
  },
  {
    "id": "peso_muerto_convencional",
    "name": "Peso Muerto Convencional",
    "aliases": [
      "deadlift",
      "peso muerto barra"
    ],
    "group": "espalda",
    "type": "barra",
    "category": "compuesto",
    "difficulty": "avanzado",
    "unilateral": false,
    "equipment": "Barra olímpica y discos",
    "primary": [
      "Cadena posterior",
      "Erectores espinales",
      "Glúteos"
    ],
    "secondary": [
      "Isquiotibiales",
      "Trapecio",
      "Antebrazos"
    ],
    "mp": [
      "lower_back",
      "glutes",
      "hamstrings"
    ],
    "ms": [
      "traps",
      "lats",
      "forearms"
    ],
    "description": "Levantamiento compuesto rey para fuerza total y densidad de toda la cadena posterior.",
    "setup": "Pies al ancho de cadera con la barra sobre la mitad del pie. Toma la barra por fuera de las piernas, tensa dorsales ('aprieta naranjas en las axilas') y toma aire al abdomen.",
    "instructions": [
      "Quita la holgura de la barra antes de despegar y empuja el suelo con las piernas.",
      "Mantén la barra rozando espinillas y muslos mientras subes cadera y pecho al unísono.",
      "Bloquea apretando glúteos sin hiperextender la espalda atrás y baja controlado."
    ],
    "mistakes": [
      "Redondear la zona lumbar al despegar por falta de tensión previa.",
      "Alejar la barra del cuerpo o dar un tirón brusco con los brazos."
    ],
    "tip": "Piensa en 'empujar el piso hacia abajo con los pies' en vez de jalar con la espalda baja.",
    "variants": [
      "Peso muerto sumo",
      "Peso muerto con barra hexagonal (Trap Bar)"
    ],
    "defaultRest": 180
  },
  {
    "id": "dominadas",
    "name": "Dominadas Pronas",
    "aliases": [
      "pull ups",
      "barra fija espalda",
      "dominadas abiertas"
    ],
    "group": "espalda",
    "type": "peso_corporal",
    "category": "compuesto",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Barra de dominadas (opcional lastre o máquina asistida)",
    "primary": [
      "Dorsal ancho"
    ],
    "secondary": [
      "Bíceps",
      "Romboides",
      "Trapecio inferior",
      "Antebrazos"
    ],
    "mp": [
      "lats"
    ],
    "ms": [
      "biceps",
      "upper_back",
      "forearms"
    ],
    "description": "Tracción vertical reina para amplitud dorsal y fuerza relativa.",
    "setup": "Agarre prono (palmas al frente) algo más ancho que los hombros. Cuélgate y deprime escápulas antes de jalar.",
    "instructions": [
      "Dirige los codos hacia abajo y ligeramente al frente llevando el pecho hacia la barra.",
      "Sube hasta pasar la barbilla por encima de la barra sin balancear piernas.",
      "Desciende por completo en 2–3 segundos hasta extender brazos."
    ],
    "mistakes": [
      "Hacer impulso con las piernas (kipping) o acortar el rango abajo.",
      "Encoger hombros hacia las orejas al final de la subida."
    ],
    "tip": "Imagina que tus manos son ganchos y que jalas desde los codos hacia tus bolsillos.",
    "variants": [
      "Dominadas supinas (Chin-ups)",
      "Dominadas agarre neutro",
      "Dominadas asistidas"
    ],
    "defaultRest": 120
  },
  {
    "id": "dominadas_supinas",
    "name": "Dominadas Supinas (Chin-Ups)",
    "aliases": [
      "chin ups",
      "dominadas cerradas",
      "dominadas biceps"
    ],
    "group": "espalda",
    "type": "peso_corporal",
    "category": "compuesto",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Barra de dominadas",
    "primary": [
      "Dorsal ancho",
      "Bíceps braquial"
    ],
    "secondary": [
      "Espalda media",
      "Antebrazos"
    ],
    "mp": [
      "lats",
      "biceps"
    ],
    "ms": [
      "upper_back",
      "forearms"
    ],
    "description": "Tracción vertical con palmas hacia ti; mayor palanca y gran trabajo de dorsal bajo y bíceps.",
    "setup": "Sujeta la barra al ancho de los hombros con palmas mirándote y abdomen compacto.",
    "instructions": [
      "Baja las escápulas y jala llevando la parte alta del pecho hacia la barra.",
      "Controla la cima 1 segundo evitando encorvar el pecho.",
      "Baja lento hasta estirar casi por completo los codos."
    ],
    "mistakes": [
      "Cruzar y patear las piernas para subir.",
      "No bajar por completo entre repeticiones."
    ],
    "tip": "Excelente paso intermedio si las dominadas pronas aún te cuestan.",
    "variants": [
      "Dominadas neutras",
      "Jalón supino en polea"
    ],
    "defaultRest": 120
  },
  {
    "id": "jalon_pecho",
    "name": "Jalón al Pecho en Polea",
    "aliases": [
      "lat pulldown",
      "polea espalda",
      "jalon abierto"
    ],
    "group": "espalda",
    "type": "polea",
    "category": "compuesto",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Torre de polea alta y barra larga",
    "primary": [
      "Dorsal ancho"
    ],
    "secondary": [
      "Bíceps",
      "Redondo mayor",
      "Romboides"
    ],
    "mp": [
      "lats"
    ],
    "ms": [
      "biceps",
      "upper_back"
    ],
    "description": "Tracción vertical fácil de progresar kilo a kilo para amplitud de espalda.",
    "setup": "Ajusta los rodillos firmes sobre los muslos, toma la barra ~1.3× el ancho de hombros e inclina el torso apenas 10–15° atrás.",
    "instructions": [
      "Inicia bajando las escápulas y tira de los codos hacia tus costados.",
      "Lleva la barra hasta la parte alta del pecho (clavícula) sin balancearte atrás.",
      "Sube controlado dejando estirar los dorsales completamente arriba."
    ],
    "mistakes": [
      "Inclinarse 45° hacia atrás convirtiéndolo en un remo.",
      "Jalar detrás de la nuca (estresante para el hombro)."
    ],
    "tip": "Usa agarre sin pulgar rodeando (falso agarre) si sientes demasiado los antebrazos.",
    "variants": [
      "Jalón agarre neutro",
      "Jalón unilateral en polea"
    ],
    "defaultRest": 90
  },
  {
    "id": "jalon_agarre_neutro",
    "name": "Jalón Agarre Cerrado / Neutro (Triángulo)",
    "aliases": [
      "close grip pulldown",
      "jalon triangulo",
      "jalon v"
    ],
    "group": "espalda",
    "type": "polea",
    "category": "compuesto",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Polea alta con triángulo V o barra neutra estrecha",
    "primary": [
      "Dorsal ancho (fibras bajas)"
    ],
    "secondary": [
      "Bíceps",
      "Braquial",
      "Espalda media"
    ],
    "mp": [
      "lats"
    ],
    "ms": [
      "biceps",
      "upper_back"
    ],
    "description": "Enfoca el recorrido sagital del dorsal ancho con gran estiramiento y confort de hombros.",
    "setup": "Fija bien las rodillas bajo el soporte y sujeta el triángulo con palmas enfrentadas.",
    "instructions": [
      "Saca el pecho y jala llevando los codos hacia adelante y abajo pegados al torso.",
      "Acerca el triángulo a la parte media-alta del pecho y sostén 1 segundo.",
      "Extiende hacia arriba con control sintiendo el estiramiento lateral de la espalda."
    ],
    "mistakes": [
      "Abrir los codos hacia afuera en vez de mantenerlos pegados al costado.",
      "Usar inercia lumbar para arrancar el peso."
    ],
    "tip": "Uno de los mejores ejercicios para realmente 'sentir' el dorsal trabajando.",
    "variants": [
      "Jalón unilateral de rodillas",
      "Dominadas neutras"
    ],
    "defaultRest": 90
  },
  {
    "id": "remo_barra",
    "name": "Remo con Barra",
    "aliases": [
      "barbell row",
      "remo inclinado",
      "bent over row"
    ],
    "group": "espalda",
    "type": "barra",
    "category": "compuesto",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Barra olímpica y discos",
    "primary": [
      "Espalda media",
      "Dorsal ancho",
      "Romboides"
    ],
    "secondary": [
      "Trapecio medio",
      "Bíceps",
      "Deltoides posterior",
      "Erectores"
    ],
    "mp": [
      "upper_back",
      "lats"
    ],
    "ms": [
      "traps",
      "biceps",
      "rear_delts",
      "lower_back"
    ],
    "description": "Tracción horizontal pesada clave para grosor y densidad de espalda.",
    "setup": "Sujeta la barra al ancho de hombros, flexiona ligeramente rodillas e inclina el torso a ~45° con espalda completamente neutra.",
    "instructions": [
      "Tira de la barra hacia el ombligo o parte baja del esternón juntando las escápulas.",
      "Mantén el ángulo del torso estable sin dar tirones verticales.",
      "Baja controlado hasta estirar los brazos sin soltar la tensión abdominal."
    ],
    "mistakes": [
      "Ponerse casi de pie para mover demasiado peso.",
      "Redondear la zona lumbar por fatiga."
    ],
    "tip": "Codos pegados al cuerpo → más dorsal; codos abiertos ~60° hacia el pecho → más espalda alta y trapecio.",
    "variants": [
      "Remo Pendlay",
      "Remo con barra supino (Yates)"
    ],
    "defaultRest": 120
  },
  {
    "id": "remo_mancuerna_unilateral",
    "name": "Remo con Mancuerna a Una Mano",
    "aliases": [
      "one arm dumbbell row",
      "serrucho espalda",
      "remo serrucho"
    ],
    "group": "espalda",
    "type": "mancuerna",
    "category": "compuesto",
    "difficulty": "principiante",
    "unilateral": true,
    "equipment": "Mancuerna y banco plano",
    "primary": [
      "Dorsal ancho",
      "Espalda media"
    ],
    "secondary": [
      "Bíceps",
      "Romboides",
      "Core"
    ],
    "mp": [
      "lats",
      "upper_back"
    ],
    "ms": [
      "biceps",
      "rear_delts",
      "forearms"
    ],
    "description": "Remo unilateral de gran recorrido que elimina fatiga lumbar y corrige asimetrías.",
    "setup": "Apoya mano y rodilla de un lado en el banco (o trípode con pies en el suelo) manteniendo la espalda paralela al piso.",
    "instructions": [
      "Deja colgar el hombro ligeramente para estirar el dorsal abajo.",
      "Jala trazando un arco hacia tu cadera (no recto hacia el hombro).",
      "Pausa 1 segundo arriba y desciende lento sin rotar el torso."
    ],
    "mistakes": [
      "Girar el torso hacia el techo para subir una mancuerna muy pesada.",
      "Jalar con el bíceps hacia la axila en vez de hacia la cadera."
    ],
    "tip": "Imagina que guardas la mancuerna en el bolsillo trasero del pantalón.",
    "variants": [
      "Remo Meadows",
      "Remo en banco inclinado con pecho apoyado"
    ],
    "defaultRest": 90
  },
  {
    "id": "remo_polea_sentado",
    "name": "Remo Sentado en Polea (Gironda)",
    "aliases": [
      "seated cable row",
      "remo bajo polea",
      "remo gironda"
    ],
    "group": "espalda",
    "type": "polea",
    "category": "compuesto",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Polea baja con triángulo o barra ancha",
    "primary": [
      "Dorsal ancho",
      "Romboides",
      "Trapecio medio"
    ],
    "secondary": [
      "Bíceps",
      "Deltoides posterior"
    ],
    "mp": [
      "upper_back",
      "lats"
    ],
    "ms": [
      "biceps",
      "rear_delts"
    ],
    "description": "Tensión continua ideal para hipertrofia segura de espalda media y dorsal.",
    "setup": "Siéntate erguido, rodillas semiflexionadas, pecho alto y hombros abajo.",
    "instructions": [
      "Jala el agarre hacia el abdomen llevando los codos hacia atrás y juntando escápulas.",
      "Haz una pausa breve contrayendo la espalda.",
      "Extiende los brazos hacia adelante dejando que las escápulas se separen con control, sin encorvar la zona lumbar."
    ],
    "mistakes": [
      "Balancearse adelante y atrás como si remaras un bote.",
      "Subir los hombros hacia las orejas."
    ],
    "tip": "Usa agarre ancho neutro si quieres enfatizar espalda alta y deltoides posterior.",
    "variants": [
      "Remo unilateral en polea",
      "Remo en máquina sentada"
    ],
    "defaultRest": 90
  },
  {
    "id": "remo_maquina_hammer",
    "name": "Remo en Máquina (Hammer / Pecho Apoyado)",
    "aliases": [
      "machine row",
      "hammer strength row",
      "remo pecho apoyado"
    ],
    "group": "espalda",
    "type": "maquina",
    "category": "compuesto",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Máquina de remo sentado con apoyo en pecho",
    "primary": [
      "Espalda media",
      "Dorsal ancho"
    ],
    "secondary": [
      "Trapecio medio",
      "Bíceps",
      "Deltoides posterior"
    ],
    "mp": [
      "upper_back",
      "lats"
    ],
    "ms": [
      "traps",
      "biceps",
      "rear_delts"
    ],
    "description": "Máxima estabilidad y cero estrés lumbar para cargar pesado con técnica impecable.",
    "setup": "Ajusta el asiento y el soporte del pecho para alcanzar las asas con el brazo extendido sin despegar el esternón.",
    "instructions": [
      "Mantén el pecho pegado al soporte durante toda la serie.",
      "Jala llevando los codos atrás hasta exprimir la espalda 1 segundo.",
      "Regresa despacio estirando por completo."
    ],
    "mistakes": [
      "Despegar el pecho del cojín para hacer trampa con la espalda baja.",
      "Acelerar demasiado la fase negativa."
    ],
    "tip": "También puedes hacerlo a una mano a la vez para mayor contracción.",
    "variants": [
      "Remo en banco inclinado con mancuernas",
      "Remo en barra T"
    ],
    "defaultRest": 90
  },
  {
    "id": "remo_barra_t",
    "name": "Remo en Barra T (T-Bar Row)",
    "aliases": [
      "t bar row",
      "remo landmine",
      "remo esquina"
    ],
    "group": "espalda",
    "type": "maquina",
    "category": "compuesto",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Máquina de barra T o barra en esquina (Landmine)",
    "primary": [
      "Espalda media",
      "Romboides",
      "Trapecio medio"
    ],
    "secondary": [
      "Dorsal ancho",
      "Bíceps",
      "Erectores"
    ],
    "mp": [
      "upper_back",
      "traps"
    ],
    "ms": [
      "lats",
      "biceps",
      "lower_back"
    ],
    "description": "Constructor legendario de densidad y grosor en el centro de la espalda.",
    "setup": "Si tiene apoyo de pecho, pégalo firme; si es libre, adopta postura de bisagra a 45° con abdomen bloqueado.",
    "instructions": [
      "Jala el agarre hacia el pecho/abdomen juntando fuerte los omóplatos.",
      "Sostén un instante arriba sintiendo la espalda alta apretada.",
      "Desciende controlado sin dejar que el peso te encorve."
    ],
    "mistakes": [
      "Recortar el recorrido con discos demasiado grandes (usa discos de 10 o 15 kg si es barra libre).",
      "Balancear la cadera arriba y abajo."
    ],
    "tip": "El agarre ancho prono golpea durísimo el trapecio medio y romboides.",
    "variants": [
      "Remo con barra",
      "Remo Hammer"
    ],
    "defaultRest": 120
  },
  {
    "id": "pullover_polea_alta",
    "name": "Pullover en Polea Alta (Brazos Rectos)",
    "aliases": [
      "straight arm pulldown",
      "jalon brazos rectos",
      "pullover cuerda"
    ],
    "group": "espalda",
    "type": "polea",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Polea alta con cuerda o barra recta",
    "primary": [
      "Dorsal ancho"
    ],
    "secondary": [
      "Redondo mayor",
      "Tríceps (cabeza larga)",
      "Core"
    ],
    "mp": [
      "lats"
    ],
    "ms": [
      "triceps",
      "abs"
    ],
    "description": "Aísla el dorsal ancho sin intervención del bíceps; excelente como primer o último ejercicio.",
    "setup": "De pie frente a la polea alta, da dos pasos atrás, inclina ligeramente el torso y fija los codos casi rectos.",
    "instructions": [
      "Con brazos extendidos (microflexión fija), barre la cuerda/barra en arco hacia tus muslos.",
      "Al llegar abajo saca el pecho y aprieta fuerte los dorsales 1 segundo.",
      "Sube controladamente hasta que los brazos queden junto a las orejas."
    ],
    "mistakes": [
      "Doblar y estirar los codos convirtiéndolo en extensión de tríceps.",
      "Usar demasiado peso encorvando los hombros al frente."
    ],
    "tip": "Con cuerda puedes abrir las manos a los costados de la cadera al final para exprimir aún más.",
    "variants": [
      "Pullover con mancuerna",
      "Pullover en máquina Nautilus"
    ],
    "defaultRest": 75
  },
  {
    "id": "encogimientos_trapecio",
    "name": "Encogimientos de Trapecio (Shrugs)",
    "aliases": [
      "shrugs",
      "trapecio mancuernas",
      "trapecio barra",
      "encogimientos"
    ],
    "group": "espalda",
    "type": "mancuerna",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Mancuernas, barra o máquina Smith",
    "primary": [
      "Trapecio superior"
    ],
    "secondary": [
      "Antebrazos (agarre)"
    ],
    "mp": [
      "traps"
    ],
    "ms": [
      "forearms"
    ],
    "description": "Aislamiento directo para fortalecer y desarrollar el trapecio superior.",
    "setup": "De pie sosteniendo las mancuernas a los costados con brazos totalmente extendidos y cuello neutro.",
    "instructions": [
      "Eleva los hombros directamente hacia tus orejas (en línea recta, sin rotarlos).",
      "Mantén la contracción máxima 1–2 segundos arriba.",
      "Desciende despacio hasta estirar por completo los hombros abajo."
    ],
    "mistakes": [
      "Hacer círculos con los hombros (no añade beneficio y sobrecarga el manguito).",
      "Adelantar la cabeza o doblar los codos."
    ],
    "tip": "Inclina el torso apenas 10° al frente para alinear mejor las fibras del trapecio.",
    "variants": [
      "Encogimientos con barra",
      "Encogimientos en polea baja"
    ],
    "defaultRest": 60
  },
  {
    "id": "hiperextensiones_lumbares",
    "name": "Hiperextensiones Lumbares (Banco 45°)",
    "aliases": [
      "back extension",
      "lumbares banco",
      "extension espalda"
    ],
    "group": "espalda",
    "type": "peso_corporal",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Banco romano de 45° (opcional disco)",
    "primary": [
      "Erectores espinales (lumbar)"
    ],
    "secondary": [
      "Glúteos",
      "Isquiotibiales"
    ],
    "mp": [
      "lower_back"
    ],
    "ms": [
      "glutes",
      "hamstrings"
    ],
    "description": "Fortalece la espalda baja, glúteos y salud postural sin compresión axial.",
    "setup": "Ajusta el cojín justo por debajo de los huesos de la cadera para permitir flexionar desde la pelvis.",
    "instructions": [
      "Desciende con control manteniendo la espalda neutra (o ligera flexión controlada).",
      "Sube apretando glúteos y espalda baja hasta quedar en línea recta con tus piernas.",
      "Detente en línea neutra sin arquear exageradamente hacia atrás."
    ],
    "mistakes": [
      "Hiperextender violentamente la columna hacia atrás al subir.",
      "Subir con balanceo rápido."
    ],
    "tip": "Espalda recta y glúteos apretados enfoca más glúteo/femoral; enrollar y desenrollar suave trabaja más erectores.",
    "variants": [
      "Hiperextensión con disco",
      "Buenos días con barra"
    ],
    "defaultRest": 75
  },
  {
    "id": "press_militar_barra",
    "name": "Press Militar con Barra (OHP)",
    "aliases": [
      "overhead press",
      "ohp",
      "press militar pie",
      "hombro barra"
    ],
    "group": "hombros",
    "type": "barra",
    "category": "compuesto",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Barra olímpica y rack",
    "primary": [
      "Deltoides anterior",
      "Deltoides medio"
    ],
    "secondary": [
      "Tríceps",
      "Trapecio superior",
      "Core"
    ],
    "mp": [
      "front_delts",
      "side_delts"
    ],
    "ms": [
      "triceps",
      "traps",
      "abs"
    ],
    "description": "Empuje vertical estricto de pie para fuerza real de hombros y estabilidad del core.",
    "setup": "Saca la barra apoyándola sobre las clavículas, agarre apenas más ancho que hombros, codos ligeramente delante de la barra, glúteos y abdomen apretados.",
    "instructions": [
      "Inhala y empuja la barra verticalmente apartando levemente la barbilla.",
      "En cuanto pase la frente, mete ligeramente la cabeza al frente para alinear la barra sobre los hombros.",
      "Baja con control hasta las clavículas sin impulso de piernas."
    ],
    "mistakes": [
      "Arquear la espalda baja convirtiéndolo en press inclinado de pie.",
      "Empujar la barra hacia adelante en vez de en línea vertical."
    ],
    "tip": "Apretar los glúteos todo el tiempo bloquea la pelvis y protege tu espalda baja.",
    "variants": [
      "Press militar sentado",
      "Push Press"
    ],
    "defaultRest": 120
  },
  {
    "id": "press_hombro_mancuernas",
    "name": "Press de Hombro con Mancuernas",
    "aliases": [
      "dumbbell shoulder press",
      "press hombro sentado"
    ],
    "group": "hombros",
    "type": "mancuerna",
    "category": "compuesto",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Mancuernas y banco casi vertical (~80°)",
    "primary": [
      "Deltoides anterior",
      "Deltoides medio"
    ],
    "secondary": [
      "Tríceps",
      "Trapecio"
    ],
    "mp": [
      "front_delts",
      "side_delts"
    ],
    "ms": [
      "triceps",
      "traps"
    ],
    "description": "Empuje vertical sentado con amplio rango de movimiento y cómodo para las articulaciones.",
    "setup": "Pon el respaldo a un punto antes de 90° (~80°), pies firmes y codos unos 30° adelantados (plano escapular).",
    "instructions": [
      "Empuja las mancuernas arriba hasta extender casi por completo sin chocarlas.",
      "Mantén la zona lumbar estable contra el respaldo.",
      "Baja despacio hasta que las mancuernas lleguen a la altura de las orejas/mandíbula."
    ],
    "mistakes": [
      "Abrir los codos completamente en línea con las orejas (molestia articular).",
      "Recortar la bajada a la mitad."
    ],
    "tip": "Adelantar ligeramente los codos (~30°) cuida el manguito rotador y te da más fuerza.",
    "variants": [
      "Press Arnold",
      "Press unilateral de pie"
    ],
    "defaultRest": 90
  },
  {
    "id": "press_arnold",
    "name": "Press Arnold con Mancuernas",
    "aliases": [
      "arnold press",
      "hombro arnold"
    ],
    "group": "hombros",
    "type": "mancuerna",
    "category": "compuesto",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Mancuernas y banco con respaldo",
    "primary": [
      "Deltoides anterior",
      "Deltoides medio"
    ],
    "secondary": [
      "Tríceps",
      "Trapecio"
    ],
    "mp": [
      "front_delts",
      "side_delts"
    ],
    "ms": [
      "triceps"
    ],
    "description": "Variante con rotación fluida que aumenta el tiempo bajo tensión en las cabezas anterior y lateral.",
    "setup": "Siéntate erguido sosteniendo las mancuernas frente a los hombros con las palmas mirando hacia tu cara.",
    "instructions": [
      "Abre los codos hacia los lados mientras rotas las palmas al frente y empujas arriba.",
      "Extiende controladamente sobre la cabeza sin arquear la espalda.",
      "Invierte el giro suavemente al bajar frente a tu rostro."
    ],
    "mistakes": [
      "Usar demasiado peso y girar bruscamente las muñecas.",
      "Chocar las mancuernas arriba."
    ],
    "tip": "Usa un peso 15–20% menor que en tu press de hombro normal y prioriza la fluidez.",
    "variants": [
      "Press de hombro con mancuernas",
      "Press hombro en máquina"
    ],
    "defaultRest": 90
  },
  {
    "id": "press_hombro_maquina",
    "name": "Press de Hombro en Máquina / Smith",
    "aliases": [
      "shoulder press machine",
      "press hombro smith",
      "multipower hombro"
    ],
    "group": "hombros",
    "type": "maquina",
    "category": "compuesto",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Máquina de press de hombro o Máquina Smith",
    "primary": [
      "Deltoides anterior",
      "Deltoides medio"
    ],
    "secondary": [
      "Tríceps",
      "Trapecio"
    ],
    "mp": [
      "front_delts",
      "side_delts"
    ],
    "ms": [
      "triceps"
    ],
    "description": "Empuje guiado de máxima estabilidad para sobrecargar hombros con total seguridad.",
    "setup": "Ajusta el asiento para que las asas inicien a la altura de tus hombros/orejas.",
    "instructions": [
      "Empuja hacia arriba manteniendo la espalda y cabeza apoyadas.",
      "Evita bloquear violentamente los codos en la cima.",
      "Desciende controlado en 2–3 segundos sin soltar el peso entre reps."
    ],
    "mistakes": [
      "Despegar los glúteos o arquear excesivamente la espalda.",
      "Dejar caer las placas de golpe abajo."
    ],
    "tip": "El agarre neutro (palmas mirándose) suele ser el más amigable si alguna vez te molestaron los hombros.",
    "variants": [
      "Press militar en Smith",
      "Press unilateral en máquina"
    ],
    "defaultRest": 90
  },
  {
    "id": "elevaciones_laterales",
    "name": "Elevaciones Laterales con Mancuernas",
    "aliases": [
      "lateral raise",
      "vuelos laterales",
      "hombro lateral"
    ],
    "group": "hombros",
    "type": "mancuerna",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Mancuernas",
    "primary": [
      "Deltoides lateral (medio)"
    ],
    "secondary": [
      "Trapecio superior"
    ],
    "mp": [
      "side_delts"
    ],
    "ms": [
      "traps"
    ],
    "description": "Aislamiento fundamental para dar anchura y forma redondeada a los hombros.",
    "setup": "De pie (o sentado) con ligera inclinación del torso hacia adelante y mancuernas a los costados.",
    "instructions": [
      "Eleva los brazos hacia los lados (unos 20° adelantados, plano escapular) liderando con los codos.",
      "Detente a la altura de los hombros sin encoger el cuello.",
      "Baja lento en 2 segundos resistiendo la gravedad."
    ],
    "mistakes": [
      "Balancear la cadera para lanzar pesas demasiado pesadas.",
      "Subir las manos más alto que los codos o girar el pulgar hacia abajo."
    ],
    "tip": "Piensa en 'alejar las mancuernas hacia las paredes laterales' en lugar de solo subirlas.",
    "variants": [
      "Elevaciones laterales sentado",
      "Elevaciones laterales en polea"
    ],
    "defaultRest": 60
  },
  {
    "id": "elevaciones_laterales_polea",
    "name": "Elevaciones Laterales en Polea",
    "aliases": [
      "cable lateral raise",
      "vuelos polea",
      "lateral unilateral polea"
    ],
    "group": "hombros",
    "type": "polea",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": true,
    "equipment": "Polea baja/muñeca con agarre individual",
    "primary": [
      "Deltoides lateral (medio)"
    ],
    "secondary": [
      "Trapecio superior"
    ],
    "mp": [
      "side_delts"
    ],
    "ms": [
      "traps"
    ],
    "description": "Mantiene tensión desde el inicio del movimiento donde las mancuernas casi no pesan.",
    "setup": "Coloca la polea a la altura de tu muñeca (no al ras del suelo) y ponte de lado sujetando el agarre con la mano lejana.",
    "instructions": [
      "Con el brazo ligeramente adelantado, eleva en arco hasta la altura del hombro.",
      "Pausa brevemente arriba sin encoger el trapecio.",
      "Controla el regreso hasta que el cable cruce frente a tu muslo."
    ],
    "mistakes": [
      "Girar el torso con cada repetición.",
      "Colocar peso excesivo que obliga a doblar demasiado el codo."
    ],
    "tip": "Poner la polea a la altura de la cadera/muñeca alinea la máxima tensión en el estiramiento del deltoides.",
    "variants": [
      "Elevaciones laterales en máquina",
      "Elevaciones con mancuernas"
    ],
    "defaultRest": 60
  },
  {
    "id": "elevaciones_frontales",
    "name": "Elevaciones Frontales",
    "aliases": [
      "front raise",
      "vuelos frontales",
      "hombro frontal"
    ],
    "group": "hombros",
    "type": "mancuerna",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Mancuernas, disco o polea baja",
    "primary": [
      "Deltoides anterior"
    ],
    "secondary": [
      "Pectoral superior",
      "Core"
    ],
    "mp": [
      "front_delts"
    ],
    "ms": [
      "chest"
    ],
    "description": "Aislamiento para la parte frontal del hombro.",
    "setup": "De pie con pies firmes, abdomen contraído y mancuernas o disco frente a los muslos.",
    "instructions": [
      "Eleva los brazos al frente (alternos o simultáneos) con ligera flexión de codos hasta la altura de los ojos.",
      "Mantén el torso quieto sin echarte hacia atrás.",
      "Baja controlado sin dejar caer el peso."
    ],
    "mistakes": [
      "Usar balanceo de cadera para subir el peso.",
      "Subir demasiado por encima de la cabeza."
    ],
    "tip": "Con agarre neutro (pulgar arriba) reduces la fricción en el hombro.",
    "variants": [
      "Elevación frontal con disco",
      "Elevación frontal en polea con cuerda"
    ],
    "defaultRest": 60
  },
  {
    "id": "face_pull",
    "name": "Face Pull en Polea",
    "aliases": [
      "facepull",
      "deltoides posterior polea",
      "salud hombro"
    ],
    "group": "hombros",
    "type": "polea",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Polea alta con cuerda",
    "primary": [
      "Deltoides posterior",
      "Rotadores externos"
    ],
    "secondary": [
      "Trapecio medio",
      "Romboides"
    ],
    "mp": [
      "rear_delts"
    ],
    "ms": [
      "upper_back",
      "traps"
    ],
    "description": "Esencial para hombro posterior, postura erguida y prevención de lesiones de hombro.",
    "setup": "Ajusta la polea a la altura de tu frente y sujeta la cuerda con agarre neutro (pulgares apuntando hacia ti).",
    "instructions": [
      "Jala la cuerda hacia tu frente separando las manos hacia los lados.",
      "Al final del recorrido rota los antebrazos hacia atrás (como haciendo pose de doble bíceps).",
      "Sostén 1 segundo atrás y regresa controlado."
    ],
    "mistakes": [
      "Poner demasiado peso y perder la rotación externa dejando los codos por delante de las manos.",
      "Inclinar todo el cuerpo atrás."
    ],
    "tip": "Prioriza sentir el ardor atrás del hombro con peso moderado y 12–20 reps.",
    "variants": [
      "Face pull sentado",
      "Pec Deck inverso"
    ],
    "defaultRest": 60
  },
  {
    "id": "pajaros_pecdeck_inverso",
    "name": "Pec Deck Inverso / Pájaros Posterior",
    "aliases": [
      "reverse pec deck",
      "rear delt fly",
      "pajaros mancuernas",
      "hombro posterior"
    ],
    "group": "hombros",
    "type": "maquina",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Máquina Pec Deck inverso (o mancuernas en banco inclinado)",
    "primary": [
      "Deltoides posterior"
    ],
    "secondary": [
      "Romboides",
      "Trapecio medio"
    ],
    "mp": [
      "rear_delts"
    ],
    "ms": [
      "upper_back"
    ],
    "description": "Aísla de forma precisa la parte trasera del hombro para un deltoides 3D equilibrado.",
    "setup": "Siéntate de frente al respaldo con el pecho apoyado y toma las asas a la altura de los hombros.",
    "instructions": [
      "Abre los brazos hacia los lados y atrás pensando en barrer amplio (no en juntar escápulas).",
      "Detente cuando los brazos queden en línea con tu torso.",
      "Regresa despacio sin perder tensión."
    ],
    "mistakes": [
      "Llevar los brazos demasiado atrás cerrando escápulas (ahí trabaja más la espalda que el hombro).",
      "Encoger el cuello."
    ],
    "tip": "Usar agarre neutro (palmas enfrentadas) suele activar mejor el deltoides posterior.",
    "variants": [
      "Pájaros con mancuernas en banco inclinado",
      "Cruce inverso en poleas"
    ],
    "defaultRest": 60
  },
  {
    "id": "remo_menton",
    "name": "Remo al Mentón (Agarre Amplio)",
    "aliases": [
      "upright row",
      "remo vertical",
      "remo al cuello"
    ],
    "group": "hombros",
    "type": "barra",
    "category": "compuesto",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Barra Z, mancuernas o polea baja",
    "primary": [
      "Deltoides lateral (medio)",
      "Trapecio superior"
    ],
    "secondary": [
      "Bíceps",
      "Antebrazos"
    ],
    "mp": [
      "side_delts",
      "traps"
    ],
    "ms": [
      "biceps",
      "forearms"
    ],
    "description": "Compuesto muy eficaz para hombro lateral y trapecio usando agarre al ancho de hombros.",
    "setup": "Sujeta la barra Z o mancuernas al ancho de tus hombros (nunca muy juntas) frente a los muslos.",
    "instructions": [
      "Eleva los codos hacia los lados y arriba manteniendo la carga cerca del torso.",
      "Detente cuando la barra llegue a la altura del pecho alto (codos a nivel de hombros).",
      "Baja controlado."
    ],
    "mistakes": [
      "Agarre demasiado estrecho subiendo hasta la barbilla (puede pellizcar el hombro).",
      "Subir las manos más alto que los codos."
    ],
    "tip": "Hacerlo con mancuernas o cuerda en polea permite una trayectoria mucho más cómoda para las muñecas.",
    "variants": [
      "Remo vertical con mancuernas",
      "Remo vertical en polea con cuerda"
    ],
    "defaultRest": 75
  },
  {
    "id": "curl_barra_z",
    "name": "Curl de Bíceps con Barra Z",
    "aliases": [
      "ez bar curl",
      "curl biceps barra",
      "curl parado"
    ],
    "group": "biceps",
    "type": "barra",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Barra Z o barra recta y discos",
    "primary": [
      "Bíceps braquial"
    ],
    "secondary": [
      "Braquial",
      "Braquiorradial",
      "Antebrazos"
    ],
    "mp": [
      "biceps"
    ],
    "ms": [
      "forearms"
    ],
    "description": "Clásico de sobrecarga progresiva para masa y fuerza de bíceps con comodidad de muñecas.",
    "setup": "De pie con pies firmes, pecho alto y codos pegados a los costados del torso.",
    "instructions": [
      "Flexiona los codos llevando la barra hacia los hombros sin balancear la espalda.",
      "Aprieta firme los bíceps 1 segundo arriba.",
      "Desciende lento en 2–3 segundos hasta extender casi por completo."
    ],
    "mistakes": [
      "Echar la espalda hacia atrás para lanzar el peso.",
      "Adelantar demasiado los codos haciendo que el hombro tome la carga."
    ],
    "tip": "Aprieta glúteos y abdomen para evitar el balanceo involuntario.",
    "variants": [
      "Curl con barra recta",
      "Curl en polea baja con barra"
    ],
    "defaultRest": 75
  },
  {
    "id": "curl_alterno_mancuernas",
    "name": "Curl Alterno con Mancuernas",
    "aliases": [
      "dumbbell bicep curl",
      "curl mancuernas",
      "curl supinado"
    ],
    "group": "biceps",
    "type": "mancuerna",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": true,
    "equipment": "Mancuernas",
    "primary": [
      "Bíceps braquial"
    ],
    "secondary": [
      "Braquial",
      "Antebrazos"
    ],
    "mp": [
      "biceps"
    ],
    "ms": [
      "forearms"
    ],
    "description": "Trabaja tanto la flexión del codo como la supinación natural del antebrazo.",
    "setup": "De pie o sentado, brazos colgando a los costados con agarre neutro.",
    "instructions": [
      "Sube una mancuerna mientras giras la palma hacia arriba (supinación) buscando elevar el meñique.",
      "Aprieta arriba manteniendo el codo cerca de las costillas.",
      "Baja controlado antes de cambiar al otro brazo."
    ],
    "mistakes": [
      "Alternar demasiado rápido usando impulso.",
      "Dejar caer el peso sin controlar la bajada."
    ],
    "tip": "Gira conscientemente la palma hacia afuera al subir para reclutar al máximo el bíceps.",
    "variants": [
      "Curl simultáneo con mancuernas",
      "Curl sentado"
    ],
    "defaultRest": 75
  },
  {
    "id": "curl_inclinado_mancuernas",
    "name": "Curl Inclinado con Mancuernas",
    "aliases": [
      "incline dumbbell curl",
      "curl banco inclinado"
    ],
    "group": "biceps",
    "type": "mancuerna",
    "category": "aislamiento",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Mancuernas y banco a 45°",
    "primary": [
      "Cabeza larga del bíceps"
    ],
    "secondary": [
      "Braquial",
      "Antebrazos"
    ],
    "mp": [
      "biceps"
    ],
    "ms": [
      "forearms"
    ],
    "description": "Maximiza el estiramiento de la cabeza larga del bíceps con los brazos detrás del cuerpo.",
    "setup": "Recuesta espalda y cabeza en un banco a 45° dejando los brazos colgar verticales detrás del torso.",
    "instructions": [
      "Manteniendo los codos apuntando hacia el suelo, flexiona llevando las mancuernas arriba.",
      "Evita adelantar los codos al subir.",
      "Baja lento en 3 segundos hasta sentir un estiramiento completo abajo."
    ],
    "mistakes": [
      "Despegar los hombros del respaldo para ayudarte.",
      "Elegir un peso demasiado alto que te impide mantener los codos atrás."
    ],
    "tip": "Haz una pausa de 1 segundo abajo estirando por completo el tríceps para quitar rebote.",
    "variants": [
      "Curl Bayesiano en polea",
      "Curl alterno inclinado"
    ],
    "defaultRest": 75
  },
  {
    "id": "curl_martillo",
    "name": "Curl Martillo con Mancuernas",
    "aliases": [
      "hammer curl",
      "martillo biceps",
      "antebrazo martillo"
    ],
    "group": "biceps",
    "type": "mancuerna",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Mancuernas",
    "primary": [
      "Braquial",
      "Braquiorradial"
    ],
    "secondary": [
      "Bíceps braquial",
      "Antebrazos"
    ],
    "mp": [
      "biceps",
      "forearms"
    ],
    "ms": [],
    "description": "Da grosor al brazo y construye antebrazos fuertes con agarre neutro.",
    "setup": "De pie con las mancuernas a los lados y palmas enfrentadas (pulgares al frente).",
    "instructions": [
      "Flexiona el codo manteniendo las muñecas firmes y neutras todo el tiempo.",
      "Sube hasta la altura del hombro sin despegar los codos hacia atrás.",
      "Baja por completo de forma controlada."
    ],
    "mistakes": [
      "Doblar las muñecas hacia arriba o balancear los hombros.",
      "Acortar el recorrido inferior."
    ],
    "tip": "Puedes hacerlo cruzado hacia el hombro opuesto (martillo cruzado) para variar el estímulo.",
    "variants": [
      "Curl martillo en polea con cuerda",
      "Curl martillo cruzado"
    ],
    "defaultRest": 60
  },
  {
    "id": "curl_predicador",
    "name": "Curl Predicador (Banco Scott)",
    "aliases": [
      "preacher curl",
      "banco scott",
      "curl maquina biceps"
    ],
    "group": "biceps",
    "type": "maquina",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Banco predicador con barra Z o máquina de bíceps",
    "primary": [
      "Bíceps braquial (cabeza corta)",
      "Braquial"
    ],
    "secondary": [
      "Antebrazos"
    ],
    "mp": [
      "biceps"
    ],
    "ms": [
      "forearms"
    ],
    "description": "Bloquea el torso y los hombros para aislar al 100% la flexión del codo.",
    "setup": "Ajusta el asiento para que las axilas descansen cómodas en el borde superior del cojín sin encoger los hombros.",
    "instructions": [
      "Flexiona controladamente llevando el agarre hacia el rostro sin despegar los codos del cojín.",
      "Detente un instante antes de perder la tensión arriba.",
      "Baja muy controlado en 3 segundos sin hiperextender bruscamente abajo."
    ],
    "mistakes": [
      "Dejar caer el peso en la parte baja (alto estrés en el tendón distal del bíceps).",
      "Levantar los glúteos del asiento para impulsar."
    ],
    "tip": "La parte más valiosa es la bajada lenta y el arranque suave desde abajo.",
    "variants": [
      "Curl predicador unilateral con mancuerna",
      "Curl araña (Spider curl)"
    ],
    "defaultRest": 75
  },
  {
    "id": "curl_bayesiano_polea",
    "name": "Curl Bayesiano en Polea (De Espaldas)",
    "aliases": [
      "bayesian curl",
      "curl polea espalda",
      "curl unilateral polea"
    ],
    "group": "biceps",
    "type": "polea",
    "category": "aislamiento",
    "difficulty": "intermedio",
    "unilateral": true,
    "equipment": "Polea baja con agarre individual",
    "primary": [
      "Cabeza larga del bíceps"
    ],
    "secondary": [
      "Braquial",
      "Antebrazos"
    ],
    "mp": [
      "biceps"
    ],
    "ms": [
      "forearms"
    ],
    "description": "Uno de los mejores ejercicios modernos de hipertrofia: estiramiento máximo + tensión constante.",
    "setup": "Coloca la polea a la altura de la mano, dale la espalda y da un paso al frente para que tu brazo quede estirado detrás de la cadera.",
    "instructions": [
      "Fija el hombro atrás y flexiona el codo llevando la mano hacia el hombro.",
      "Aprieta firme 1 segundo arriba.",
      "Extiende lento dejando que el cable estire el bíceps detrás de ti."
    ],
    "mistakes": [
      "Adelantar el hombro durante la subida perdiendo el estiramiento.",
      "Rotar el torso para jalar más peso."
    ],
    "tip": "Puedes hacerlo con ambos brazos a la vez en un cruce de poleas para ahorrar tiempo.",
    "variants": [
      "Curl inclinado con mancuernas",
      "Curl en polea baja de frente"
    ],
    "defaultRest": 60
  },
  {
    "id": "curl_polea_baja",
    "name": "Curl en Polea Baja (Barra o Cuerda)",
    "aliases": [
      "cable curl",
      "curl polea",
      "curl cuerda"
    ],
    "group": "biceps",
    "type": "polea",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Polea baja con barra Z, recta o cuerda",
    "primary": [
      "Bíceps braquial"
    ],
    "secondary": [
      "Braquiorradial",
      "Antebrazos"
    ],
    "mp": [
      "biceps"
    ],
    "ms": [
      "forearms"
    ],
    "description": "Ofrece resistencia fluida y constante en todo el recorrido sin puntos muertos.",
    "setup": "De pie frente a la polea baja, da un pequeño paso atrás para tensar el cable y pega codos al cuerpo.",
    "instructions": [
      "Flexiona controladamente hacia los hombros manteniendo el torso inmóvil.",
      "Contrae 1 segundo arriba.",
      "Baja en 2 segundos sin dejar que las placas choquen."
    ],
    "mistakes": [
      "Mover los codos hacia adelante y atrás en cada repetición.",
      "Echarse hacia atrás al fatigarse."
    ],
    "tip": "Con cuerda neutra trabajas espectacularmente el braquial y el antebrazo.",
    "variants": [
      "Curl con barra Z",
      "Curl Bayesiano"
    ],
    "defaultRest": 60
  },
  {
    "id": "curl_concentrado",
    "name": "Curl Concentrado",
    "aliases": [
      "concentration curl",
      "curl concentrado mancuerna"
    ],
    "group": "biceps",
    "type": "mancuerna",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": true,
    "equipment": "Una mancuerna y banco plano",
    "primary": [
      "Bíceps braquial"
    ],
    "secondary": [
      "Braquial"
    ],
    "mp": [
      "biceps"
    ],
    "ms": [
      "forearms"
    ],
    "description": "Aislamiento puro apoyando el codo en el muslo para máxima conexión mente-músculo.",
    "setup": "Siéntate en el borde del banco con piernas abiertas y apoya la parte trasera del brazo contra la cara interna del muslo.",
    "instructions": [
      "Flexiona llevando la mancuerna hacia el hombro con giro supino al final.",
      "Sostén 1 segundo apretando el pico del bíceps.",
      "Baja por completo con control."
    ],
    "mistakes": [
      "Usar el hombro para levantar el peso en vez de solo doblar el codo.",
      "Balancear el torso lateralmente."
    ],
    "tip": "Ideal como remate final de brazo a 12–15 repeticiones controladas.",
    "variants": [
      "Curl predicador unilateral",
      "Curl araña"
    ],
    "defaultRest": 60
  },
  {
    "id": "curl_invertido",
    "name": "Curl Invertido (Agarre Prono)",
    "aliases": [
      "reverse curl",
      "curl prono",
      "antebrazo barra"
    ],
    "group": "biceps",
    "type": "barra",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Barra Z, barra recta o polea baja",
    "primary": [
      "Braquiorradial",
      "Extensores del antebrazo"
    ],
    "secondary": [
      "Braquial",
      "Bíceps"
    ],
    "mp": [
      "forearms"
    ],
    "ms": [
      "biceps"
    ],
    "description": "Fortalece la cara superior del antebrazo y mejora la fuerza de agarre.",
    "setup": "Toma la barra con palmas mirando hacia abajo (agarre prono) al ancho de los hombros.",
    "instructions": [
      "Mantén las muñecas rectas y codos pegados al torso.",
      "Flexiona llevando la barra a la altura del pecho.",
      "Desciende lento en 2–3 segundos."
    ],
    "mistakes": [
      "Doblar las muñecas hacia abajo perdiendo el trabajo del antebrazo.",
      "Cargar demasiado peso balanceando la espalda."
    ],
    "tip": "La barra Z hace que las muñecas trabajen en un ángulo mucho más natural.",
    "variants": [
      "Curl invertido en polea",
      "Curl martillo"
    ],
    "defaultRest": 60
  },
  {
    "id": "curl_muneca_antebrazo",
    "name": "Curl de Muñeca (Antebrazos)",
    "aliases": [
      "wrist curl",
      "antebrazo flexores",
      "curl muñecas"
    ],
    "group": "biceps",
    "type": "mancuerna",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Mancuernas, barra o polea y banco",
    "primary": [
      "Flexores del antebrazo"
    ],
    "secondary": [
      "Fuerza de agarre"
    ],
    "mp": [
      "forearms"
    ],
    "ms": [],
    "description": "Trabajo directo para desarrollar antebrazos y mejorar el agarre en jalones y peso muerto.",
    "setup": "Apoya los antebrazos sobre un banco o tus muslos dejando las muñecas libres más allá del borde, palmas arriba.",
    "instructions": [
      "Deja bajar las manos controladamente (puedes abrir un poco los dedos al final).",
      "Cierra la mano y flexiona las muñecas hacia arriba apretando 1 segundo.",
      "Controla la bajada sin despegar los antebrazos."
    ],
    "mistakes": [
      "Mover los codos o hacer rebotes rápidos.",
      "Usar pesos excesivos que lastimen el tendón de la muñeca."
    ],
    "tip": "Trabaja en rangos de 15–25 repeticiones con recorrido limpio y controlado.",
    "variants": [
      "Farmer's Walk (Paseo del granjero)",
      "Curl invertido"
    ],
    "defaultRest": 45
  },
  {
    "id": "extension_triceps_polea",
    "name": "Extensión de Tríceps en Polea (Pushdown)",
    "aliases": [
      "triceps pushdown",
      "jalon triceps polea",
      "triceps cuerda",
      "triceps barra v"
    ],
    "group": "triceps",
    "type": "polea",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Polea alta con cuerda, barra V o barra recta",
    "primary": [
      "Tríceps (cabeza lateral y medial)"
    ],
    "secondary": [
      "Ancóneo"
    ],
    "mp": [
      "triceps"
    ],
    "ms": [],
    "description": "Aislamiento seguro y de tensión constante para definir y fortalecer el tríceps.",
    "setup": "De pie frente a la polea alta, inclina apenas el torso, pega los codos a los costados y fija hombros abajo.",
    "instructions": [
      "Extiende los brazos hacia abajo hasta bloquear suavemente contrayendo el tríceps (con cuerda, sepárala ligeramente abajo).",
      "Mantén los codos completamente inmóviles como bisagras.",
      "Sube controladamente superando los 90° de flexión."
    ],
    "mistakes": [
      "Echarse encima del peso con el pecho y los hombros.",
      "Mover los codos adelante y atrás."
    ],
    "tip": "Dar un pequeño paso atrás te da mejor ángulo para empujar limpio sin chocar con tus piernas.",
    "variants": [
      "Pushdown con barra V",
      "Extensión unilateral en polea"
    ],
    "defaultRest": 60
  },
  {
    "id": "press_frances",
    "name": "Press Francés (Rompecráneos) con Barra Z",
    "aliases": [
      "skullcrusher",
      "rompecraneos",
      "press frances barra"
    ],
    "group": "triceps",
    "type": "barra",
    "category": "aislamiento",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Barra Z (o mancuernas) y banco plano",
    "primary": [
      "Tríceps (cabeza larga y medial)"
    ],
    "secondary": [
      "Cabeza lateral"
    ],
    "mp": [
      "triceps"
    ],
    "ms": [],
    "description": "Gran constructor de volumen en tríceps gracias al estiramiento pesado de la cabeza larga.",
    "setup": "Acostado en banco plano, eleva la barra sobre los hombros e inclina los brazos unos 15° hacia atrás (hacia tu cabeza).",
    "instructions": [
      "Flexiona los codos bajando la barra detrás de la cabeza (no sobre la frente) con total control.",
      "Extiende los codos manteniendo la leve inclinación atrás para no perder tensión arriba.",
      "Mantén los codos apuntando al techo sin abrirlos demasiado."
    ],
    "mistakes": [
      "Abrir mucho los codos hacia afuera convirtiéndolo en press de pecho.",
      "Bajar rápido rebotando sobre los codos."
    ],
    "tip": "Bajar la barra detrás de la cabeza protege los codos y mantiene el tríceps en tensión todo el tiempo.",
    "variants": [
      "Press francés con mancuernas",
      "Press francés en banco inclinado"
    ],
    "defaultRest": 90
  },
  {
    "id": "extension_trasnuca_polea",
    "name": "Extensión Trasnuca en Polea (Overhead)",
    "aliases": [
      "overhead cable extension",
      "triceps trasnuca",
      "katana triceps"
    ],
    "group": "triceps",
    "type": "polea",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Polea media/baja con cuerda",
    "primary": [
      "Cabeza larga del tríceps"
    ],
    "secondary": [
      "Cabeza lateral y medial"
    ],
    "mp": [
      "triceps"
    ],
    "ms": [],
    "description": "Estudios muestran un altísimo crecimiento de tríceps al entrenarlo estirado sobre la cabeza.",
    "setup": "Coloca la polea a la altura de la cadera/pecho, dale la espalda con un pie adelante y lleva los codos junto a la cabeza.",
    "instructions": [
      "Extiende los brazos hacia adelante y arriba separando suavemente la cuerda al final.",
      "Sostén 1 segundo contrayendo el tríceps.",
      "Flexiona atrás todo lo que te permita la comodidad del codo sintiendo el estiramiento."
    ],
    "mistakes": [
      "Arquear la espalda baja al empujar.",
      "Mover los hombros arriba y abajo."
    ],
    "tip": "Poner la polea a la altura de la cintura hace mucho más fácil colocarte en posición.",
    "variants": [
      "Copa con mancuerna",
      "Extensión trasnuca unilateral en polea"
    ],
    "defaultRest": 75
  },
  {
    "id": "copa_mancuerna_triceps",
    "name": "Copa de Tríceps con Mancuerna",
    "aliases": [
      "overhead dumbbell extension",
      "copa triceps",
      "extension mancuerna cabeza"
    ],
    "group": "triceps",
    "type": "mancuerna",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Una mancuerna y banco (o de pie)",
    "primary": [
      "Cabeza larga del tríceps"
    ],
    "secondary": [
      "Cabeza lateral y medial"
    ],
    "mp": [
      "triceps"
    ],
    "ms": [],
    "description": "Clásico sencillo para trabajar el estiramiento profundo del tríceps con una sola mancuerna.",
    "setup": "Sentado con espalda recta, sujeta el disco superior de una mancuerna con ambas palmas por encima de la cabeza.",
    "instructions": [
      "Manteniendo los codos relativamente cerrados, baja la mancuerna detrás de la nuca.",
      "Extiende hacia el techo con control sin bloquear de golpe.",
      "Mantén el abdomen firme para no arquear la lumbar."
    ],
    "mistakes": [
      "Abrir completamente los codos hacia los lados.",
      "Bajar la cabeza para chocarla con la mancuerna."
    ],
    "tip": "También puedes hacerlo a una mano con una mancuerna más ligera para corregir asimetrías.",
    "variants": [
      "Extensión trasnuca a una mano",
      "Extensión trasnuca en polea"
    ],
    "defaultRest": 75
  },
  {
    "id": "fondos_triceps",
    "name": "Fondos en Paralelas / Máquina (Tríceps)",
    "aliases": [
      "triceps dips",
      "fondos maquina",
      "dips verticales"
    ],
    "group": "triceps",
    "type": "peso_corporal",
    "category": "compuesto",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Paralelas estrechas o máquina de fondos sentado",
    "primary": [
      "Tríceps braquial"
    ],
    "secondary": [
      "Pectoral inferior",
      "Deltoides anterior"
    ],
    "mp": [
      "triceps"
    ],
    "ms": [
      "chest",
      "front_delts"
    ],
    "description": "Compuesto pesado para fuerza general y densidad de tríceps.",
    "setup": "Mantén el torso lo más vertical posible y los codos pegados a los costados.",
    "instructions": [
      "Baja controladamente hasta ~90° de flexión en los codos.",
      "Empuja firme extendiendo los brazos sin encoger los hombros.",
      "Controla cada repetición sin rebotar abajo."
    ],
    "mistakes": [
      "Encoger los hombros hacia las orejas al bajar.",
      "Bajar demasiado forzando la parte delantera del hombro."
    ],
    "tip": "La máquina de fondos sentado es excelente alternativa para cargar pesado sin lastimar hombros.",
    "variants": [
      "Fondos en banco",
      "Press agarre cerrado"
    ],
    "defaultRest": 90
  },
  {
    "id": "press_agarre_cerrado",
    "name": "Press de Banca Agarre Cerrado",
    "aliases": [
      "close grip bench press",
      "press cerrado triceps"
    ],
    "group": "triceps",
    "type": "barra",
    "category": "compuesto",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Barra olímpica o Smith y banco plano",
    "primary": [
      "Tríceps braquial"
    ],
    "secondary": [
      "Pectoral mayor",
      "Deltoides anterior"
    ],
    "mp": [
      "triceps"
    ],
    "ms": [
      "chest",
      "front_delts"
    ],
    "description": "El mejor ejercicio compuesto con barra para construir fuerza bruta en los tríceps.",
    "setup": "Acuéstate igual que en press banca, pero toma la barra exactamente al ancho de tus hombros (no juntes las manos al centro).",
    "instructions": [
      "Baja la barra hacia la parte baja del pecho manteniendo los codos pegados al torso.",
      "Empuja verticalmente enfocándote en extender los codos con fuerza.",
      "Mantén escápulas firmes durante toda la serie."
    ],
    "mistakes": [
      "Juntar demasiado las manos (tuerce y lastima las muñecas).",
      "Abrir los codos hacia afuera."
    ],
    "tip": "Dejar las manos al ancho de los hombros protege tus muñecas y activa igual o más el tríceps.",
    "variants": [
      "Press cerrado en Smith",
      "Flexiones diamante"
    ],
    "defaultRest": 120
  },
  {
    "id": "patada_triceps_polea",
    "name": "Patada de Tríceps en Polea / Mancuerna",
    "aliases": [
      "triceps kickback",
      "patada de burro triceps",
      "patada polea"
    ],
    "group": "triceps",
    "type": "polea",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": true,
    "equipment": "Polea baja sin agarre (sujetando la bola) o mancuerna",
    "primary": [
      "Tríceps (contracción acortada)"
    ],
    "secondary": [
      "Deltoides posterior (estabilizador)"
    ],
    "mp": [
      "triceps"
    ],
    "ms": [
      "rear_delts"
    ],
    "description": "Máxima contracción en el punto de extensión completa, mucho más efectiva en polea.",
    "setup": "Inclina el torso ~45° apoyando la mano libre en el soporte de la polea y fija el codo arriba pegado a tu costilla.",
    "instructions": [
      "Extiende el antebrazo hacia atrás hasta alinear el brazo completo con tu torso.",
      "Aprieta el tríceps 1 segundo atrás.",
      "Flexiona hasta 90° sin dejar caer el codo."
    ],
    "mistakes": [
      "Dejar caer el codo y balancear el brazo como péndulo.",
      "Usar demasiado peso."
    ],
    "tip": "En polea baja la tensión sigue activa en todo el arco, a diferencia de la mancuerna.",
    "variants": [
      "Patada con mancuerna",
      "Extensión unilateral en polea alta"
    ],
    "defaultRest": 60
  },
  {
    "id": "flexiones_diamante",
    "name": "Flexiones Diamante (Tríceps)",
    "aliases": [
      "diamond push ups",
      "lagartijas cerradas",
      "lagartijas diamante"
    ],
    "group": "triceps",
    "type": "peso_corporal",
    "category": "compuesto",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Peso corporal",
    "primary": [
      "Tríceps braquial"
    ],
    "secondary": [
      "Pectoral interno",
      "Deltoides anterior",
      "Core"
    ],
    "mp": [
      "triceps"
    ],
    "ms": [
      "chest",
      "front_delts",
      "abs"
    ],
    "description": "Variante exigente de calistenia enfocada en tríceps y empuje cerrado.",
    "setup": "En posición de plancha, acerca las manos bajo el pecho formando un triángulo entre pulgares e índices (o separadas 10 cm si prefieres más comodidad).",
    "instructions": [
      "Baja el pecho hacia tus manos manteniendo los codos pegados al cuerpo.",
      "Empuja firme hasta extender por completo los brazos.",
      "Conserva abdomen y glúteos apretados."
    ],
    "mistakes": [
      "Abrir los codos en 90° o dejar caer la cadera.",
      "Colocar las manos demasiado arriba hacia la cara."
    ],
    "tip": "Si molesta las muñecas, separa las manos unos 10–15 cm en vez de juntar los dedos.",
    "variants": [
      "Flexiones en banco",
      "Fondos en paralelas"
    ],
    "defaultRest": 75
  },
  {
    "id": "fondos_banco_triceps",
    "name": "Fondos en Banco (Bench Dips)",
    "aliases": [
      "bench dips",
      "fondos en silla",
      "triceps en banco"
    ],
    "group": "triceps",
    "type": "peso_corporal",
    "category": "compuesto",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Un banco plano (opcional disco en muslos)",
    "primary": [
      "Tríceps braquial"
    ],
    "secondary": [
      "Deltoides anterior",
      "Pectoral"
    ],
    "mp": [
      "triceps"
    ],
    "ms": [
      "front_delts"
    ],
    "description": "Opción accesible en casa o gym para principiantes en trabajo de tríceps.",
    "setup": "Apoya las palmas en el borde del banco con dedos hacia adelante y mantén la espalda muy cerca del banco.",
    "instructions": [
      "Baja doblando los codos hacia atrás hasta máximo 90°.",
      "Empuja extendiendo los tríceps sin encoger los hombros.",
      "Dobla rodillas para hacerlo más fácil o estira piernas para subir dificultad."
    ],
    "mistakes": [
      "Alejar demasiado la cadera del banco.",
      "Bajar más allá de 90° (estresa la parte frontal del hombro)."
    ],
    "tip": "Saca el pecho durante todo el movimiento para mantener los hombros en posición segura.",
    "variants": [
      "Fondos en máquina",
      "Extensión en polea"
    ],
    "defaultRest": 60
  },
  {
    "id": "sentadilla_libre",
    "name": "Sentadilla Libre con Barra",
    "aliases": [
      "back squat",
      "squat",
      "sentadilla barra"
    ],
    "group": "piernas",
    "type": "barra",
    "category": "compuesto",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Barra olímpica, discos y rack con barras de seguridad",
    "primary": [
      "Cuádriceps",
      "Glúteo mayor"
    ],
    "secondary": [
      "Aductores",
      "Erectores espinales",
      "Core"
    ],
    "mp": [
      "quads",
      "glutes"
    ],
    "ms": [
      "adductors",
      "lower_back",
      "abs"
    ],
    "description": "Pilar fundamental de fuerza y masa muscular para todo el tren inferior.",
    "setup": "Apoya la barra en la parte carnosa del trapecio (no en las vértebras del cuello), pies al ancho de hombros y puntas ligeramente abiertas (~15–30°).",
    "instructions": [
      "Inhala profundo llenando el abdomen de presión y desciende controladamente.",
      "Permite que las rodillas avancen alineadas hacia las puntas de los pies hasta al menos paralelo.",
      "Empuja con todo el pie (trípode: talón + base del dedo gordo y pequeño) subiendo cadera y pecho al mismo ritmo."
    ],
    "mistakes": [
      "Que las rodillas se colapsen hacia adentro (valgo) al subir.",
      "Levantar los talones del suelo o encorvar la espalda baja."
    ],
    "tip": "Si te falta movilidad de tobillo, eleva ligeramente los talones con discos pequeños o calzado de halterofilia.",
    "variants": [
      "Sentadilla frontal",
      "Sentadilla en Smith",
      "Sentadilla Hack"
    ],
    "defaultRest": 180
  },
  {
    "id": "sentadilla_smith",
    "name": "Sentadilla en Máquina Smith",
    "aliases": [
      "smith squat",
      "sentadilla multipower"
    ],
    "group": "piernas",
    "type": "smith",
    "category": "compuesto",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Máquina Smith (Multipower)",
    "primary": [
      "Cuádriceps",
      "Glúteos"
    ],
    "secondary": [
      "Aductores",
      "Core"
    ],
    "mp": [
      "quads",
      "glutes"
    ],
    "ms": [
      "adductors"
    ],
    "description": "Sentadilla guiada súper estable que permite enfocar muchísimo cuádriceps o glúteo según posición de pies.",
    "setup": "Coloca la barra sobre trapecios, pies ligeramente adelantados (~15 cm delante de la barra) y activa los seguros inferiores.",
    "instructions": [
      "Desciende profundo manteniendo el torso erguido y rodillas siguiendo la punta de los pies.",
      "Haz una micro-pausa abajo sin rebotar.",
      "Empuja con firmeza hacia arriba sin bloquear violentamente rodillas."
    ],
    "mistakes": [
      "Poner los pies demasiado atrás (te empuja la espalda baja).",
      "Recortar la profundidad a medias sentadillas."
    ],
    "tip": "Pies más juntos y menos adelantados → más cuádriceps; pies algo más adelante → más glúteo.",
    "variants": [
      "Sentadilla Hack",
      "Sentadilla libre"
    ],
    "defaultRest": 150
  },
  {
    "id": "sentadilla_hack",
    "name": "Sentadilla Hack en Máquina",
    "aliases": [
      "hack squat",
      "maquina hack",
      "hack pierna"
    ],
    "group": "piernas",
    "type": "maquina",
    "category": "compuesto",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Máquina Hack Squat",
    "primary": [
      "Cuádriceps"
    ],
    "secondary": [
      "Glúteos",
      "Aductores"
    ],
    "mp": [
      "quads"
    ],
    "ms": [
      "glutes",
      "adductors"
    ],
    "description": "Una de las máquinas más efectivas del gym para hipertrofia pura de cuádriceps.",
    "setup": "Pega toda la espalda y cadera al respaldo, hombros firmes bajo las almohadillas y pies en la zona media-baja de la plataforma.",
    "instructions": [
      "Libera los seguros y desciende profundo buscando máxima flexión de rodilla sin despegar talones.",
      "Sube empujando uniforme con toda la planta del pie.",
      "Mantén la zona lumbar pegada al respaldo en todo el recorrido."
    ],
    "mistakes": [
      "Despegar los talones o la cadera del respaldo abajo.",
      "Bloquear agresivamente las rodillas arriba."
    ],
    "tip": "Bajar lento en 3 segundos en la Hack dispara el estímulo con menos peso y cero dolor de rodilla.",
    "variants": [
      "Prensa 45°",
      "Sentadilla en Smith"
    ],
    "defaultRest": 150
  },
  {
    "id": "sentadilla_frontal",
    "name": "Sentadilla Frontal con Barra",
    "aliases": [
      "front squat",
      "sentadilla delante"
    ],
    "group": "piernas",
    "type": "barra",
    "category": "compuesto",
    "difficulty": "avanzado",
    "unilateral": false,
    "equipment": "Barra olímpica y rack",
    "primary": [
      "Cuádriceps",
      "Core"
    ],
    "secondary": [
      "Glúteos",
      "Espalda alta"
    ],
    "mp": [
      "quads"
    ],
    "ms": [
      "glutes",
      "abs",
      "upper_back"
    ],
    "description": "Mantiene el torso muy vertical exigiendo al máximo cuádriceps y abdomen.",
    "setup": "Apoya la barra sobre los deltoides anteriores (agarre olímpico o brazos cruzados) con codos bien altos.",
    "instructions": [
      "Desciende verticalmente manteniendo los codos elevados para que la barra no ruede al frente.",
      "Baja profundo con rodillas alineadas.",
      "Sube manteniendo el pecho orgulloso y codos arriba."
    ],
    "mistakes": [
      "Dejar caer los codos (la barra se resbala hacia adelante).",
      "Sostener el peso con las muñecas en vez de los hombros."
    ],
    "tip": "Si te falta movilidad de muñecas, cruza los brazos sobre la barra o usa correas (straps).",
    "variants": [
      "Sentadilla Goblet",
      "Sentadilla Hack"
    ],
    "defaultRest": 150
  },
  {
    "id": "sentadilla_goblet",
    "name": "Sentadilla Goblet (Copa con Mancuerna)",
    "aliases": [
      "goblet squat",
      "sentadilla copa",
      "sentadilla mancuerna"
    ],
    "group": "piernas",
    "type": "mancuerna",
    "category": "compuesto",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Una mancuerna o pesa rusa (kettlebell)",
    "primary": [
      "Cuádriceps",
      "Glúteos"
    ],
    "secondary": [
      "Core",
      "Espalda alta"
    ],
    "mp": [
      "quads",
      "glutes"
    ],
    "ms": [
      "abs"
    ],
    "description": "La mejor sentadilla para aprender técnica profunda y entrenar en casa o calentamiento.",
    "setup": "Sostén una mancuerna vertical pegada al pecho con ambas palmas y codos apuntando abajo.",
    "instructions": [
      "Baja entre tus rodillas manteniendo el torso erguido y talones pegados al piso.",
      "Llega a buena profundidad sin redondear la lumbar.",
      "Empuja el suelo y sube apretando glúteos arriba."
    ],
    "mistakes": [
      "Alejar la mancuerna del pecho fatigando la espalda baja.",
      "Dejar caer las rodillas hacia adentro."
    ],
    "tip": "Usa los codos suavemente para recordar abrir las rodillas al llegar abajo.",
    "variants": [
      "Sentadilla libre",
      "Sentadilla con mancuernas a los lados"
    ],
    "defaultRest": 90
  },
  {
    "id": "prensa_pierna",
    "name": "Prensa de Pierna 45°",
    "aliases": [
      "leg press",
      "prensa inclinada",
      "prensa cuadriceps"
    ],
    "group": "piernas",
    "type": "maquina",
    "category": "compuesto",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Prensa inclinada 45° y discos",
    "primary": [
      "Cuádriceps",
      "Glúteos"
    ],
    "secondary": [
      "Aductores",
      "Isquiotibiales"
    ],
    "mp": [
      "quads",
      "glutes"
    ],
    "ms": [
      "adductors",
      "hamstrings"
    ],
    "description": "Permite acumular alto volumen pesado de pierna sin sobrecargar la espalda baja.",
    "setup": "Coloca los pies al ancho de hombros en la plataforma, agárrate fuerte de las asas laterales y fija la cadera al asiento.",
    "instructions": [
      "Desciende controlado hasta que los muslos se acerquen al torso SIN que se despegue el glúteo del asiento.",
      "Empuja firme con toda la planta del pie sin bloquear totalmente las rodillas.",
      "Controla cada repetición sin usar las manos sobre las rodillas."
    ],
    "mistakes": [
      "Bajar tanto que la espalda baja se despega y se redondea.",
      "Bloquear las rodillas por completo con peso máximo (peligroso)."
    ],
    "tip": "Pies más abajo en la plataforma → más cuádriceps; pies más arriba → más glúteo e isquiotibiales.",
    "variants": [
      "Prensa unilateral (1 pierna)",
      "Prensa horizontal"
    ],
    "defaultRest": 120
  },
  {
    "id": "sentadilla_bulgara",
    "name": "Sentadilla Búlgara",
    "aliases": [
      "bulgarian split squat",
      "bulgara",
      "zancada bulgara",
      "gluteo bulgara"
    ],
    "group": "piernas",
    "type": "mancuerna",
    "category": "compuesto",
    "difficulty": "intermedio",
    "unilateral": true,
    "equipment": "Mancuernas (o barra/Smith) y banco detrás",
    "primary": [
      "Glúteos",
      "Cuádriceps"
    ],
    "secondary": [
      "Aductores",
      "Core",
      "Isquiotibiales"
    ],
    "mp": [
      "glutes",
      "quads"
    ],
    "ms": [
      "adductors",
      "hamstrings"
    ],
    "description": "Rey unilateral del tren inferior: brutal para glúteos, cuádriceps y estabilidad.",
    "setup": "Siéntate en el banco, estira una pierna al frente para medir la distancia exacta, párate y apoya el empeine trasero en el banco.",
    "instructions": [
      "Desciende llevando la rodilla trasera hacia abajo y atrás, cargando 85% del peso en la pierna delantera.",
      "Mantén la rodilla delantera alineada con el pie.",
      "Empuja fuerte desde el talón y medio pie delantero para subir."
    ],
    "mistakes": [
      "Colocarse demasiado cerca o demasiado lejos del banco perdiendo equilibrio.",
      "Empujar principalmente con la pierna de atrás."
    ],
    "tip": "Torso erguido → más cuádriceps; torso ligeramente inclinado al frente → máxima activación de glúteo.",
    "variants": [
      "Búlgara en Smith",
      "Búlgara con una mancuerna (mano libre apoyada)"
    ],
    "defaultRest": 90
  },
  {
    "id": "zancadas_desplantes",
    "name": "Zancadas / Desplantes",
    "aliases": [
      "lunges",
      "desplantes mancuernas",
      "estocadas",
      "walking lunges"
    ],
    "group": "piernas",
    "type": "mancuerna",
    "category": "compuesto",
    "difficulty": "principiante",
    "unilateral": true,
    "equipment": "Mancuernas, barra o peso corporal",
    "primary": [
      "Cuádriceps",
      "Glúteos"
    ],
    "secondary": [
      "Isquiotibiales",
      "Aductores",
      "Core"
    ],
    "mp": [
      "quads",
      "glutes"
    ],
    "ms": [
      "hamstrings",
      "adductors"
    ],
    "description": "Trabajo dinámico unilateral ideal para fuerza funcional, equilibrio y glúteos.",
    "setup": "De pie con pies al ancho de cadera (nunca en línea recta como cuerda floja) y mancuernas a los costados.",
    "instructions": [
      "Da un paso controlado hacia atrás (desplante inverso, más amable con rodillas) o caminando hacia adelante.",
      "Baja hasta que ambas rodillas formen ~90° rozando suavemente el suelo.",
      "Empuja con la pierna delantera para volver a la posición inicial."
    ],
    "mistakes": [
      "Poner un pie directamente delante del otro (hace tambalear).",
      "Golpear fuerte la rodilla contra el suelo."
    ],
    "tip": "Los desplantes hacia atrás (reversos) son mucho más cómodos para las rodillas y fáciles de controlar.",
    "variants": [
      "Desplantes caminando",
      "Desplantes inversos en Smith"
    ],
    "defaultRest": 90
  },
  {
    "id": "peso_muerto_rumano",
    "name": "Peso Muerto Rumano (RDL)",
    "aliases": [
      "rdl",
      "romanian deadlift",
      "femoral barra",
      "peso muerto piernas rigidas"
    ],
    "group": "piernas",
    "type": "barra",
    "category": "compuesto",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Barra olímpica o mancuernas",
    "primary": [
      "Isquiotibiales (femorales)",
      "Glúteos"
    ],
    "secondary": [
      "Erectores espinales",
      "Antebrazos"
    ],
    "mp": [
      "hamstrings",
      "glutes"
    ],
    "ms": [
      "lower_back",
      "forearms"
    ],
    "description": "Bisagra de cadera estrella para estirar y fortalecer isquiotibiales y glúteos.",
    "setup": "De pie con la barra pegada a los muslos, rodillas ligeramente desbloqueadas (ángulo fijo de ~15°) y espalda recta.",
    "instructions": [
      "Empuja la cadera horizontalmente hacia atrás (como intentando cerrar una puerta con los glúteos).",
      "Desliza la barra rozando tus muslos y espinillas hasta que la cadera ya no pueda retroceder más (suele ser bajo la rodilla).",
      "Empuja la cadera al frente apretando glúteos para volver a quedar erguido."
    ],
    "mistakes": [
      "Bajar hasta tocar el piso redondeando la espalda baja.",
      "Doblar mucho las rodillas convirtiéndolo en sentadilla."
    ],
    "tip": "Deja de bajar en cuanto tu cadera deje de moverse hacia atrás: bajar más solo dobla la lumbar.",
    "variants": [
      "RDL con mancuernas",
      "RDL unilateral (B-Stance)"
    ],
    "defaultRest": 120
  },
  {
    "id": "peso_muerto_sumo",
    "name": "Peso Muerto Sumo",
    "aliases": [
      "sumo deadlift",
      "peso muerto piernas abiertas"
    ],
    "group": "piernas",
    "type": "barra",
    "category": "compuesto",
    "difficulty": "avanzado",
    "unilateral": false,
    "equipment": "Barra olímpica y discos",
    "primary": [
      "Glúteos",
      "Aductores",
      "Cuádriceps"
    ],
    "secondary": [
      "Isquiotibiales",
      "Erectores espinales"
    ],
    "mp": [
      "glutes",
      "adductors",
      "quads"
    ],
    "ms": [
      "hamstrings",
      "lower_back"
    ],
    "description": "Postura amplia con torso más erguido, gran énfasis en glúteos y cara interna del muslo.",
    "setup": "Pies bien abiertos con puntas a ~45°, rodillas empujando hacia afuera y manos tomando la barra por dentro de las piernas.",
    "instructions": [
      "Acerca la cadera hacia la barra manteniendo el pecho alto y espalda neutra.",
      "Separa el suelo con los pies empujando hacia afuera y arriba.",
      "Bloquea firme apretando glúteos sin arquear atrás."
    ],
    "mistakes": [
      "Que las rodillas se metan hacia adentro al despegar.",
      "Subir la cadera antes que la barra."
    ],
    "tip": "Piensa en 'abrir el piso en dos' con los pies antes de despegar la barra.",
    "variants": [
      "Peso muerto convencional",
      "Sentadilla sumo con mancuerna"
    ],
    "defaultRest": 180
  },
  {
    "id": "hip_thrust",
    "name": "Hip Thrust (Empuje de Cadera)",
    "aliases": [
      "empuje de cadera",
      "puente gluteo barra",
      "hip thrust maquina"
    ],
    "group": "piernas",
    "type": "barra",
    "category": "compuesto",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Barra con almohadilla y banco (o máquina Hip Thrust)",
    "primary": [
      "Glúteo mayor"
    ],
    "secondary": [
      "Isquiotibiales",
      "Cuádriceps"
    ],
    "mp": [
      "glutes"
    ],
    "ms": [
      "hamstrings",
      "quads"
    ],
    "description": "Máxima activación y sobrecarga progresiva directa para los glúteos.",
    "setup": "Apoya la parte baja de las escápulas en el banco, barra acolchada sobre el pliegue de la cadera y pies colocados para formar 90° en las rodillas arriba.",
    "instructions": [
      "Recoge el mentón mirando al frente (no al techo) y empuja con los talones elevando la cadera.",
      "Al llegar arriba haz una retroversión pélvica apretando fuerte los glúteos durante 1 segundo.",
      "Baja controlado manteniendo las costillas cerradas."
    ],
    "mistakes": [
      "Arquear la espalda baja en lugar de extender la cadera con los glúteos.",
      "Pies demasiado lejos (trabaja más femoral) o demasiado cerca (trabaja más cuádriceps)."
    ],
    "tip": "Mantener la vista al frente todo el tiempo evita que arquees la zona lumbar.",
    "variants": [
      "Hip Thrust en máquina",
      "Hip Thrust unilateral",
      "Puente de glúteo en suelo"
    ],
    "defaultRest": 120
  },
  {
    "id": "extension_cuadriceps",
    "name": "Extensión de Cuádriceps en Máquina",
    "aliases": [
      "leg extension",
      "cuadriceps maquina",
      "extensiones pierna"
    ],
    "group": "piernas",
    "type": "maquina",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Máquina de extensión de pierna",
    "primary": [
      "Cuádriceps (incluido recto femoral)"
    ],
    "secondary": [],
    "mp": [
      "quads"
    ],
    "ms": [],
    "description": "Aislamiento insustituible para el recto femoral y la definición frontal del muslo.",
    "setup": "Alinea el eje de giro de la máquina exactamente con tu rodilla, rodillo sobre el tobillo y agárrate firme de las asas para pegar la cadera al asiento.",
    "instructions": [
      "Extiende completamente las piernas haciendo una pausa de 1 segundo arriba.",
      "Desciende lento en 2–3 segundos hasta flexionar por completo.",
      "Mantén los glúteos pegados al asiento todo el tiempo."
    ],
    "mistakes": [
      "Patear el rodillo con impulso brusco.",
      "Despegar la cadera del asiento al extender."
    ],
    "tip": "Inclinar ligeramente el respaldo hacia atrás estira más el recto femoral.",
    "variants": [
      "Extensión unilateral",
      "Sissy Squat"
    ],
    "defaultRest": 75
  },
  {
    "id": "curl_femoral",
    "name": "Curl Femoral Sentado",
    "aliases": [
      "seated leg curl",
      "femoral sentado",
      "isquios maquina"
    ],
    "group": "piernas",
    "type": "maquina",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Máquina de curl femoral sentado",
    "primary": [
      "Isquiotibiales (femorales)"
    ],
    "secondary": [
      "Gemelos (gastrocnemio)"
    ],
    "mp": [
      "hamstrings"
    ],
    "ms": [
      "calves"
    ],
    "description": "Entrena los femorales en posición estirada (cadera flexionada), superior para hipertrofia.",
    "setup": "Ajusta el respaldo para alinear tu rodilla con el eje, fija el rodillo superior bien apretado sobre los muslos.",
    "instructions": [
      "Flexiona llevando los talones por debajo del asiento con control.",
      "Sostén 1 segundo atrás apretando los isquiotibiales.",
      "Regresa despacio hasta estirar por completo las piernas."
    ],
    "mistakes": [
      "Dejar el rodillo del muslo flojo (te levantas y pierdes palanca).",
      "Acortar el recorrido al final."
    ],
    "tip": "Inclina ligeramente el torso al frente sujetándote bien para mayor estiramiento femoral.",
    "variants": [
      "Curl femoral acostado",
      "Curl femoral unilateral"
    ],
    "defaultRest": 75
  },
  {
    "id": "curl_femoral_acostado",
    "name": "Curl Femoral Acostado",
    "aliases": [
      "lying leg curl",
      "femoral tumbado",
      "femoral boca abajo"
    ],
    "group": "piernas",
    "type": "maquina",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Máquina de curl femoral tumbado",
    "primary": [
      "Isquiotibiales (femorales)"
    ],
    "secondary": [
      "Gemelos"
    ],
    "mp": [
      "hamstrings"
    ],
    "ms": [
      "calves"
    ],
    "description": "Aislamiento clásico de flexión de rodilla que complementa al peso muerto rumano.",
    "setup": "Acuéstate boca abajo con las rodillas justo al borde del banco y el rodillo sobre los tobillos/tendón de Aquiles.",
    "instructions": [
      "Presiona la cadera firmemente contra el banco durante toda la serie.",
      "Lleva los talones hacia los glúteos sin dar tirones.",
      "Baja en 3 segundos controlados sin soltar la tensión abajo."
    ],
    "mistakes": [
      "Levantar los glúteos y arquear la espalda baja al subir el rodillo.",
      "Usar rebote abajo."
    ],
    "tip": "Mantén la cadera clavada al cojín; si se levanta, baja un poco el peso.",
    "variants": [
      "Curl femoral sentado",
      "Curl femoral de pie"
    ],
    "defaultRest": 75
  },
  {
    "id": "patada_gluteo_polea",
    "name": "Patada de Glúteo en Polea",
    "aliases": [
      "cable glute kickback",
      "patada gluteo",
      "extension cadera polea"
    ],
    "group": "piernas",
    "type": "polea",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": true,
    "equipment": "Polea baja y tobillera",
    "primary": [
      "Glúteo mayor",
      "Glúteo medio"
    ],
    "secondary": [
      "Isquiotibiales",
      "Core"
    ],
    "mp": [
      "glutes"
    ],
    "ms": [
      "hamstrings"
    ],
    "description": "Aislamiento unilateral preciso para moldear y activar el glúteo con tensión constante.",
    "setup": "Coloca la tobillera en polea baja, sujétate de la columna inclinando ligeramente el torso y flexiona un poco la pierna de apoyo.",
    "instructions": [
      "Empuja la pierna hacia atrás (y ligeramente en diagonal 15° afuera) apretando el glúteo.",
      "Detente cuando el muslo se alinee con el torso SIN arquear la espalda baja.",
      "Regresa controlado hasta cruzar suavemente frente al otro tobillo."
    ],
    "mistakes": [
      "Patear altísimo doblando la columna lumbar.",
      "Hacer repeticiones veloces sin pausa en la contracción."
    ],
    "tip": "Un recorrido más corto pero sin mover la lumbar activa el doble el glúteo.",
    "variants": [
      "Abducción de cadera en polea",
      "Máquina de patada de glúteo"
    ],
    "defaultRest": 60
  },
  {
    "id": "abductores_maquina",
    "name": "Abductores en Máquina (Glúteo Medio)",
    "aliases": [
      "hip abduction",
      "abductor maquina",
      "abrir piernas gluteo"
    ],
    "group": "piernas",
    "type": "maquina",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Máquina de abducción de cadera",
    "primary": [
      "Glúteo medio",
      "Glúteo menor"
    ],
    "secondary": [
      "Glúteo mayor (fibras superiores)"
    ],
    "mp": [
      "glutes"
    ],
    "ms": [],
    "description": "Enfoca la parte lateral y superior del glúteo, clave para estabilidad de cadera y rodilla.",
    "setup": "Siéntate firme apoyando la parte externa de las rodillas en las almohadillas.",
    "instructions": [
      "Abre las piernas empujando desde la cadera y las rodillas.",
      "Mantén 1 segundo en máxima apertura.",
      "Cierra lento controlando el retorno sin chocar las placas."
    ],
    "mistakes": [
      "Rebotar rápido usando inercia.",
      "Empujar con los pies en vez de las rodillas."
    ],
    "tip": "Inclinarte ligeramente hacia adelante (sujetándote al frente) aumenta aún más la activación del glúteo.",
    "variants": [
      "Abducción en polea con tobillera",
      "Caminata lateral con banda"
    ],
    "defaultRest": 60
  },
  {
    "id": "aductores_maquina",
    "name": "Aductores en Máquina",
    "aliases": [
      "hip adduction",
      "aductor maquina",
      "entrepierna maquina"
    ],
    "group": "piernas",
    "type": "maquina",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Máquina de aducción de cadera",
    "primary": [
      "Aductores (cara interna del muslo)"
    ],
    "secondary": [],
    "mp": [
      "adductors"
    ],
    "ms": [],
    "description": "Fortalece la cara interna del muslo, aporta volumen real a la pierna y mejora la sentadilla.",
    "setup": "Ajusta la apertura inicial hasta un estiramiento cómodo y apoya la parte interna de las rodillas.",
    "instructions": [
      "Cierra las piernas con control apretando 1 segundo al juntarlas.",
      "Abre despacio en 2–3 segundos resistiendo el peso.",
      "Mantén la espalda fija en el respaldo."
    ],
    "mistakes": [
      "Poner demasiada apertura de golpe sin calentar.",
      "Cerrar con golpe brusco."
    ],
    "tip": "Los aductores son músculos grandes: trabajarlos directo protege contra tirones inguinales.",
    "variants": [
      "Plancha Copenhagen",
      "Sentadilla Sumo"
    ],
    "defaultRest": 60
  },
  {
    "id": "elevacion_talones",
    "name": "Elevación de Talones de Pie (Gemelos)",
    "aliases": [
      "standing calf raise",
      "gemelos de pie",
      "pantorrillas",
      "chamorro"
    ],
    "group": "piernas",
    "type": "maquina",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Máquina de gemelos de pie, prensa o Smith con escalón",
    "primary": [
      "Gastrocnemio (gemelos)"
    ],
    "secondary": [
      "Sóleo"
    ],
    "mp": [
      "calves"
    ],
    "ms": [],
    "description": "Con rodilla extendida se obtiene el máximo estímulo sobre el gastrocnemio.",
    "setup": "Apoya la bola del pie en el escalón con rodillas casi rectas (sin bloquear) y hombros firmes.",
    "instructions": [
      "Desciende los talones al máximo y haz una PAUSA real de 1–2 segundos abajo para anular el rebote del tendón.",
      "Empuja hacia arriba hasta ponerte completamente de puntas y aprieta 1 segundo.",
      "Baja lento en 2–3 segundos."
    ],
    "mistakes": [
      "Rebotar rápido arriba y abajo (el tendón de Aquiles hace el trabajo y el músculo casi no crece).",
      "Recortar el recorrido inferior."
    ],
    "tip": "La pausa de 2 segundos abajo es el secreto #1 para que crezcan las pantorrillas.",
    "variants": [
      "Gemelos en prensa 45°",
      "Gemelos unilateral con mancuerna"
    ],
    "defaultRest": 60
  },
  {
    "id": "gemelos_sentado",
    "name": "Gemelos Sentado en Máquina",
    "aliases": [
      "seated calf raise",
      "soleo",
      "pantorrilla sentado"
    ],
    "group": "piernas",
    "type": "maquina",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Máquina de gemelos sentado",
    "primary": [
      "Sóleo"
    ],
    "secondary": [
      "Gastrocnemio"
    ],
    "mp": [
      "calves"
    ],
    "ms": [],
    "description": "Con la rodilla a 90° enfoca el músculo sóleo, que da anchura a la pantorrilla.",
    "setup": "Coloca los rodillos justo sobre las rodillas y la bola del pie firme en el apoyo.",
    "instructions": [
      "Baja los talones profundamente y haz pausa de 1–2 segundos abajo.",
      "Sube todo lo posible empujando desde el dedo gordo del pie.",
      "Controla la bajada en 2 segundos."
    ],
    "mistakes": [
      "Hacer rebotes cortos y veloces.",
      "Torcer los tobillos hacia afuera al subir."
    ],
    "tip": "Combina gemelos de pie + sentado en tu semana para desarrollar toda la pantorrilla.",
    "variants": [
      "Gemelos de pie",
      "Gemelos en prensa"
    ],
    "defaultRest": 60
  },
  {
    "id": "crunch_polea",
    "name": "Crunch Abdominal en Polea",
    "aliases": [
      "cable crunch",
      "abdomen polea",
      "crunch cuerda"
    ],
    "group": "abdomen",
    "type": "polea",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Polea alta con cuerda",
    "primary": [
      "Recto abdominal"
    ],
    "secondary": [
      "Oblicuos"
    ],
    "mp": [
      "abs"
    ],
    "ms": [
      "obliques"
    ],
    "description": "Permite aplicar sobrecarga progresiva real al abdomen como cualquier otro músculo.",
    "setup": "Arrodíllate frente a la polea alta, fija las manos con la cuerda a los lados de la cabeza/orejas y bloquea la cadera inmóvil.",
    "instructions": [
      "Exhala y enrolla la columna llevando las costillas hacia la pelvis (como haciéndote bolita).",
      "Aprieta fuerte el abdomen 1 segundo abajo.",
      "Extiende controladamente hasta estirar el abdomen sin sentarte en los talones."
    ],
    "mistakes": [
      "Mantener la espalda recta y solo bajar la cadera (eso trabaja flexores de cadera, no abdomen).",
      "Jalar la cuerda con los brazos."
    ],
    "tip": "Piensa en acercar tus costillas al ombligo, no la frente al suelo.",
    "variants": [
      "Crunch en máquina abdominal",
      "Crunch en banco declinado"
    ],
    "defaultRest": 60
  },
  {
    "id": "crunch_maquina",
    "name": "Crunch en Máquina Abdominal",
    "aliases": [
      "ab crunch machine",
      "maquina abdomen"
    ],
    "group": "abdomen",
    "type": "maquina",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Máquina de crunch abdominal",
    "primary": [
      "Recto abdominal"
    ],
    "secondary": [
      "Oblicuos"
    ],
    "mp": [
      "abs"
    ],
    "ms": [
      "obliques"
    ],
    "description": "Sencillo y guiado para cargar el recto abdominal progresivamente.",
    "setup": "Ajusta el asiento para alinear tu abdomen/eje lumbar con la bisagra de la máquina.",
    "instructions": [
      "Exhala al flexionar el tronco contrayendo el abdomen (no jales con los brazos).",
      "Sostén 1 segundo en contracción máxima.",
      "Regresa despacio hasta estirar el torso sin soltar las placas."
    ],
    "mistakes": [
      "Usar fuerza de brazos y cuello para mover demasiado peso.",
      "Hacer repeticiones rápidas con rebote."
    ],
    "tip": "Soltar todo el aire al contraer duplica la activación abdominal.",
    "variants": [
      "Crunch en polea",
      "Elevación de piernas"
    ],
    "defaultRest": 60
  },
  {
    "id": "elevacion_piernas_colgado",
    "name": "Elevación de Piernas Colgado",
    "aliases": [
      "hanging leg raise",
      "elevacion rodillas",
      "abdomen barra"
    ],
    "group": "abdomen",
    "type": "peso_corporal",
    "category": "compuesto",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Barra de dominadas o silla romana (apoyo de antebrazos)",
    "primary": [
      "Recto abdominal (zona inferior)"
    ],
    "secondary": [
      "Oblicuos",
      "Flexores de cadera",
      "Antebrazos"
    ],
    "mp": [
      "abs"
    ],
    "ms": [
      "obliques",
      "forearms"
    ],
    "description": "Uno de los ejercicios más efectivos para el abdomen completo y fuerza de agarre.",
    "setup": "Cuelga estable (o apoya antebrazos en silla romana) evitando balancear el cuerpo.",
    "instructions": [
      "Eleva piernas rectas o rodillas dobladas y ENROLLA la pelvis hacia arriba al final del movimiento.",
      "Sostén 1 segundo arriba.",
      "Desciende lento sin dejar caer el cuerpo ni columpiarte."
    ],
    "mistakes": [
      "Subir solo las piernas hasta 90° sin girar la pelvis (solo trabaja la cadera).",
      "Balancearse adelante y atrás."
    ],
    "tip": "Si no logras enrollar la pelvis con piernas estiradas, hazlo con rodillas dobladas: trabaja mucho mejor el abdomen.",
    "variants": [
      "Elevación de rodillas en silla romana",
      "Toes to Bar"
    ],
    "defaultRest": 60
  },
  {
    "id": "rueda_abdominal",
    "name": "Rueda Abdominal (Ab Wheel)",
    "aliases": [
      "ab wheel",
      "ab roller",
      "rueda abdomen"
    ],
    "group": "abdomen",
    "type": "peso_corporal",
    "category": "compuesto",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Rueda abdominal y colchoneta para rodillas",
    "primary": [
      "Recto abdominal",
      "Core profundo"
    ],
    "secondary": [
      "Dorsal ancho",
      "Hombros"
    ],
    "mp": [
      "abs"
    ],
    "ms": [
      "lats",
      "front_delts"
    ],
    "description": "Ejercicio anti-extensión brutal para construir un core de acero.",
    "setup": "De rodillas, mete la pelvis hacia adentro (espalda ligeramente redondeada, nunca hundida) y sujeta la rueda con brazos estirados.",
    "instructions": [
      "Rueda hacia adelante extendiendo cadera y brazos al mismo tiempo, manteniendo el abdomen durísimo.",
      "Llega solo hasta el punto donde puedas mantener la espalda baja protegida sin arquear.",
      "Regresa jalando desde el abdomen y dorsales."
    ],
    "mistakes": [
      "Dejar caer la cadera arqueando la zona lumbar.",
      "Dejar la cadera atrás y mover solo los brazos."
    ],
    "tip": "Empieza rodando frente a una pared que sirva de tope y ve alejándote conforme ganes fuerza.",
    "variants": [
      "Plancha deslizando",
      "Plancha isométrica"
    ],
    "defaultRest": 75
  },
  {
    "id": "plancha_isometrica",
    "name": "Plancha Abdominal (Plank)",
    "aliases": [
      "plank",
      "plancha abdomen",
      "isometrico core"
    ],
    "group": "abdomen",
    "type": "peso_corporal",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Colchoneta (opcional disco en espalda)",
    "primary": [
      "Transverso abdominal",
      "Recto abdominal"
    ],
    "secondary": [
      "Oblicuos",
      "Glúteos",
      "Hombros"
    ],
    "mp": [
      "abs"
    ],
    "ms": [
      "obliques",
      "glutes"
    ],
    "description": "Estabilidad anti-extensión base para proteger la columna en sentadillas y peso muerto.",
    "setup": "Apoya antebrazos bajo los hombros y puntas de los pies formando una línea recta de cabeza a talones.",
    "instructions": [
      "Aprieta glúteos y abdomen imaginando que acercas los codos hacia las puntas de los pies.",
      "Mantén respiración controlada y mirada al suelo.",
      "Anota los segundos sostenidos en repeticiones (ej. 60)."
    ],
    "mistakes": [
      "Hundir la cadera o subir demasiado los glúteos en pirámide.",
      "Aguantar la respiración."
    ],
    "tip": "Una plancha de 45s apretando todo al máximo vale más que 3 minutos relajado.",
    "variants": [
      "Plancha RKC",
      "Plancha lateral"
    ],
    "defaultRest": 60
  },
  {
    "id": "plancha_lateral",
    "name": "Plancha Lateral (Oblicuos)",
    "aliases": [
      "side plank",
      "plancha oblicuos",
      "core lateral"
    ],
    "group": "abdomen",
    "type": "peso_corporal",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": true,
    "equipment": "Colchoneta",
    "primary": [
      "Oblicuos",
      "Cuadrado lumbar"
    ],
    "secondary": [
      "Glúteo medio",
      "Hombros"
    ],
    "mp": [
      "obliques"
    ],
    "ms": [
      "glutes",
      "abs"
    ],
    "description": "Fortalece la musculatura lateral del tronco y estabiliza la cadera.",
    "setup": "De lado, apoya el codo justo debajo del hombro y alinea cabeza, cadera y tobillos.",
    "instructions": [
      "Eleva la cadera formando una línea recta lateral.",
      "Sostén apretando oblicuos y glúteos sin rotar hacia adelante.",
      "Repite exactamente el mismo tiempo por el otro lado (registra segundos en reps)."
    ],
    "mistakes": [
      "Dejar caer la cadera hacia el suelo.",
      "Adelantar el hombro respecto al codo."
    ],
    "tip": "Si es muy difícil al principio, apoya la rodilla inferior doblada a 90°.",
    "variants": [
      "Plancha Copenhagen",
      "Press Pallof"
    ],
    "defaultRest": 45
  },
  {
    "id": "pallof_press",
    "name": "Press Pallof en Polea",
    "aliases": [
      "pallof",
      "anti rotacion core",
      "oblicuos polea"
    ],
    "group": "abdomen",
    "type": "polea",
    "category": "aislamiento",
    "difficulty": "principiante",
    "unilateral": true,
    "equipment": "Polea a altura del pecho y agarre individual",
    "primary": [
      "Oblicuos",
      "Transverso abdominal"
    ],
    "secondary": [
      "Recto abdominal",
      "Glúteos"
    ],
    "mp": [
      "obliques",
      "abs"
    ],
    "ms": [
      "glutes"
    ],
    "description": "Trabajo anti-rotación de élite que transfiere estabilidad a todos tus levantamientos.",
    "setup": "Colócate de lado a la polea (altura del esternón), da un paso lateral para generar tensión y sujeta el agarre con ambas manos al centro del pecho.",
    "instructions": [
      "Empuja los brazos al frente hasta extenderlos resistiendo que el cable gire tu torso.",
      "Mantén 2 segundos al frente con abdomen y glúteos firmes.",
      "Regresa al pecho y completa las repeticiones de ambos lados."
    ],
    "mistakes": [
      "Permitir que el torso o las manos se desvíen hacia la polea.",
      "Encoger los hombros."
    ],
    "tip": "Separar menos los pies hace el ejercicio mucho más exigente para el core.",
    "variants": [
      "Leñador en polea",
      "Plancha lateral"
    ],
    "defaultRest": 60
  },
  {
    "id": "lenador_polea",
    "name": "Leñador en Polea (Woodchopper)",
    "aliases": [
      "woodchopper",
      "giros polea",
      "oblicuos rotacion",
      "giros rusos"
    ],
    "group": "abdomen",
    "type": "polea",
    "category": "compuesto",
    "difficulty": "intermedio",
    "unilateral": true,
    "equipment": "Polea ajustable con agarre individual o cuerda",
    "primary": [
      "Oblicuos"
    ],
    "secondary": [
      "Recto abdominal",
      "Hombros",
      "Cadera"
    ],
    "mp": [
      "obliques"
    ],
    "ms": [
      "abs"
    ],
    "description": "Entrena la rotación controlada del tronco para fuerza atlética y oblicuos.",
    "setup": "De lado a la polea alta (o baja), pies algo más anchos que hombros y brazos extendidos sujetando el agarre.",
    "instructions": [
      "Gira el torso en diagonal llevando el agarre hacia la cadera opuesta pivotando levemente el pie trasero.",
      "Mantén los brazos largos para que la fuerza salga del abdomen, no de los codos.",
      "Regresa despacio resistiendo el tirón del cable."
    ],
    "mistakes": [
      "Jalar con los brazos doblando codos.",
      "Rotar con tirón brusco la zona lumbar."
    ],
    "tip": "Hazlo lento y controlado; si quieres rotación en suelo, los giros rusos con disco son su equivalente.",
    "variants": [
      "Leñador de abajo hacia arriba",
      "Giros rusos con disco"
    ],
    "defaultRest": 60
  },
  {
    "id": "caminadora_inclinada",
    "name": "Caminata Inclinada en Banda",
    "aliases": [
      "incline walk",
      "treadmill",
      "caminadora",
      "12-3-30"
    ],
    "group": "cardio",
    "type": "cardio",
    "category": "cardio",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Caminadora eléctrica",
    "primary": [
      "Sistema cardiovascular"
    ],
    "secondary": [
      "Glúteos",
      "Gemelos",
      "Isquiotibiales"
    ],
    "mp": [
      "cardio"
    ],
    "ms": [
      "glutes",
      "calves",
      "hamstrings"
    ],
    "description": "Cardio de bajo impacto articular ideal para quema calórica y recuperación activa.",
    "setup": "Configura inclinación entre 8% y 12% a velocidad de paso firme (4–5.5 km/h).",
    "instructions": [
      "Camina erguido SIN sujetarte de las barandas (sujetarte reduce hasta 30% el gasto).",
      "Mantén respiración constante en Zona 2 (puedes hablar frases cortas).",
      "Registra minutos totales y distancia recorrida."
    ],
    "mistakes": [
      "Agarrarse de la consola inclinándose hacia atrás.",
      "Usar zancadas forzadas."
    ],
    "tip": "Ideal después de pesas porque casi no genera fatiga muscular extra en piernas.",
    "variants": [
      "Caminata al aire libre",
      "Escaladora"
    ],
    "defaultRest": 60
  },
  {
    "id": "trote_carrera",
    "name": "Trote / Carrera (Banda o Exterior)",
    "aliases": [
      "running",
      "correr",
      "jogging",
      "hiit banda"
    ],
    "group": "cardio",
    "type": "cardio",
    "category": "cardio",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Caminadora o exterior",
    "primary": [
      "Sistema cardiovascular"
    ],
    "secondary": [
      "Cuádriceps",
      "Isquiotibiales",
      "Gemelos"
    ],
    "mp": [
      "cardio"
    ],
    "ms": [
      "quads",
      "hamstrings",
      "calves"
    ],
    "description": "Mejora VO2 máx., resistencia aeróbica y gasto energético.",
    "setup": "Calienta 3–5 min caminando rápido antes de subir el ritmo.",
    "instructions": [
      "Mantén cadencia fluida aterrizando con el pie debajo de tu cadera.",
      "Hombros relajados y brazada compacta.",
      "Registra tiempo y kilómetros (anota si fue continuo o intervalos HIIT en notas)."
    ],
    "mistakes": [
      "Arrancar demasiado rápido sin calentar.",
      "Dar zancadas demasiado largas golpeando fuerte con el talón."
    ],
    "tip": "En banda, poner 1% de inclinación simula la resistencia del aire en exteriores.",
    "variants": [
      "Intervalos HIIT",
      "Caminata inclinada"
    ],
    "defaultRest": 60
  },
  {
    "id": "bicicleta_estatica",
    "name": "Bicicleta Estática / Spinning",
    "aliases": [
      "bike",
      "spinning",
      "bici",
      "air bike"
    ],
    "group": "cardio",
    "type": "cardio",
    "category": "cardio",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Bicicleta estática, spinning o Air Bike",
    "primary": [
      "Sistema cardiovascular"
    ],
    "secondary": [
      "Cuádriceps",
      "Gemelos"
    ],
    "mp": [
      "cardio"
    ],
    "ms": [
      "quads",
      "calves"
    ],
    "description": "Cardio continuo o intervalos con cero impacto en rodillas y tobillos.",
    "setup": "Ajusta el asiento a la altura de tu cadera para que abajo quede una microflexión de rodilla.",
    "instructions": [
      "Mantén cadencia constante (70–90 RPM) ajustando la resistencia a tu objetivo.",
      "Para intervalos: alterna 30s fuerte / 60s suave.",
      "Registra minutos y distancia."
    ],
    "mistakes": [
      "Asiento demasiado bajo (sobrecarga la rótula).",
      "Balancear la cadera de lado a lado."
    ],
    "tip": "Excelente opción en días de descanso para activar flujo sanguíneo en piernas.",
    "variants": [
      "Air Bike / Assault Bike",
      "Elíptica"
    ],
    "defaultRest": 60
  },
  {
    "id": "escaladora",
    "name": "Escaladora (StairMaster)",
    "aliases": [
      "stairmaster",
      "escaleras",
      "escaladora gym"
    ],
    "group": "cardio",
    "type": "cardio",
    "category": "cardio",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Máquina escaladora",
    "primary": [
      "Sistema cardiovascular"
    ],
    "secondary": [
      "Glúteos",
      "Cuádriceps",
      "Gemelos"
    ],
    "mp": [
      "cardio"
    ],
    "ms": [
      "glutes",
      "quads",
      "calves"
    ],
    "description": "Cardio exigente de alto gasto calórico y fuerte trabajo de glúteos y piernas.",
    "setup": "Elige un nivel que puedas sostener erguido sin recargarte sobre los pasamanos.",
    "instructions": [
      "Apoya toda la planta del pie en cada escalón para involucrar glúteos.",
      "Usa los pasamanos solo con la yema de los dedos para equilibrio.",
      "Registra tiempo total y nivel promedio en notas."
    ],
    "mistakes": [
      "Recargar todo el peso del cuerpo en los brazos.",
      "Subir solo de puntas fatigando demasiado los gemelos."
    ],
    "tip": "Baja 1 o 2 niveles si notas que necesitas sujetarte fuerte; quemarás más erguido.",
    "variants": [
      "Caminata inclinada",
      "Elíptica"
    ],
    "defaultRest": 60
  },
  {
    "id": "eliptica",
    "name": "Elíptica",
    "aliases": [
      "elliptical",
      "caminadora eliptica"
    ],
    "group": "cardio",
    "type": "cardio",
    "category": "cardio",
    "difficulty": "principiante",
    "unilateral": false,
    "equipment": "Máquina elíptica",
    "primary": [
      "Sistema cardiovascular"
    ],
    "secondary": [
      "Piernas",
      "Brazos",
      "Core"
    ],
    "mp": [
      "cardio"
    ],
    "ms": [
      "quads",
      "glutes"
    ],
    "description": "Movimiento fluido de cuerpo completo sin impacto articular.",
    "setup": "Sujeta las barras móviles y mantén toda la planta del pie apoyada en los pedales.",
    "instructions": [
      "Empuja y jala activamente con los brazos al ritmo de las piernas.",
      "Ajusta resistencia suficiente para evitar girar 'en vacío' por inercia.",
      "Registra minutos y distancia."
    ],
    "mistakes": [
      "Poner resistencia cero dejando que la máquina te mueva.",
      "Encorvar la espalda sobre la pantalla."
    ],
    "tip": "Muy buena alternativa para sesiones largas de 30–45 min en Zona 2.",
    "variants": [
      "Bicicleta estática",
      "Remo ergómetro"
    ],
    "defaultRest": 60
  },
  {
    "id": "remo_ergometro",
    "name": "Remo Ergómetro (Concept2)",
    "aliases": [
      "rowing machine",
      "remo cardio",
      "concept2"
    ],
    "group": "cardio",
    "type": "cardio",
    "category": "cardio",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Máquina de remo cardio",
    "primary": [
      "Sistema cardiovascular",
      "Cuerpo completo"
    ],
    "secondary": [
      "Piernas",
      "Espalda",
      "Core",
      "Brazos"
    ],
    "mp": [
      "cardio"
    ],
    "ms": [
      "lats",
      "quads",
      "abs"
    ],
    "description": "Cardio integral de altísima eficiencia que combina empuje de piernas y tracción de espalda.",
    "setup": "Ajusta correas sobre la parte ancha del pie y configura el damper entre 4 y 6 (no en 10).",
    "instructions": [
      "Tracción (1-2-3): empuja fuerte con PIERNAS → inclina levemente CADERA atrás → remata con BRAZOS al pecho.",
      "Regreso (3-2-1): extiende BRAZOS → inclina CADERA adelante → flexiona PIERNAS.",
      "Registra minutos y kilómetros (ej. 2.0 km)."
    ],
    "mistakes": [
      "Jalar primero con los brazos antes de extender las piernas.",
      "Poner la resistencia del ventilador al máximo (10) fatigando la lumbar."
    ],
    "tip": "60% de la potencia viene de las piernas; el regreso debe durar el doble que el tirón.",
    "variants": [
      "Air Bike",
      "Salto de cuerda"
    ],
    "defaultRest": 60
  },
  {
    "id": "salto_cuerda",
    "name": "Salto de Cuerda",
    "aliases": [
      "jump rope",
      "comba",
      "brincar cuerda"
    ],
    "group": "cardio",
    "type": "cardio",
    "category": "cardio",
    "difficulty": "intermedio",
    "unilateral": false,
    "equipment": "Cuerda para saltar",
    "primary": [
      "Sistema cardiovascular",
      "Coordinación"
    ],
    "secondary": [
      "Gemelos",
      "Hombros",
      "Core"
    ],
    "mp": [
      "cardio"
    ],
    "ms": [
      "calves"
    ],
    "description": "Acondicionamiento metabólico compacto, ideal en casa o como remate de sesión.",
    "setup": "Pisa el centro de la cuerda: los mangos deben llegar aproximadamente a tus axilas. Codos pegados a las costillas.",
    "instructions": [
      "Gira la cuerda con las muñecas (no con los hombros) dando saltos bajos de 2–3 cm.",
      "Aterriza suave sobre las puntas de los pies con rodillas ligeramente flexibles.",
      "Trabaja por rondas (ej. 1 min salto / 30s descanso) y registra el total."
    ],
    "mistakes": [
      "Saltar demasiado alto doblando las rodillas hacia atrás.",
      "Abrir mucho los brazos acortando la cuerda."
    ],
    "tip": "Usa superficie ligeramente amortiguada y buen calzado para cuidar tus pantorrillas.",
    "variants": [
      "Jumping Jacks",
      "Trote continuo"
    ],
    "defaultRest": 60
  }
];

export const EXERCISE_MAP = Object.fromEntries(EXERCISE_LIBRARY.map((e) => [e.id, e]));

let customExercises = [];
let customMap = {};

export function setCustomExercises(list) {
  if (!Array.isArray(list)) {
    customExercises = [];
    customMap = {};
    return;
  }
  customExercises = list
    .filter((x) => x && x.id && x.name)
    .map((x) => {
      const grp = MUSCLE_GROUPS.some((g) => g.id === x.group) ? x.group : 'pecho';
      const eq = EQUIPMENT_TYPES.some((t) => t.id === x.type) ? x.type : 'maquina';
      const eqMeta = getEquipmentMeta(eq);
      const grpMeta = getMuscleGroupMeta(grp);
      return {
        id: String(x.id),
        name: String(x.name),
        aliases: [],
        group: grp,
        type: eq,
        category: eq === 'cardio' ? 'cardio' : 'compuesto',
        difficulty: 'intermedio',
        unilateral: false,
        equipment: x.equipment || eqMeta.name,
        primary: [grpMeta.name],
        secondary: [],
        mp: GROUP_DEFAULT_MP[grp] || ['chest'],
        ms: [],
        description: x.notes || 'Ejercicio personalizado agregado a tu biblioteca.',
        setup: 'Ajusta la máquina o postura manteniendo estabilidad y recorrido cómodo.',
        instructions: x.notes ? [x.notes] : ['Ejecuta cada repetición con técnica controlada y rango completo.'],
        mistakes: [],
        tip: 'Puedes registrar series, peso y PRs igual que en cualquier ejercicio oficial.',
        variants: [],
        defaultRest: Number(x.defaultRest) || 90,
        isCustom: true
      };
    });
  customMap = Object.fromEntries(customExercises.map((e) => [e.id, e]));
}

export function getCustomExercises() {
  return customExercises;
}

export function getAllExercises() {
  return [...customExercises, ...EXERCISE_LIBRARY];
}

export function getExerciseById(id) {
  return EXERCISE_MAP[id] || customMap[id] || null;
}

export function getMuscleGroupMeta(groupId) {
  return MUSCLE_GROUPS.find((g) => g.id === groupId) || { id: groupId, name: groupId, icon: '🏋️' };
}

export function getEquipmentMeta(typeId) {
  return EQUIPMENT_TYPES.find((t) => t.id === typeId) || { id: typeId, name: typeId || 'Equipo', icon: '🏋️' };
}

export function normalizeSearchText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function matchesExerciseQuery(ex, rawQuery) {
  const q = normalizeSearchText(rawQuery);
  if (!q) return true;
  const hay = [
    ex.name,
    ex.description,
    ex.equipment,
    ex.group,
    ex.type,
    ...(ex.aliases || []),
    ...(ex.primary || []),
    ...(ex.secondary || [])
  ].map(normalizeSearchText).join(' ');
  return q.split(/\s+/).every((tok) => hay.includes(tok));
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
      { exercise_id: 'cruce_poleas_pecho', target_sets: 3, target_reps: '12-15', rest_sec: 75 },
      { exercise_id: 'press_hombro_mancuernas', target_sets: 3, target_reps: '8-10', rest_sec: 90 },
      { exercise_id: 'elevaciones_laterales_polea', target_sets: 4, target_reps: '12-15', rest_sec: 60 },
      { exercise_id: 'extension_trasnuca_polea', target_sets: 3, target_reps: '10-12', rest_sec: 75 }
    ]
  },
  {
    id: 'tpl_pull',
    name: 'Jalón (Espalda · Bíceps · Posterior)',
    description: 'Tracción vertical y horizontal con trabajo directo de bíceps.',
    scheduled_days: [2, 5],
    exercises: [
      { exercise_id: 'jalon_pecho', target_sets: 4, target_reps: '8-10', rest_sec: 90 },
      { exercise_id: 'remo_maquina_hammer', target_sets: 4, target_reps: '8-10', rest_sec: 90 },
      { exercise_id: 'pullover_polea_alta', target_sets: 3, target_reps: '12-15', rest_sec: 75 },
      { exercise_id: 'face_pull', target_sets: 3, target_reps: '15', rest_sec: 60 },
      { exercise_id: 'curl_bayesiano_polea', target_sets: 3, target_reps: '10-12', rest_sec: 60 },
      { exercise_id: 'curl_martillo', target_sets: 3, target_reps: '10-12', rest_sec: 60 }
    ]
  },
  {
    id: 'tpl_legs',
    name: 'Pierna Completa + Abdomen',
    description: 'Equilibrio entre cuádriceps, cadena posterior, glúteos, gemelos y core.',
    scheduled_days: [3, 6],
    exercises: [
      { exercise_id: 'sentadilla_libre', target_sets: 4, target_reps: '6-8', rest_sec: 180 },
      { exercise_id: 'peso_muerto_rumano', target_sets: 3, target_reps: '8-10', rest_sec: 120 },
      { exercise_id: 'sentadilla_bulgara', target_sets: 3, target_reps: '8-10', rest_sec: 90 },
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
      { exercise_id: 'sentadilla_hack', target_sets: 3, target_reps: '8-10', rest_sec: 120 },
      { exercise_id: 'press_plano_mancuernas', target_sets: 3, target_reps: '8-10', rest_sec: 120 },
      { exercise_id: 'remo_polea_sentado', target_sets: 3, target_reps: '8-12', rest_sec: 90 },
      { exercise_id: 'press_hombro_mancuernas', target_sets: 3, target_reps: '8-12', rest_sec: 90 },
      { exercise_id: 'caminadora_inclinada', target_sets: 1, target_reps: '20 min', rest_sec: 60 }
    ]
  },
  {
    id: 'tpl_home_calisthenics',
    name: 'Casa / Calistenia Completa',
    description: 'Entrenamiento completo con peso corporal sin necesidad de máquinas.',
    scheduled_days: [1, 3, 5],
    exercises: [
      { exercise_id: 'flexiones_pecho', target_sets: 4, target_reps: '10-15', rest_sec: 75 },
      { exercise_id: 'dominadas', target_sets: 4, target_reps: '6-10', rest_sec: 120 },
      { exercise_id: 'sentadilla_bulgara', target_sets: 3, target_reps: '10-12', rest_sec: 90 },
      { exercise_id: 'flexiones_diamante', target_sets: 3, target_reps: '8-12', rest_sec: 75 },
      { exercise_id: 'plancha_isometrica', target_sets: 3, target_reps: '45', rest_sec: 60 },
      { exercise_id: 'salto_cuerda', target_sets: 1, target_reps: '10 min', rest_sec: 60 }
    ]
  }
];
