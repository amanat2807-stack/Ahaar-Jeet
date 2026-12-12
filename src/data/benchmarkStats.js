/**
 * Reference benchmark figures for global and India food waste vs. hunger.
 * Marked explicitly as static reference benchmarks; designed to be swapped
 * with live municipal, NGO, or government API feeds when connected.
 */

export const BENCHMARK_METADATA = {
  label: 'Reference Benchmark Figures',
  lastUpdated: '2024 Reference Reports (FAO / UNEP / GHI)',
  apiNote:
    'These figures are static civic benchmarks for context. Platform telemetry below is live; external municipal and NGO inventory APIs can be connected directly to this module.',
};

export const WASTE_BENCHMARKS = [
  {
    id: 'global-waste',
    scope: 'Global',
    figure: '1.05B tonnes',
    headline: 'Food wasted globally every year (~19% of food available to consumers)',
    detail:
      'Roughly 60% occurs in households, 28% in food service (restaurants, hostels, catering), and 12% in retail, equivalent to over 1 billion meals discarded daily.',
    source: 'UNEP Food Waste Index Report, 2024',
  },
  {
    id: 'india-waste',
    scope: 'India',
    figure: '78.2M tonnes',
    headline: 'Annual household food waste across India (~55 kg per person per year)',
    detail:
      'Alongside household waste, institutional kitchens (college hostel messes, restaurants, and events) lose large batches of cooked food simply due to lack of fast evening pickup coordination.',
    source: 'UNEP Food Waste Index Report, 2024',
  },
  {
    id: 'emissions-share',
    scope: 'Climate',
    figure: '8 to 10%',
    headline: 'Share of global greenhouse gas emissions tied to food loss and waste',
    detail:
      'When edible food decomposes in open dumps or landfills, it releases methane, making unshared surplus both a human loss and an avoidable climate burden.',
    source: 'UNEP / FAO Emissions Benchmark',
  },
];

export const HUNGER_BENCHMARKS = [
  {
    id: 'global-hunger',
    scope: 'Global',
    figure: '733M people',
    headline: 'People facing chronic hunger worldwide (roughly 1 in 11 people)',
    detail:
      'More than 2.3 billion people experience moderate or severe food insecurity, even as edible food is discarded within the same cities.',
    source: 'FAO State of Food Security & Nutrition (SOFI), 2024',
  },
  {
    id: 'india-undernourished',
    scope: 'India',
    figure: '190M+ people',
    headline: 'Indians estimated to be undernourished despite national grain surpluses',
    detail:
      'Access, daily affordability, and last-mile distribution (not aggregate food production) remain the sharpest daily gaps for urban migrant workers, shelters, and families.',
    source: 'FAO SOFI / NFHS Reference Context',
  },
  {
    id: 'india-ghi',
    scope: 'India',
    figure: '27.3 (105th / 127)',
    headline: 'Global Hunger Index 2024 score: categorized as "Serious"',
    detail:
      'Local redistribution cannot replace systemic nutrition policy, yet turning predictable hostel and restaurant surplus into reliable evening meals closes an immediate neighborhood gap.',
    source: 'Global Hunger Index (GHI), 2024',
  },
];
