// Preguntas del quiz. Cada opción explica por qué está bien o mal;
// AUPER las lee en voz alta (audio/auper/quiz-*.mp3) si la voz está activada.
window.QUIZ = [
  {
    id: "q1",
    p: "¿Qué pieza convierte la corriente de la pared en la energía que usa cada componente?",
    ok: "Fuente de alimentación",
    bien: "La fuente transforma la corriente de la pared en voltajes seguros y los reparte por sus cables. Sin ella, nada enciende.",
    mal: {
      "Placa madre": "La placa madre reparte las señales y la energía, pero no la produce: la recibe de la fuente.",
      "Tarjeta de video": "La tarjeta de video procesa imágenes; ella misma necesita energía de la fuente.",
      "Memoria RAM": "La RAM guarda datos temporales; no tiene nada que ver con la corriente de la pared.",
    },
  },
  {
    id: "q2",
    p: "¿Cuál es el «cerebro» de la computadora?",
    ok: "Procesador (CPU)",
    bien: "El procesador ejecuta las instrucciones de todos los programas y hace los cálculos. Por eso se le llama el cerebro.",
    mal: {
      "Memoria RAM": "La RAM es como una mesa de trabajo: guarda lo que el cerebro está usando, pero no piensa.",
      "Unidad SSD": "El SSD es como un armario: guarda archivos para siempre, pero no hace cálculos.",
      "Placa madre": "La placa madre es como el sistema nervioso: conecta todo, pero no toma decisiones.",
    },
  },
  {
    id: "q3",
    p: "¿Qué pasa con los datos de la memoria RAM cuando apagas el equipo?",
    ok: "Se borran",
    bien: "La RAM necesita electricidad para recordar. Al apagar, se vacía; por eso los archivos se guardan en el SSD.",
    mal: {
      "Se guardan para siempre": "Eso hace el SSD. La RAM es temporal y pierde todo sin corriente.",
      "Pasan a la tarjeta de video": "La tarjeta de video no guarda los datos de la RAM al apagar.",
      "Se copian a la fuente de alimentación": "La fuente solo da energía; no guarda ningún dato.",
    },
  },
  {
    id: "q4",
    p: "¿Qué pieza guarda para siempre el sistema operativo y tus archivos?",
    ok: "Unidad SSD",
    bien: "El SSD guarda los datos aunque apagues el equipo, y los entrega muy rápido porque no tiene partes que se muevan.",
    mal: {
      "Memoria RAM": "La RAM es rápida pero temporal: se borra al apagar.",
      Procesador: "El procesador hace cálculos; no guarda tus archivos.",
      "Disipador": "El disipador solo enfría el procesador.",
    },
  },
  {
    id: "q5",
    p: "¿Para qué sirve el disipador o la refrigeración líquida?",
    ok: "Para sacar el calor del procesador",
    bien: "El procesador se calienta mucho al trabajar. El disipador absorbe ese calor y el ventilador lo saca del equipo para que no se dañe ni se ponga lento.",
    mal: {
      "Para guardar archivos": "Guardar archivos es trabajo del SSD.",
      "Para dar energía a la placa madre": "La energía viene de la fuente de alimentación.",
      "Para mejorar la imagen del monitor": "La imagen depende de los gráficos, no del disipador.",
    },
  },
  {
    id: "q6",
    p: "Antes de poner la memoria RAM, ¿qué debes hacer?",
    ok: "Abrir los seguros de la ranura",
    bien: "Las ranuras tienen seguros a los lados. Se abren, se alinea la muesca y se empuja hasta oír el clic, y los seguros se cierran solos.",
    mal: {
      "Ponerle pasta térmica": "La pasta térmica va entre el procesador y el disipador, no en la RAM.",
      "Atornillarla a la placa": "La RAM no lleva tornillos: la sujetan los seguros.",
      "Conectarle un cable de energía": "La RAM recibe energía por la misma ranura; no lleva cables.",
    },
  },
  {
    id: "q7",
    p: "En las computadoras de gama media y baja de este simulador, ¿por qué no hay tarjeta de video?",
    ok: "Porque el procesador ya trae gráficos integrados",
    bien: "Estos procesadores tienen gráficos dentro del mismo chip. Para estudiar, programar y jugar títulos populares bastan, y ahorras dinero y energía.",
    mal: {
      "Porque no se puede conectar un monitor": "Sí se puede: el monitor se conecta a la salida HDMI de la placa madre.",
      "Porque la fuente no lo permite": "La fuente no es el motivo: simplemente no hace falta una tarjeta.",
      "Porque esas computadoras no muestran imagen": "Sí muestran imagen: la generan los gráficos integrados del procesador.",
    },
  },
  {
    id: "q8",
    p: "¿Por qué conviene poner la RAM en dos módulos y no en uno solo?",
    ok: "Porque trabajan en doble canal y son más rápidos",
    bien: "Con dos módulos, el procesador lee y escribe por dos caminos a la vez. Eso acelera todo, y sobre todo los gráficos integrados.",
    mal: {
      "Porque así gasta menos energía": "El consumo es casi el mismo; la ventaja es la velocidad.",
      "Porque un solo módulo no entra": "Un módulo sí entra, pero trabajaría en un solo canal, más lento.",
      "Porque así se ve más bonito": "Puede verse bien, pero la razón real es el doble canal.",
    },
  },
  {
    id: "q9",
    p: "¿Dónde va el cable más ancho de la fuente, el de 24 pines?",
    ok: "En el conector largo del borde derecho de la placa madre",
    bien: "El cable de 24 pines da la energía principal a la placa. Su conector está en el borde derecho y se empuja hasta oír el clic.",
    mal: {
      "En la tarjeta de video": "La tarjeta de video usa su propio cable de 8 o 16 pines.",
      "En el procesador": "El procesador usa el cable de 8 pines, arriba a la izquierda.",
      "En el monitor": "El monitor tiene su propio cable de corriente; no usa cables de la fuente.",
    },
  },
  {
    id: "q10",
    p: "Si la computadora tiene tarjeta de video, ¿dónde se conecta el cable del monitor?",
    ok: "En la tarjeta de video",
    bien: "La tarjeta de video genera la imagen. Si conectas el monitor a la placa madre, no usarías su potencia.",
    mal: {
      "En la placa madre": "Eso solo se hace cuando no hay tarjeta de video, como en la gama media y baja.",
      "En la fuente de alimentación": "La fuente da energía; no tiene salidas de imagen.",
      "En el teclado": "El teclado solo envía lo que escribes; no muestra imagen.",
    },
  },
];
