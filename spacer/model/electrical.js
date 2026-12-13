// Electrical points from the developer drawing "A1_108 Elektryka" (sheet
// A2_16, floor 4, part 1). They show the state at handover, not the interior
// design. Positions come from the PDF vectors. The plan is aligned to the
// model by the four 1.90 m window openings: X = 28.523 + (x_pt - 231.0) / 30.875,
// Y = 9.681 + (y_pt - 422.45) / 30.875. Wall points sit where the symbol's stem
// meets the wall. Where a model wall lies within 20 cm, they snap to its face.
// The drawing has no heights and no cable routes. Heights follow common
// practice, and the routes in shared/electrical.js are only an estimate.
//
// Plan axes: x east, y north (three.js z = -y), h above the floor, all in metres.
// normal points from the wall into the room. Ceiling points have none.

export const ceiling = 2.56;

export const circuits = {
  '1E': {name: 'Oświetlenie', color: '#ffd23f', ceiling: true},
  '2E': {name: 'Płyta grzewcza', color: '#ff5a3c'},
  '3E': {name: 'Piekarnik', color: '#ff8a3c'},
  '4E': {name: 'Gniazda kuchenne', color: '#ffad5c'},
  '5E': {name: 'Zmywarka', color: '#e86ad0'},
  '6E': {name: 'Gniazda łazienek', color: '#38d6f2'},
  '8E': {name: 'Gniazda salonu, holu i pokoju 4.108.4', color: '#ff6fa8'},
  '9E': {name: 'Gniazda pokoju 4.108.5 i sypialni', color: '#9b8cff'},
  JWK: {name: 'Klimatyzator', color: '#4be3b4', ceiling: true},
  TT: {name: 'Teletechnika', color: '#7ee35a'},
  PE: {name: 'Połączenia wyrównawcze', color: '#c8e04a'}
};

