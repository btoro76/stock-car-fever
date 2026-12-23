// Annual AI pace multipliers, indexed by roster car number and career year minus one.
// Career performance is separate from race-day form and permanent driving traits.
// Each year's 39 AI multipliers total 39.00 (mean 1.00). Human car #41 is neutral.
// Later-career extremes are calibrated to keep the shorter races competitive.
export const careerPerformance=Object.freeze({
  // Wade Callahan: defending champion, then a long elite decline.
  1:Object.freeze([
    1.08, 1.08, 1.08, 1.07, 1.07, 1.07, 1.07, 1.07, 1.07, 1.05,
    1.04, 1.04, 1.04, 1.04, 1.03, 1.03, 1.03, 1.05, 1.04, 1.04
  ]),
  // Billy Ray Tanner: veteran draft specialist, late-career recovery.
  2:Object.freeze([
    1.00, 0.99, 0.99, 0.99, 0.98, 0.99, 0.98, 0.96, 0.96, 0.96,
    0.95, 0.95, 0.95, 0.94, 0.95, 0.95, 0.95, 0.96, 0.96, 0.97
  ]),
  // Dale Kincaid: accomplished short-track veteran who gradually fades.
  3:Object.freeze([
    1.05, 1.04, 1.04, 1.04, 1.03, 1.03, 1.02, 1.01, 1.01, 1.01,
    1.00, 1.00, 0.98, 0.98, 0.98, 0.99, 0.99, 0.98, 0.99, 0.99
  ]),
  // Tommy Vance: develops from a young sprinter into a mid-career contender.
  4:Object.freeze([
    0.98, 0.98, 0.97, 0.98, 1.00, 1.00, 1.02, 1.03, 1.03, 1.03,
    1.03, 1.02, 1.01, 1.01, 1.02, 1.01, 1.01, 1.01, 1.02, 1.01
  ]),
  // Scott Whitaker: tire management keeps an elite driver competitive.
  5:Object.freeze([
    1.04, 1.04, 1.05, 1.04, 1.04, 1.04, 1.03, 1.03, 1.03, 1.03,
    1.02, 1.01, 1.01, 1.02, 1.01, 1.01, 1.01, 1.02, 1.01, 1.02
  ]),
  // Eddie Pruitt: early prime, gradual decline, final-year resurgence.
  6:Object.freeze([
    1.02, 1.02, 1.02, 1.02, 1.01, 1.01, 1.00, 1.00, 1.00, 0.99,
    0.99, 0.97, 0.97, 0.98, 0.98, 0.98, 0.98, 0.99, 0.98, 1.00
  ]),
  // Jack Hollis: engineering experience sustains a long competitive career.
  7:Object.freeze([
    1.03, 1.03, 1.04, 1.03, 1.03, 1.03, 1.02, 1.02, 1.02, 1.02,
    1.01, 1.01, 1.01, 1.01, 1.01, 1.02, 1.01, 1.01, 1.01, 1.01
  ]),
  // Bobby Joe Maddox: pack racer who grows into a late-career contender.
  8:Object.freeze([
    0.98, 0.98, 0.98, 0.99, 1.00, 1.00, 1.00, 1.01, 1.02, 1.02,
    1.04, 1.04, 1.04, 1.05, 1.05, 1.05, 1.05, 1.05, 1.06, 1.05
  ]),
  // Rusty Tillman: early salvage-yard success followed by fading speed.
  9:Object.freeze([
    0.99, 0.98, 0.98, 0.98, 0.97, 0.97, 0.96, 0.95, 0.95, 0.95,
    0.94, 0.94, 0.94, 0.94, 0.94, 0.94, 0.94, 0.94, 0.94, 0.95
  ]),
  // Vince Romano: strong early qualifying pace, then a modest decline.
  11:Object.freeze([
    1.02, 1.02, 1.02, 1.02, 1.01, 1.01, 1.01, 1.01, 1.01, 1.00,
    1.00, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99
  ]),
  // Travis McCoy: steady improvement and a sustained mid-career prime.
  12:Object.freeze([
    1.00, 1.00, 1.00, 1.00, 1.01, 1.01, 1.01, 1.02, 1.02, 1.02,
    1.03, 1.03, 1.03, 1.03, 1.02, 1.02, 1.02, 1.02, 1.03, 1.02
  ]),
  // Donnie Wilkes: experienced endurance racer who loses absolute pace.
  15:Object.freeze([
    1.00, 0.99, 0.98, 0.98, 0.97, 0.97, 0.96, 0.95, 0.95, 0.94,
    0.94, 0.94, 0.94, 0.94, 0.94, 0.94, 0.94, 0.94, 0.94, 0.94
  ]),
  // Ricky Vaughn: one breakout season before declining.
  16:Object.freeze([
    0.97, 0.97, 0.98, 0.98, 0.98, 0.99, 1.02, 0.99, 0.99, 0.98,
    0.98, 0.97, 0.97, 0.97, 0.96, 0.96, 0.96, 0.96, 0.95, 0.95
  ]),
  // Shelby Quinn: rookie steadily matures into a dominant contender.
  17:Object.freeze([
    0.94, 0.94, 0.95, 0.95, 0.97, 0.97, 0.99, 1.00, 1.01, 1.02,
    1.04, 1.05, 1.06, 1.06, 1.06, 1.06, 1.06, 1.06, 1.06, 1.06
  ]),
  // Kevin Chandler: adaptable traffic racer with a long, stable prime.
  19:Object.freeze([
    1.01, 1.02, 1.01, 1.02, 1.02, 1.02, 1.02, 1.02, 1.02, 1.02,
    1.02, 1.02, 1.02, 1.01, 1.02, 1.01, 1.01, 1.01, 1.01, 1.01
  ]),
  // Jimmy Dale Benton: dependable fuel specialist with a modest decline.
  21:Object.freeze([
    0.98, 0.98, 0.98, 0.98, 0.98, 0.97, 0.96, 0.96, 0.96, 0.97,
    0.96, 0.96, 0.96, 0.96, 0.96, 0.96, 0.96, 0.96, 0.96, 0.96
  ]),
  // Duke Pritchard: fast through traffic, gradually settles toward average.
  23:Object.freeze([
    1.01, 1.02, 1.01, 1.02, 1.02, 1.02, 1.02, 1.02, 1.02, 1.02,
    1.01, 1.01, 1.01, 1.00, 1.01, 1.00, 1.00, 1.00, 1.00, 1.00
  ]),
  // Hank Gentry: veteran defender with a gradual decline.
  24:Object.freeze([
    1.01, 1.00, 0.99, 0.99, 0.98, 0.97, 0.97, 0.96, 0.95, 0.95,
    0.94, 0.94, 0.94, 0.95, 0.94, 0.95, 0.95, 0.95, 0.95, 0.95
  ]),
  // Frank DeLuca: established high-bank specialist loses speed with age.
  26:Object.freeze([
    1.02, 1.01, 1.01, 1.01, 1.00, 1.00, 0.99, 0.99, 0.98, 0.97,
    0.97, 0.96, 0.96, 0.96, 0.96, 0.96, 0.96, 0.95, 0.96, 0.95
  ]),
  // Chris Nordstrom: develops slowly into a late-career contender.
  28:Object.freeze([
    0.97, 0.97, 0.97, 0.97, 0.98, 0.97, 0.98, 0.98, 0.99, 1.00,
    1.01, 1.02, 1.02, 1.03, 1.03, 1.03, 1.03, 1.04, 1.04, 1.04
  ]),
  // Earl Lawson: experienced endurance racer in a sustained decline.
  30:Object.freeze([
    0.99, 0.99, 0.98, 0.98, 0.98, 0.97, 0.97, 0.96, 0.94, 0.93,
    0.94, 0.94, 0.94, 0.94, 0.94, 0.94, 0.94, 0.94, 0.94, 0.94
  ]),
  // Danny Rios: develops into a durable mid-to-late-career threat.
  32:Object.freeze([
    0.99, 1.00, 1.00, 1.00, 1.01, 1.01, 1.01, 1.02, 1.02, 1.03,
    1.04, 1.04, 1.04, 1.04, 1.04, 1.04, 1.04, 1.04, 1.04, 1.04
  ]),
  // Cole Ramsey: young sprinter becomes a consistent contender.
  37:Object.freeze([
    0.98, 0.98, 0.99, 0.98, 0.99, 0.99, 1.00, 1.01, 1.02, 1.02,
    1.04, 1.04, 1.04, 1.04, 1.04, 1.04, 1.04, 1.04, 1.04, 1.04
  ]),
  // Ray Dixon: runner-up to Wade, remains elite after his best years.
  44:Object.freeze([
    1.07, 1.07, 1.07, 1.06, 1.06, 1.06, 1.05, 1.05, 1.05, 1.05,
    1.04, 1.04, 1.04, 1.03, 1.03, 1.03, 1.03, 1.03, 1.02, 1.03
  ]),
  // Jesse Cole: patient, gradual development into a late career peak.
  49:Object.freeze([
    0.96, 0.96, 0.97, 0.96, 0.97, 0.97, 0.97, 0.98, 0.99, 1.00,
    1.01, 1.02, 1.03, 1.03, 1.04, 1.04, 1.04, 1.05, 1.04, 1.05
  ]),
  // Steve McAllister: modest middle-career peak, then gentle decline.
  50:Object.freeze([
    1.00, 1.00, 1.01, 1.01, 1.01, 1.01, 1.02, 1.02, 1.02, 1.01,
    1.01, 1.01, 1.01, 1.00, 1.00, 1.00, 0.99, 0.99, 0.99, 0.98
  ]),
  // Mark Dalton: strategy helps a veteran stabilize his late career.
  53:Object.freeze([
    0.99, 0.98, 0.99, 0.99, 0.99, 0.99, 1.00, 1.00, 0.99, 0.99,
    0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 1.00, 1.00, 1.00, 1.00
  ]),
  // Todd Larkin: methodical young driver improves over the long term.
  57:Object.freeze([
    0.95, 0.96, 0.96, 0.96, 0.97, 0.97, 0.97, 0.98, 0.99, 1.00,
    1.02, 1.03, 1.04, 1.04, 1.05, 1.05, 1.05, 1.06, 1.06, 1.06
  ]),
  // Mitch Keller: one successful season and then a sustained decline.
  63:Object.freeze([
    0.98, 0.98, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 1.01, 0.98,
    0.98, 0.97, 0.97, 0.96, 0.96, 0.95, 0.94, 0.94, 0.94, 0.94
  ]),
  // Terry Beaumont: established street racer, then a gradual decline.
  64:Object.freeze([
    1.01, 1.01, 1.01, 1.01, 1.00, 1.00, 1.00, 1.00, 0.99, 0.99,
    0.98, 0.99, 0.98, 0.99, 0.98, 0.99, 0.99, 0.98, 0.99, 0.98
  ]),
  // Austin Chase: rookie grows into an exceptional late-career contender.
  66:Object.freeze([
    0.94, 0.95, 0.96, 0.96, 0.97, 0.99, 0.99, 1.00, 1.01, 1.03,
    1.04, 1.05, 1.06, 1.06, 1.06, 1.06, 1.06, 1.06, 1.06, 1.06
  ]),
  // Buddy Granger: oldest driver loses outright speed but retains experience.
  71:Object.freeze([
    0.99, 0.98, 0.96, 0.96, 0.94, 0.93, 0.93, 0.93, 0.93, 0.93,
    0.94, 0.94, 0.94, 0.94, 0.94, 0.94, 0.94, 0.94, 0.94, 0.94
  ]),
  // Cody Marshall: develops gradually into a capable contender.
  77:Object.freeze([
    0.96, 0.97, 0.97, 0.97, 0.98, 0.99, 0.99, 1.00, 0.99, 1.01,
    1.01, 1.01, 1.01, 1.02, 1.02, 1.02, 1.02, 1.02, 1.02, 1.02
  ]),
  // Bobby Langford: early prime followed by a modest decline.
  82:Object.freeze([
    1.01, 1.01, 1.01, 1.01, 1.00, 1.00, 0.99, 0.99, 0.98, 0.98,
    0.97, 0.98, 0.98, 0.97, 0.97, 0.97, 0.97, 0.96, 0.97, 0.96
  ]),
  // Johnny Walker: one late breakout amid otherwise modest seasons.
  86:Object.freeze([
    0.95, 0.95, 0.96, 0.96, 0.96, 0.97, 0.97, 0.97, 0.97, 0.98,
    0.98, 0.98, 0.98, 0.99, 0.99, 0.99, 1.01, 0.99, 0.98, 0.98
  ]),
  // Darren Blackwell: fast-oval specialist who sustains an elite career.
  88:Object.freeze([
    1.06, 1.07, 1.07, 1.08, 1.08, 1.07, 1.07, 1.07, 1.07, 1.07,
    1.06, 1.06, 1.06, 1.06, 1.06, 1.06, 1.06, 1.06, 1.05, 1.06
  ]),
  // Curtis Boone: established close-quarters racer gradually fades.
  90:Object.freeze([
    1.00, 1.00, 0.98, 0.98, 0.97, 0.97, 0.96, 0.96, 0.95, 0.95,
    0.94, 0.95, 0.95, 0.94, 0.94, 0.94, 0.94, 0.94, 0.94, 0.94
  ]),
  // Jeff Carver: veteran-in-training reaches a sustained prime.
  95:Object.freeze([
    1.02, 1.02, 1.01, 1.01, 1.02, 1.01, 1.02, 1.02, 1.02, 1.03,
    1.03, 1.03, 1.03, 1.03, 1.03, 1.03, 1.03, 1.02, 1.03, 1.02
  ]),
  // Troy Mercer: championship contender with a long elite plateau.
  99:Object.freeze([
    1.05, 1.06, 1.06, 1.07, 1.06, 1.07, 1.07, 1.07, 1.07, 1.07,
    1.06, 1.06, 1.06, 1.06, 1.06, 1.06, 1.06, 1.05, 1.05, 1.05
  ]),
});
