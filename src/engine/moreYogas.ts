import type { Chart } from './chart';
import { aspectsOf } from './drishti';
import type { PlanetId } from './names';
import { RASI_LORDS } from './panchangaNames';

type Positions = Pick<Chart, 'lagna' | 'planets'>;
type Pair = [PlanetId, PlanetId];

const mod = (x: number, n: number) => ((x % n) + n) % n;
const SEVEN: PlanetId[] = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
const PAIRS = SEVEN.flatMap((a, i) => SEVEN.slice(i + 1).map((b): Pair => [a, b]));

export type Link = 'together' | 'aspect' | 'exchange';

/** How two grahas are joined, if they are: one rasi, aspecting each other, or exchanging rasis. */
function link({ planets }: Positions, a: PlanetId, b: PlanetId): Link | undefined {
  const sees = (x: PlanetId, y: PlanetId) => aspectsOf(x).some((n) => mod(planets[x].rasi + n - 1, 12) === planets[y].rasi);
  if (planets[a].rasi === planets[b].rasi) return 'together';
  if (RASI_LORDS[planets[a].rasi] === b && RASI_LORDS[planets[b].rasi] === a) return 'exchange';
  return sees(a, b) && sees(b, a) ? 'aspect' : undefined;
}

const houseOf = ({ lagna }: Positions, rasi: number) => mod(rasi - lagna.rasi, 12) + 1;
const ruled = (chart: Positions, id: PlanetId) => RASI_LORDS.flatMap((lord, r) => (lord === id ? [houseOf(chart, r)] : []));

/** Joined pairs in which one graha rules a house of `first` and the other a house of `second`. */
function joinedLords(chart: Positions, first: number[], second: number[]) {
  const rules = (id: PlanetId, houses: number[]) => ruled(chart, id).some((h) => houses.includes(h));
  return PAIRS.flatMap(([a, b]) => {
    const how = link(chart, a, b);
    return how && ((rules(a, first) && rules(b, second)) || (rules(b, first) && rules(a, second))) ? [{ pair: [a, b] as Pair, how }] : [];
  });
}

/** Lords of a kendra and of a trikona joined. */
export const rajaYogas = (chart: Positions) => joinedLords(chart, [1, 4, 7, 10], [1, 5, 9]);

/** Lords of the 2nd or 11th joined with each other, or with lords of 1, 5 or 9. */
export const dhanaYogas = (chart: Positions) => joinedLords(chart, [2, 11], [1, 2, 5, 9, 11]);

/** A lord of 6, 8 or 12 placed in one of those houses. */
export function vipareetaYogas(chart: Positions) {
  return ([6, 8, 12] as const).flatMap((from) => {
    const lord = RASI_LORDS[mod(chart.lagna.rasi + from - 1, 12)];
    const house = houseOf(chart, chart.planets[lord].rasi);
    return [6, 8, 12].includes(house) ? [{ from, lord, house }] : [];
  });
}

/** Two grahas in each other's rasis. */
export function parivartanas(chart: Positions) {
  return PAIRS.filter(([a, b]) => link(chart, a, b) === 'exchange').map((pair) => {
    const houses = pair.map((id) => houseOf(chart, chart.planets[id].rasi));
    const kind = houses.some((h) => h === 6 || h === 8 || h === 12) ? 'dainya' : houses.includes(3) ? 'khala' : 'maha';
    return { pair, houses, kind: kind as 'maha' | 'khala' | 'dainya' };
  });
}

/** Which of the 2nd and 12th from the Sun or Moon hold grahas, not counting `ignore`, Rahu or Ketu. */
function flanks({ planets }: Positions, centre: 'sun' | 'moon', ignore: PlanetId) {
  const at = (step: number) => SEVEN.filter((id) => id !== centre && id !== ignore && planets[id].rasi === mod(planets[centre].rasi + step, 12));
  return { second: at(1), twelfth: at(11) };
}

/** Sunapha, Anapha, Durudhura, or Kemadruma when the Moon has no neighbour. */
export function moonYoga(chart: Positions) {
  const { second, twelfth } = flanks(chart, 'moon', 'sun');
  const kind = second.length && twelfth.length ? 'durudhura' : second.length ? 'sunapha' : twelfth.length ? 'anapha' : 'kemadruma';
  // Kemadruma is held to be cancelled by a graha in a kendra from the Moon or the Lagna.
  const cancelled =
    kind === 'kemadruma' &&
    SEVEN.some((id) => id !== 'moon' && id !== 'sun' && [chart.planets.moon.rasi, chart.lagna.rasi].some((from) => [0, 3, 6, 9].includes(mod(chart.planets[id].rasi - from, 12))));
  return { kind: kind as 'sunapha' | 'anapha' | 'durudhura' | 'kemadruma', grahas: [...second, ...twelfth], cancelled };
}

/** Vesi, Vasi or Ubhayachari, if any graha flanks the Sun. */
export function sunYoga(chart: Positions) {
  const { second, twelfth } = flanks(chart, 'sun', 'moon');
  if (!second.length && !twelfth.length) return undefined;
  const kind = second.length && twelfth.length ? 'ubhayachari' : second.length ? 'vesi' : 'vasi';
  return { kind: kind as 'vesi' | 'vasi' | 'ubhayachari', grahas: [...second, ...twelfth] };
}