// Notes flag points the interior design covers or a wall the design removes.
export const points = [
  // Salon and dining
  {id: 'G01', kind: 'socket', count: 2, circuit: '8E', label: 'Gniazdo podwójne', at: [26.84, 9.671, .3], normal: [0, -1]},
  {id: 'G02', kind: 'socket', count: 2, circuit: '8E', label: 'Gniazdo podwójne', at: [26.438, 6.964, .3], normal: [0, 1]},
  {id: 'G03', kind: 'socket', circuit: '8E', label: 'Gniazdo na balkonie', at: [26.55, 5.937, .3], normal: [-1, 0]},
  {id: 'G04', kind: 'socket', count: 4, circuit: '8E', label: 'Gniazdo poczwórne przy TV', at: [31.19, 7.926, .3], normal: [-1, 0], note: 'za zabudową RTV'},
  {id: 'T01', kind: 'data', circuit: 'TT', label: 'Gniazdo IT', short: 'IT', at: [31.19, 8.568, .3], normal: [-1, 0], note: 'za zabudową RTV'},
  {id: 'T02', kind: 'data', circuit: 'TT', label: 'Gniazdo RTV/SAT', short: 'RTV/SAT', at: [31.19, 8.268, .3], normal: [-1, 0], note: 'za zabudową RTV'},
  {id: 'K01', kind: 'ac', circuit: 'JWK', label: 'Zasilanie klimatyzatora', short: 'JWK', at: [31.19, 6.563, 2.2], normal: [-1, 0], note: 'za witryną'},
  {id: 'W01', kind: 'switch', circuit: '1E', group: 'cd', label: 'Łącznik światła w kuchni', at: [30.568, 5.53, 1.1], normal: [0, -1], note: 'na ścianie z rzutu, w modelu stoi tu roślina'},
  {id: 'W02', kind: 'switch', circuit: '1E', group: 'ys', label: 'Łącznik światła w salonie', at: [30.88, 5.53, 1.1], normal: [0, -1], note: 'na ścianie z rzutu, w modelu stoi tu roślina'},
  {id: 'W03', kind: 'switch', circuit: '1E', group: 'a', label: 'Łącznik światła w holu', at: [31.047, 5.53, 1.1], normal: [0, -1], note: 'na ścianie z rzutu, w modelu stoi tu roślina'},
  {id: 'L01', kind: 'light', circuit: '1E', group: 'ys', label: 'Punkt świetlny salonu', at: [28.4, 7.087]},
  {id: 'L02', kind: 'light', circuit: '1E', group: 'cd', label: 'Punkt świetlny kuchni', at: [28.407, 4.037]},
  // Kitchen
  {id: 'G05', kind: 'socket', count: 2, circuit: '4E', label: 'Gniazdo podwójne nad blatem', at: [27.275, 2.985, 1.1], normal: [0, 1]},
  {id: 'G06', kind: 'socket', circuit: '4E', label: 'Gniazdo okapu', short: 'OK', at: [28.232, 2.985, 2.0], normal: [0, 1], note: 'za szafką górną'},
  {id: 'G07', kind: 'socket', circuit: '2E', label: 'Przyłącze płyty grzewczej 3f', short: 'PG 3f', at: [28.454, 2.985, .6], normal: [0, 1], note: 'za szafką dolną'},
  {id: 'G08', kind: 'socket', circuit: '3E', label: 'Gniazdo piekarnika', short: 'PK', at: [28.669, 2.985, .3], normal: [0, 1], note: 'za szafką dolną'},
  {id: 'G09', kind: 'socket', circuit: '5E', label: 'Gniazdo zmywarki', short: 'ZM', at: [29.618, 2.985, .3], normal: [0, 1], note: 'za szafką dolną'},
  {id: 'G10', kind: 'socket', count: 2, circuit: '4E', label: 'Gniazdo podwójne nad blatem', at: [30.444, 2.985, 1.1], normal: [0, 1]},
  {id: 'G11', kind: 'socket', circuit: '4E', label: 'Gniazdo lodówki', short: 'L', at: [30.65, 3.755, .3], normal: [-1, 0], note: 'w słupku kuchennym, ściany z rzutu nie ma w modelu'},
  // Room 4.108.4
  {id: 'G12', kind: 'socket', count: 2, circuit: '8E', label: 'Gniazdo podwójne', at: [31.282, 7.316, .3], normal: [1, 0]},
  {id: 'G13', kind: 'socket', count: 2, circuit: '8E', label: 'Gniazdo podwójne', at: [34.5, 8.582, .3], normal: [-1, 0]},
  {id: 'G14', kind: 'socket', count: 2, circuit: '8E', label: 'Gniazdo podwójne', at: [33.15, 6.21, .3], normal: [0, 1]},
  {id: 'W04', kind: 'switch', circuit: '1E', group: 'gh', label: 'Łącznik światła w pokoju', at: [34.01, 7.232, 1.1], normal: [-1, 0]},
  {id: 'L03', kind: 'light', circuit: '1E', group: 'gh', label: 'Punkt świetlny pokoju 4.108.4', at: [32.738, 8.016]},
  // Hall
  {id: 'L04', kind: 'light', circuit: '1E', group: 'a', label: 'Punkt świetlny holu', at: [33.306, 4.905]},
  {id: 'G15', kind: 'socket', count: 2, circuit: '8E', label: 'Gniazdo podwójne', at: [33.836, 4.295, .3], normal: [0, 1]},
  {id: 'I01', kind: 'intercom', circuit: 'TT', label: 'Unifon lub wideodomofon', short: 'Domofon', at: [33.808, 4.295, 1.5], normal: [0, 1]},
  {id: 'W05', kind: 'switch', circuit: '1E', group: 'a', label: 'Łącznik światła w holu', at: [34.08, 4.285, 1.1], normal: [0, 1]},
  {id: 'W06', kind: 'switch', circuit: '1E', group: 'km', label: 'Łącznik podwójny łazienki 4.108.2', at: [32.875, 4.3, 1.1], normal: [0, 1]},
  {id: 'R01', kind: 'panel', circuit: 'TM2', label: 'Tablica mieszkaniowa', short: 'TM2', at: [35.4, 5.135, 1.65], normal: [-1, 0], note: 'za komodą'},
  {id: 'R02', kind: 'panel', circuit: 'TT', label: 'Skrzynka teletechniczna', short: 'TT', at: [35.4, 5.135, .5], normal: [-1, 0], note: 'za komodą'},
  // Room 4.108.2, a laundry in the interior design
  {id: 'G16', kind: 'socket', count: 2, circuit: '6E', label: 'Gniazdo podwójne', at: [31.899, 2.985, 1.1], normal: [0, 1]},
  {id: 'L05', kind: 'wall-light', circuit: '1E', group: 'm', label: 'Kinkiet', at: [32.27, 2.975, 2.0], normal: [0, 1]},
  {id: 'L06', kind: 'light', circuit: '1E', group: 'k', label: 'Punkt świetlny łazienki 4.108.2', at: [32.395, 3.663]},
  {id: 'B01', kind: 'bonding', circuit: 'PE', label: 'Puszka połączeń wyrównawczych', short: 'PE', at: [33.6, 3.401, .3], normal: [-1, 0]},
  // Room 4.108.5
  {id: 'G17', kind: 'socket', count: 2, circuit: '9E', label: 'Gniazdo podwójne', at: [35.32, 9.671, .3], normal: [0, -1]},
  {id: 'G18', kind: 'socket', count: 2, circuit: '9E', label: 'Gniazdo podwójne', at: [38.63, 9.449, .3], normal: [-1, 0]},
  {id: 'G19', kind: 'socket', count: 2, circuit: '9E', label: 'Gniazdo podwójne', at: [37.35, 7.344, .3], normal: [0, 1]},
  {id: 'W07', kind: 'switch', circuit: '1E', group: 'ef', label: 'Łącznik światła w pokoju', at: [35.469, 7.345, 1.1], normal: [0, 1]},
  {id: 'L07', kind: 'light', circuit: '1E', group: 'ef', label: 'Punkt świetlny pokoju 4.108.5', at: [36.606, 8.514]},
  // Corridor
  {id: 'L08', kind: 'light', circuit: '1E', group: 'a', label: 'Punkt świetlny korytarza', at: [36.361, 6.669]},
  {id: 'W08', kind: 'switch', circuit: '1E', group: 'a', label: 'Łącznik krzyżowy światła w holu', at: [38.416, 7.26, 1.1], normal: [0, -1]},
  {id: 'W09', kind: 'switch', circuit: '1E', group: 'dn', label: 'Łącznik podwójny łazienki 4.108.8', at: [36.309, 6.055, 1.1], normal: [0, 1]},
  // Bathroom 4.108.8
  {id: 'L09', kind: 'light', circuit: '1E', group: 'n', label: 'Punkt świetlny łazienki', at: [37.018, 5.125]},
  {id: 'L10', kind: 'wall-light', circuit: '1E', group: 'd', label: 'Kinkiet', at: [37.261, 4.289, 2.0], normal: [0, 1]},
  {id: 'G20', kind: 'socket', circuit: '6E', label: 'Gniazdo pralki', short: 'P', at: [36.46, 4.28, 1.0], normal: [0, 1]},
  {id: 'G21', kind: 'socket', count: 2, circuit: '6E', label: 'Gniazdo podwójne', at: [36.811, 4.28, 1.1], normal: [0, 1]},
  {id: 'B02', kind: 'bonding', circuit: 'PE', label: 'Puszka połączeń wyrównawczych', short: 'PE', at: [38.53, 5.143, .3], normal: [-1, 0]},
  // Bedroom 4.108.6 and room 4.108.7, joined in the interior design
  {id: 'W10', kind: 'switch', circuit: '1E', group: 'wz', label: 'Łącznik światła w sypialni', at: [38.71, 7.239, 1.1], normal: [1, 0]},
  {id: 'G22', kind: 'socket', count: 2, circuit: '9E', label: 'Gniazdo podwójne', at: [38.715, 9.176, .3], normal: [1, 0]},
  {id: 'T03', kind: 'data', circuit: 'TT', label: 'Gniazdo IT', short: 'IT', at: [38.715, 8.851, .3], normal: [1, 0]},
  {id: 'T04', kind: 'data', circuit: 'TT', label: 'Gniazdo RTV/SAT', short: 'RTV/SAT', at: [38.715, 8.551, .3], normal: [1, 0]},
  {id: 'L11', kind: 'light', circuit: '1E', group: 'wz', label: 'Punkt świetlny sypialni', at: [41.282, 8.236]},
  {id: 'G23', kind: 'socket', count: 2, circuit: '9E', label: 'Gniazdo podwójne', at: [40.045, 6.79, .3], normal: [0, 1]},
  {id: 'G24', kind: 'socket', count: 2, circuit: '9E', label: 'Gniazdo podwójne', at: [41.894, 6.79, .3], normal: [0, 1]},
  {id: 'L12', kind: 'light', circuit: '1E', group: 'v', label: 'Punkt świetlny pokoju 4.108.7', at: [43.264, 8.236]},
  {id: 'W11', kind: 'switch', circuit: '1E', group: 'v', label: 'Łącznik światła w pokoju 4.108.7', at: [42.58, 7.828, 1.1], normal: [-1, 0], note: 'na ściance z rzutu, której nie ma w projekcie wnętrz'},
  {id: 'G25', kind: 'socket', count: 2, circuit: '9E', label: 'Gniazdo podwójne', at: [43.85, 7.646, .3], normal: [-1, 0]}
];
