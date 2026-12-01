// Reglas de cada juego para la pantalla "¿Cómo jugar?" (texto del diseño).
// Los números de jugadores son los que permite la app (Lobby + Game Engine).

/**
 * Cada juego:
 *  hero: { objective, facts: [{ value, label }] }
 *  left / right: secciones { type: 'text' | 'steps' | 'cards', title, body | steps | cards, highlight? }
 *  cartas especiales: { icon, color, title, text }
 */
export const RULES = {
  SOLO: {
    objective: 'ser el primero en quedarte sin cartas en la mano.',
    facts: [
      { value: '3', label: 'jugadores' },
      { value: '7', label: 'cartas por jugador' },
      { value: '108', label: 'cartas en el mazo' },
    ],
    left: [
      {
        type: 'text',
        title: 'La baraja',
        body: (
          <>
            4 colores: rojo, azul, verde y amarillo. Cada color tiene un 0, dos copias de cada número del 1 al 9, dos{' '}
            <em>Cambio de sentido</em>, dos <em>Salto de turno</em> y dos <em>+2</em>. Además hay 4 comodines{' '}
            <em>Cambio de color</em> y 4 comodines <em>+4</em>.
          </>
        ),
      },
      {
        type: 'steps',
        title: 'Preparación',
        steps: [
          'Se baraja el mazo y se reparten 7 cartas a cada jugador.',
          'Se pone una carta boca arriba en la pila de descarte. Si es un comodín, se elige un color al azar.',
          'El resto queda boca abajo como mazo de robo.',
        ],
      },
      {
        type: 'steps',
        title: 'Tu turno',
        steps: [
          <>
            Juega una carta que coincida en <strong>color, número o símbolo</strong> con la carta de arriba del
            descarte. Los comodines se pueden jugar siempre.
          </>,
          <>
            Si no puedes o no quieres jugar, <strong>roba una carta</strong>. Si te sirve, puedes jugarla de una vez;
            si no, te la quedas y pasa el turno.
          </>,
          'Se aplica el efecto de la carta que jugaste.',
        ],
      },
    ],
    right: [
      {
        type: 'cards',
        title: 'Cartas especiales',
        cards: [
          { icon: 'reverse', color: 'blue', title: 'Cambio de sentido', text: 'Invierte el orden de los turnos.' },
          { icon: 'skip', color: 'green', title: 'Salto de turno', text: 'El siguiente jugador pierde su turno.' },
          { icon: '+2', color: 'red', title: '+2', text: 'El siguiente roba 2 cartas y pierde su turno.' },
          { icon: 'wheel', color: 'black', title: 'Cambio de color', text: 'Eliges el nuevo color del descarte. Nadie roba.' },
          { icon: '+4', color: 'black', title: '+4', text: 'Eliges el color, y el siguiente roba 4 cartas y pierde su turno.' },
        ],
      },
      {
        type: 'text',
        title: '¡SOLO!',
        highlight: true,
        body: (
          <>
            Cuando te quede <strong>una sola carta</strong>, pulsa el botón <strong>«¡SOLO!»</strong> antes de terminar
            tu turno. Si se te olvida, el servidor te hace robar 2 cartas como castigo.
          </>
        ),
      },
      { type: 'text', title: 'Cómo se gana', body: 'El primero que juega su última carta gana la partida de inmediato.' },
    ],
  },

  SIXSEVEN: {
    objective: 'ser el primero en llegar a la meta de puntos (por ejemplo, 2000). La partida se juega por rondas.',
    facts: [
      { value: '2 a 4', label: 'jugadores' },
      { value: '0', label: 'cartas al empezar' },
      { value: 'Máx. 7', label: 'cartas por turno' },
    ],
    left: [
      {
        type: 'text',
        title: 'La baraja',
        body:
          'Números del 0 al 12, y de cada número hay tantas cartas como su valor: un 0, un 1, dos 2… hasta doce 12. Por cada 20 cartas numéricas hay una de cada especial.',
      },
      {
        type: 'steps',
        title: 'Tu turno',
        steps: [
          <>
            <strong>Roba cartas</strong> del mazo, una por una, hasta un máximo de 7.
          </>,
          <>
            Después de cada robo puedes <strong>plantarte</strong>: terminas el turno y sumas tus puntos al marcador.
          </>,
          <>
            Si robas un número que <strong>ya tienes</strong>, pierdes los puntos de la ronda y tu turno termina (salvo
            que tengas Second Chance).
          </>,
          <>
            Si reúnes <strong>7 números distintos</strong>, la ronda termina y ganas un bono.
          </>,
        ],
      },
      {
        type: 'steps',
        title: 'Cómo se calculan los puntos',
        steps: [
          'Suma los números de tus cartas (sin repetidos).',
          <>
            Suma las cartas <strong>+n</strong>.
          </>,
          <>
            Multiplica por cada carta <strong>×n</strong>, en el orden en que las robaste.
          </>,
          <>
            Si tienes una <strong>Resta</strong>, no recibes los puntos: se los restas al jugador que elijas.
          </>,
        ],
      },
    ],
    right: [
      {
        type: 'cards',
        title: 'Cartas especiales',
        cards: [
          {
            icon: '2ª',
            color: 'green',
            title: 'Second Chance',
            text: 'Úsala justo después de robar un repetido: lo descartas y sigues robando. Una vez por turno.',
          },
          {
            icon: '✱',
            color: 'ice',
            title: 'Freeze',
            text: 'Al final de tu turno eliges a otro jugador, que no podrá jugar en esta ronda.',
          },
          { icon: '+n', color: 'yellow', title: '+n (1 a 5)', text: 'Se suma al puntaje de tu turno.' },
          { icon: '×n', color: 'purple', title: '×n (2 a 5)', text: 'Multiplica el puntaje de tu turno.' },
          { icon: '−', color: 'red', title: 'Resta', text: 'En vez de sumar tus puntos, se los quitas a otro jugador.' },
        ],
      },
      {
        type: 'text',
        title: 'Fin de la ronda',
        body:
          'La ronda termina cuando alguien reúne 7 números distintos, o cuando todos ya jugaron su turno (plantados, con repetido o congelados). En ese caso, quien más sumó en la ronda gana un bono extra (por ejemplo, 20 puntos). Luego se barajan todas las cartas otra vez.',
      },
      {
        type: 'text',
        title: 'Cómo se gana',
        highlight: true,
        body: 'Gana el primero que alcance o supere la meta de puntos.',
      },
    ],
  },

  STOP99: {
    objective: 'ser el último jugador en pie. Quien haga que la pila pase de 99 queda eliminado.',
    facts: [
      { value: '2 a 4', label: 'jugadores' },
      { value: '4', label: 'cartas por jugador' },
      { value: '~60', label: 'cartas en el mazo' },
    ],
    left: [
      {
        type: 'text',
        title: 'La baraja',
        body:
          'Números del 0 al 10, con al menos 4 copias de cada uno, y una o dos copias de cada comodín: Reversa, −n, Bota 2 y Stop99.',
      },
      {
        type: 'steps',
        title: 'Preparación',
        steps: [
          'Se baraja el mazo y se reparten 4 cartas a cada jugador.',
          <>
            La pila central empieza en <strong>0</strong>, sin ninguna carta.
          </>,
          'El resto queda boca abajo como mazo de robo.',
        ],
      },
      {
        type: 'steps',
        title: 'Tu turno',
        steps: [
          <>
            Si al empezar tienes <strong>4 cartas Stop99</strong>, se descartan solas y robas 4 nuevas. Esto no gasta tu
            turno.
          </>,
          <>
            Juega una carta. Los números <strong>se suman</strong> al total de la pila; los comodines aplican su efecto.
          </>,
          <>
            Si el total <strong>pasa de 99</strong>, quedas eliminado. Si queda en 99 o menos, sigue el siguiente
            jugador.
          </>,
        ],
      },
    ],
    right: [
      {
        type: 'cards',
        title: 'Cartas especiales',
        cards: [
          { icon: 'reverse', color: 'blue', title: 'Reversa', text: 'Cambia el sentido de los turnos: de 1→2→3 pasa a 1→3→2.' },
          { icon: '−n', color: 'green', title: '−n (1 a 9)', text: 'Resta n al total. El total nunca baja de 0.' },
          {
            icon: 'B2',
            color: 'orange',
            title: 'Bota 2',
            text: 'El siguiente jugador debe jugar 2 cartas seguidas. Si pasa de 99 con la primera, queda eliminado y no juega la segunda. Si no puede jugar 2, también queda eliminado.',
          },
          {
            icon: 'stop',
            color: 'black',
            title: 'Stop99',
            text: 'No se puede jugar. Solo sirve para el descarte automático cuando tienes 4.',
          },
        ],
      },
      {
        type: 'text',
        title: 'Cómo se gana',
        highlight: true,
        body: 'La partida termina cuando solo queda un jugador sin eliminar. Ese jugador gana.',
      },
    ],
  },
};
