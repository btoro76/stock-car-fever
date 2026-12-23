// Permanent AI track performance by car number. Each multiplier is an
// authored venue-specific pace rating informed by the driver's roster
// specialty and hometown. Race-day form and difficulty remain separate.
// Every venue averages 1.00 across the 39 AI drivers. Player #41 is neutral.
export const performanceVenues=Object.freeze([
  'black','silver','hot-redrock','golden','hot-stampede','iron','hot-moonshine',
  'hot-crown','hot-beach','parkway','hot-motor','hot-glacier','hot-pines','hot-liberty'
]);

export const trackPerformance=Object.freeze({
  //                Black Silvr RedRk Gold  Stmpd Iron  Moon  Crown Beach Pkwy  Motor Glacr Pines Lbrty
   1:Object.freeze([1.01, 0.99, 0.99, 1.01, 1.01, 1.00, 0.99, 1.03, 1.00, 1.01, 0.99, 0.99, 1.00, 0.99]), // Wade Callahan • title races, Virginia
   2:Object.freeze([1.04, 1.06, 0.99, 0.96, 1.02, 0.98, 1.05, 0.99, 1.04, 0.98, 0.97, 0.98, 1.02, 0.96]), // Billy Ray Tanner • night races, Tennessee
   3:Object.freeze([0.96, 1.02, 1.02, 0.96, 0.98, 1.06, 0.98, 1.06, 0.95, 0.97, 1.05, 0.97, 0.97, 0.98]), // Dale Kincaid • short ovals, Carolina
   4:Object.freeze([0.99, 1.00, 1.02, 0.98, 1.05, 1.01, 0.97, 0.98, 0.99, 0.99, 1.01, 0.97, 0.99, 1.00]), // Tommy Vance • restarts, Texas-region banks
   5:Object.freeze([1.02, 0.99, 0.97, 1.01, 0.98, 1.02, 1.01, 0.98, 0.99, 0.98, 1.01, 1.06, 1.02, 0.99]), // Scott Whitaker • long runs, northern circuits
   6:Object.freeze([0.98, 0.99, 1.01, 0.96, 0.98, 1.06, 0.98, 1.05, 0.98, 0.97, 1.06, 0.95, 0.97, 0.98]), // Eddie Pruitt • bullrings, Southeast
   7:Object.freeze([0.98, 0.99, 1.00, 0.99, 0.96, 1.00, 1.00, 1.01, 0.98, 0.98, 1.06, 1.01, 1.00, 1.02]), // Jack Hollis • flat ovals, Great Lakes
   8:Object.freeze([1.06, 0.99, 0.97, 0.96, 1.04, 0.96, 0.97, 0.99, 1.06, 0.99, 0.97, 0.97, 1.04, 0.96]), // Bobby Joe Maddox • pack racing
   9:Object.freeze([0.99, 0.98, 1.01, 1.00, 0.98, 1.03, 0.99, 1.00, 0.98, 1.01, 1.04, 1.03, 0.99, 0.98]), // Rusty Tillman • worn asphalt, Midwest
  11:Object.freeze([1.00, 1.00, 0.98, 1.03, 0.98, 0.98, 0.97, 0.97, 1.01, 1.00, 1.01, 0.98, 1.02, 1.06]), // Vince Romano • New Jersey, qualifying
  12:Object.freeze([0.97, 0.99, 1.01, 1.05, 0.96, 0.97, 1.06, 0.98, 1.03, 1.01, 0.96, 1.06, 0.97, 1.05]), // Travis McCoy • road courses
  15:Object.freeze([1.01, 0.98, 0.98, 1.00, 1.01, 1.02, 1.01, 1.05, 0.99, 1.01, 0.99, 1.00, 1.01, 0.98]), // Donnie Wilkes • long races, Carolina
  16:Object.freeze([0.99, 1.02, 1.02, 1.05, 1.00, 0.98, 0.97, 0.96, 1.01, 0.99, 1.01, 0.99, 0.99, 1.00]), // Ricky Vaughn • California, restarts
  17:Object.freeze([0.98, 1.03, 1.04, 1.01, 1.03, 1.01, 1.00, 0.98, 0.98, 1.03, 0.97, 0.99, 0.98, 0.97]), // Shelby Quinn • loose corners, Southwest
  19:Object.freeze([0.99, 1.00, 0.99, 1.00, 0.99, 1.02, 1.00, 1.04, 1.00, 0.99, 1.01, 0.98, 0.98, 1.02]), // Kevin Chandler • traffic, Carolina
  21:Object.freeze([1.01, 0.97, 0.98, 0.99, 0.99, 1.00, 0.98, 0.98, 1.01, 0.99, 0.99, 1.02, 1.03, 1.00]), // Jimmy Dale Benton • fuel races
  23:Object.freeze([0.98, 0.99, 1.01, 0.97, 1.00, 1.05, 0.99, 1.06, 0.97, 0.97, 1.01, 0.96, 0.98, 0.99]), // Duke Pritchard • inside passes, Carolina
  24:Object.freeze([0.97, 0.99, 1.00, 0.97, 0.97, 1.06, 0.98, 1.04, 0.96, 0.98, 1.06, 0.98, 0.98, 0.98]), // Hank Gentry • short tracks
  26:Object.freeze([1.02, 0.98, 1.01, 0.98, 1.05, 1.04, 0.98, 0.97, 1.03, 0.99, 0.95, 0.99, 1.05, 0.98]), // Frank DeLuca • high banking, Pennsylvania
  28:Object.freeze([0.97, 0.98, 1.00, 1.04, 0.98, 0.97, 1.04, 0.96, 0.98, 1.01, 0.98, 1.06, 1.00, 1.02]), // Chris Nordstrom • elevation changes
  30:Object.freeze([1.01, 1.00, 0.97, 1.01, 1.00, 1.01, 1.04, 1.01, 1.00, 1.00, 0.99, 1.02, 1.02, 1.00]), // Earl Lawson • endurance, Tennessee
  32:Object.freeze([1.05, 0.98, 1.02, 1.00, 1.06, 0.96, 0.97, 0.98, 1.04, 1.01, 0.95, 0.99, 1.03, 0.98]), // Danny Rios • fast sweepers, Texas
  37:Object.freeze([0.98, 1.02, 1.06, 1.01, 1.02, 0.98, 1.00, 0.99, 0.98, 1.00, 1.02, 0.97, 0.98, 0.99]), // Cole Ramsey • Arizona, short sprints
  44:Object.freeze([0.97, 1.02, 1.01, 0.96, 0.98, 1.05, 1.04, 1.05, 0.97, 1.03, 1.02, 0.98, 0.97, 0.98]), // Ray Dixon • short tracks, Tennessee
  49:Object.freeze([0.95, 1.00, 1.01, 1.03, 0.96, 0.99, 1.04, 0.98, 0.96, 0.99, 1.06, 1.03, 0.95, 1.05]), // Jesse Cole • tight turns, Detroit
  50:Object.freeze([1.00, 0.99, 0.98, 1.02, 0.98, 0.97, 1.00, 0.98, 1.00, 0.98, 1.00, 1.05, 1.01, 1.03]), // Steve McAllister • changing weather
  53:Object.freeze([1.02, 0.99, 0.98, 1.00, 0.99, 1.00, 0.99, 0.99, 1.02, 0.97, 1.02, 1.00, 1.01, 1.02]), // Mark Dalton • strategy, Midwest
  57:Object.freeze([0.96, 1.05, 1.03, 1.05, 0.96, 1.00, 1.03, 0.98, 0.96, 1.01, 0.97, 1.05, 0.98, 1.04]), // Todd Larkin • technical sections, Nevada
  63:Object.freeze([0.98, 0.98, 1.01, 1.00, 0.98, 1.00, 1.05, 1.04, 0.96, 1.00, 1.02, 1.04, 0.97, 1.01]), // Mitch Keller • bumpy corners, mountains
  64:Object.freeze([1.02, 0.97, 0.97, 1.02, 0.97, 0.96, 1.01, 0.97, 1.02, 1.04, 1.00, 1.01, 0.98, 1.06]), // Terry Beaumont • street circuits, Louisiana
  66:Object.freeze([0.97, 1.06, 1.04, 1.02, 1.01, 0.98, 1.00, 0.95, 0.97, 1.05, 0.97, 0.99, 0.97, 0.98]), // Austin Chase • sliding exits, Nevada
  71:Object.freeze([1.06, 0.97, 0.97, 0.96, 1.06, 0.96, 0.94, 0.98, 1.06, 1.00, 0.97, 0.96, 1.06, 0.96]), // Buddy Granger • superspeedways
  77:Object.freeze([1.01, 1.01, 0.99, 1.06, 1.03, 0.98, 0.99, 0.97, 1.02, 1.01, 0.97, 1.04, 1.00, 0.99]), // Cody Marshall • California, wet surfaces
  82:Object.freeze([0.97, 1.01, 1.02, 1.04, 0.97, 0.98, 1.05, 1.00, 0.97, 1.02, 0.99, 1.05, 0.98, 1.03]), // Bobby Langford • off-camber turns
  86:Object.freeze([1.04, 0.99, 0.98, 0.97, 1.00, 0.98, 0.96, 0.99, 1.06, 1.00, 0.99, 0.97, 1.02, 0.98]), // Johnny Walker • Daytona, qualifying heats
  88:Object.freeze([1.05, 1.02, 0.99, 0.98, 1.05, 0.97, 0.95, 0.99, 1.04, 1.03, 0.97, 0.96, 1.05, 1.02]), // Darren Blackwell • fast ovals
  90:Object.freeze([1.00, 0.99, 1.00, 0.97, 0.99, 1.04, 1.04, 1.05, 0.98, 0.99, 1.01, 0.99, 0.98, 0.99]), // Curtis Boone • traffic, mountain region
  95:Object.freeze([1.04, 1.00, 0.98, 0.97, 1.02, 0.99, 0.98, 0.99, 1.05, 0.98, 0.98, 0.97, 1.04, 0.98]), // Jeff Carver • closing laps, pack racing
  99:Object.freeze([1.00, 1.01, 0.99, 1.01, 1.01, 0.98, 1.00, 1.03, 1.00, 1.04, 1.00, 0.99, 1.01, 1.00])  // Troy Mercer • title races, Carolina
});
