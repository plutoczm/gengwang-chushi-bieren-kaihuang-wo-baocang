type WorldStage = 'sown' | 'growing' | 'mature';
type Palette = readonly [light: string, color: string, shade: string];
type LeafKind = 'blade' | 'ribbon' | 'oval' | 'toothed' | 'lobed' | 'heart' | 'fern' | 'cup' | 'cactus';
// A leaf runs from its attachment to its tip. Width is its maximum half-width.
type Leaf = readonly [x: number, y: number, tipX: number, tipY: number, width: number];
type Canopy = { stems: string; leaves: readonly Leaf[] };
type Produce = {
  colors: Palette;
  outline: string;
  shading?: string;
  marks?: string;
  glint: string;
  cap?: string;
  at: readonly (readonly [x: number, y: number, scale?: number, degrees?: number])[];
};
type SeedKind = 'hook' | 'pair' | 'fork' | 'rosette' | 'upright';
type WorldCrop = Canopy & {
  leaf: LeafKind;
  greens: Palette;
  seed: SeedKind;
  stemColor?: string;
  growing?: Canopy;
  youngProduce?: Produce;
  produce?: Produce;
  front?: readonly Leaf[];
};

// Leaf shapes use a local coordinate system: base (0, 0), tip (0, -1).
const leaves: Record<LeafKind, readonly [outline: string, veins: string]> = {
  blade: ['M0 0C-.24-.33-.92-.57 0-1C.84-.61 .54-.27 0 0Z', 'M0-.06Q-.17-.43 0-.86'],
  ribbon: ['M0 0C-.18-.28-1.03-.65 0-1C-.2-.66 .65-.44 .23-.05Z', 'M.03-.08Q-.04-.29-.27-.46Q-.55-.74-.08-.93'],
  oval: ['M0 0C-1.23-.14-1.23-.72 0-1C1.29-.7 1.12-.23 0 0Z', 'M0-.07Q-.15-.46 0-.87M-.07-.37Q-.38-.44-.59-.57M-.07-.54Q.3-.59 .52-.72'],
  toothed: ['M0 0Q-.56-.14-.68-.25L-.49-.3-.93-.42-.72-.48-1-.62-.72-.64-.74-.76-.41-.79 0-1 .4-.81 .76-.77 .63-.66 1-.63 .74-.49 .92-.43 .52-.31 .65-.23Q.35-.07 0 0Z', 'M0-.08Q-.13-.42 0-.87M-.06-.29-.58-.44M-.07-.49-.62-.62M-.05-.43 .57-.57M-.04-.64 .39-.75'],
  lobed: ['M0 0Q-.54-.07-.79-.22Q-1.15-.32-.64-.43Q-1.24-.53-.94-.68Q-.77-.78-.38-.69Q-.55-.94 0-1Q.53-.91 .36-.69Q.8-.82 1-.64Q1.2-.52 .6-.43Q1.05-.37 .74-.21Q.49-.09 0 0Z', 'M0-.08Q-.12-.49 0-.88M-.05-.24-.61-.33M-.05-.33 .62-.35M-.06-.47-.7-.62M-.05-.53 .68-.63'],
  heart: ['M0 0C-.37-.06-1.06-.19-1.02-.46C-.98-.67-.42-.75-.24-.8L0-1Q.24-.83 .65-.73C1.24-.59 1.24-.19 .43-.06Q.16-.02 0 0Z', 'M0-.07Q-.12-.46 0-.87M-.06-.25Q-.52-.24-.68-.45M-.07-.39Q.47-.41 .73-.58'],
  fern: ['M0 0-.25-.19-.96-.34-.69-.42-.36-.38-1-.62-.72-.7-.28-.59-.68-.83-.31-.84 0-1 .33-.85 .67-.82 .29-.61 .71-.72 .95-.62 .3-.39 .68-.47 .9-.37 .21-.2 0 0Z', 'M0-.06Q-.13-.5 0-.91M-.06-.28-.69-.37M-.06-.44-.73-.63M-.06-.52 .68-.63'],
  cup: ['M0 0Q-.19-.18-.55-.29C-1.08-.45-1.18-.65-.92-.72Q-.94-.91-.49-.88Q-.39-1.02 0-1Q.55-.99 .64-.87Q1.04-.87 .93-.72C1.16-.49 .69-.34 .45-.23Q.19-.11 0 0Z', 'M0-.04Q-.13-.38 0-.88M-.06-.28Q-.4-.36-.64-.58M-.06-.42Q.32-.46 .63-.65M-.04-.57-.39-.76'],
  cactus: ['M0 0Q-.61-.09-.7-.23Q-.95-.31-.73-.43Q-1.08-.51-.86-.63Q-1.09-.73-.78-.82Q-.91-.96 0-1Q.66-.97 .65-.86Q1.04-.81 .83-.67Q1.1-.57 .77-.46Q.91-.34 .62-.24Q.56-.08 0 0Z', 'M0-.04Q-.24-.41-.13-.86M-.68-.27h.06M-.79-.5h.06M.69-.61h.06M-.7-.78h.06'],
};

const seedlings: Record<SeedKind, Canopy> = {
  hook: { stems: 'M28 49Q25 43 29 39Q31 37 34 39M24 49Q24 45 20 43', leaves: [[28, 45, 26, 38, 1.5], [29, 41, 35, 38, 1.4]] },
  pair: { stems: 'M28 48Q28 44 27 41', leaves: [[27, 42, 19, 40, 2.9], [27, 42, 35, 37, 2.9]] },
  fork: { stems: 'M28 49Q29 42 28 37', leaves: [[28, 42, 19, 37, 1.8], [28, 43, 36, 40, 1.8], [28, 39, 30, 33, 1.4]] },
  rosette: { stems: 'M28 49Q25 45 23 44M28 49Q31 46 33 44', leaves: [[28, 48, 19, 43, 3.3], [28, 48, 38, 44, 3.3], [28, 47, 29, 39, 2.8]] },
  upright: { stems: 'M28 49Q27 43 29 37', leaves: [[28, 44, 20, 40, 2.5], [28, 43, 37, 40, 2.4], [29, 40, 32, 35, 1.9]] },
};

// Ordered by crop ID in save.ts. All stems meet the soil around (28, 49).
const worldCrops: readonly WorldCrop[] = [
  { // 0 蒜苔
    leaf: 'ribbon', greens: ['#e7e992', '#96bd55', '#3b704e'], seed: 'hook', stemColor: '#d9e79a',
    stems: 'M28 49Q23 32 13 23M30 49Q35 28 45 23M28 48Q23 32 26 16',
    leaves: [[27, 48, 5, 27, 4.1], [28, 48, 14, 11, 4.2], [29, 48, 39, 11, 4.4], [30, 48, 51, 22, 4.1], [28, 47, 24, 17, 3.9]],
    growing: { stems: 'M27 49Q24 35 18 30M29 49Q31 35 33 27', leaves: [[27, 48, 13, 34, 2.2], [29, 48, 40, 33, 2.5], [28, 48, 26, 25, 2.9]] },
    front: [[29, 49, 14, 37, 2.8], [29, 49, 42, 36, 2.7]],
    produce: { colors: ['#eff4a2', '#a5c95b', '#4c834e'], at: [[26, 29]],
      outline: 'M-3 20C-6 4-5-13 0-21C6-31 17-25 16-20Q23-23 21-17Q17-11 12-16C8-20 6-18 4-14C1-7 0 10 2 19Z',
      marks: 'M0 14Q-2 4 0-3M14-17l3-2', glint: 'M-2 16C-4 5-4-11 1-19M6-24Q10-26 13-22' },
  },
  { // 1 白萝卜
    leaf: 'lobed', greens: ['#deeb9e', '#8cbb57', '#3f754e'], seed: 'pair', stemColor: '#c8dd83',
    stems: 'M27 39Q22 25 12 21M29 40Q33 24 38 14M28 39Q28 23 24 14',
    leaves: [[25, 39, 6, 25, 6.7], [27, 37, 13, 12, 7.4], [27, 37, 24, 14, 5.5], [29, 36, 36, 6, 7.4], [31, 38, 50, 20, 6.8]],
    growing: { stems: 'M28 48Q25 38 18 33M29 48Q32 37 39 32', leaves: [[27, 46, 13, 35, 4.1], [28, 46, 23, 26, 4.3], [29, 46, 41, 32, 4.7]] },
    youngProduce: { colors: ['#fff3d2', '#dedbb5', '#797956'], at: [[28, 47, .55]], outline: 'M-9 1C-7-6 7-7 10 0L8 5H-8Z', glint: 'M-6-1Q-3-4 2-3' },
    produce: { colors: ['#fffce3', '#f7e6bc', '#9a8669'], at: [[28, 40, 1.18]],
      outline: 'M-12-1Q-14-7-5-8Q1-10 8-7Q14-6 12 1Q11 7 3 9Q1 12-4 12L-2 9Q-11 8-12-1Z',
      shading: 'M-2 9Q8 5 9-6Q14-4 12 1Q11 7 3 9Q1 12-4 12Z',
      marks: 'M-9 0q2 1 4 1M-7 4l3 1M5 3l3-2', glint: 'M-9-3Q-6-7 1-7', cap: 'M-6-7Q-2-8-4-11Q-1-10 0-8Q2-11 4-11L4-8 7-7Q0-6-6-7Z' },
  },
  { // 2 胡萝卜
    leaf: 'fern', greens: ['#d6e891', '#83b261', '#3a7253'], seed: 'fork', stemColor: '#b8d482',
    stems: 'M28 41Q24 27 17 20M28 41Q29 23 30 11M28 41Q35 24 41 19M28 41Q34 33 43 31',
    leaves: [[26, 39, 5, 23, 5], [27, 39, 12, 11, 5.4], [28, 37, 29, 3, 5.3], [29, 38, 42, 8, 5.4], [30, 41, 51, 22, 5], [29, 39, 35, 22, 3.8]],
    growing: { stems: 'M28 49Q25 39 19 33M28 49Q30 39 35 33', leaves: [[27, 47, 13, 34, 3.9], [28, 46, 24, 24, 4.1], [28, 46, 36, 27, 3.8], [29, 47, 43, 35, 3.3]] },
    produce: { colors: ['#ffdb83', '#f49a48', '#ac5936'], at: [[28, 40, 1.18]],
      outline: 'M-10-2C-13-9 7-10 12-4Q10 2 5 6Q2 11-2 13Q-3 13-4 9Q-7 5-10-2Z',
      shading: 'M7-7Q13-6 10 0Q5 6 1 11L-2 13Q1 6 5 2Z',
      marks: 'M-9-1l5 1M3 1l5-1M-6 4l5 1M0 8l3-1', glint: 'M-8-4Q-4-7 3-7M-5 1l1 1', cap: 'M-4-8Q-2-9-2-11L0-9 3-12 3-9 6-8Q2-7-4-8Z' },
  },
  { // 3 小白菜
    leaf: 'cup', greens: ['#c5d58b', '#7c9f66', '#426f55'], seed: 'rosette', stemColor: '#dce4b4',
    stems: 'M27 49Q16 42 12 33M29 49Q38 41 44 33M28 48Q27 34 28 26',
    leaves: [[26, 45, 6, 24, 7.4], [26, 44, 15, 13, 8.7], [28, 42, 26, 8, 8.1], [30, 44, 40, 13, 8.7], [31, 45, 50, 25, 7.4],
      [25, 48, 11, 30, 6.6], [30, 48, 44, 30, 6.5], [28, 48, 31, 21, 7]],
    growing: { stems: 'M28 49Q22 43 18 37M28 49Q34 43 39 37', leaves: [[27, 47, 14, 34, 5.5], [29, 47, 42, 36, 5.6], [28, 47, 26, 28, 6.2]] },
    produce: { colors: ['#f4edce', '#ccd7a8', '#718e63'], at: [[28, 44]],
      outline: 'M-15-12Q-10-6-4-1Q-4-7 2-17Q0-7 2-1Q9-4 15-13Q13-3 7 3Q2 8-6 5Q-11 2-15-12Z',
      shading: 'M15-13Q13-3 7 3Q2 8-6 5Q2 4 5 1Q12-4 15-13Z',
      marks: 'M-11-6Q-7 0-4 2M10-4Q8 1 3 3', glint: 'M-1-7Q-2-3-1 1M-13-8Q-9-1-5 1' },
  },
  { // 4 番茄
    leaf: 'toothed', greens: ['#bdce7d', '#73955a', '#3c6551'], seed: 'upright',
    stems: 'M28 49Q30 29 25 14L29 7M28 36Q34 22 45 23M27 29Q22 19 13 20M27 27Q19 25 16 31M32 30Q36 24 39 30M28 36Q31 34 30 41',
    leaves: [[27, 16, 17, 7, 4.1], [25, 13, 35, 5, 4.2], [23, 23, 6, 17, 5.4], [33, 26, 50, 15, 5.1], [26, 29, 10, 31, 3.8], [31, 38, 48, 39, 4.5], [28, 43, 12, 44, 4.3]],
    growing: { stems: 'M28 49Q29 36 26 26M28 39Q22 34 16 34M28 43Q33 35 41 36M28 35Q33 30 36 31', leaves: [[27, 30, 19, 24, 3.3], [27, 30, 34, 23, 3.5], [26, 38, 12, 32, 4.3], [32, 41, 45, 34, 4.5]] },
    youngProduce: { colors: ['#fae4a0', '#d9ad54', '#9d7141'], at: [[36, 32, .8], [40, 38, .67, 20]],
      outline: 'M0-1Q-4-4-2-5Q0-6 1-2Q3-5 4-3Q5-2 2 0Q6 1 4 3Q3 4 1 2Q0 5-2 4Q-4 3-1 1Q-5 0-4-2Q-3-3 0-1Z',
      glint: 'M-.5 0h1' },
    produce: { colors: ['#ffc078', '#cf5a44', '#843a36'], at: [[16, 34, .74, -12], [39, 33, .88, 8], [29, 42, .63, -4]],
      outline: 'M0-7C-6-10-12-6-11 0C-10 8-4 10 2 9C9 9 13 3 11-3Q8-9 0-7Z',
      shading: 'M9-5Q15 1 8 7Q1 12-6 7Q6 10 9-5Z', marks: 'M-2-6Q-5-4-5-1M4-5Q7-4 7-1',
      glint: 'M-8-1Q-8-4-4-5M-7 2l.5 1', cap: 'M-1-8-1-12 1-10 2-8 7-8 3-5 5-2 0-5-5-3-3-6-7-8Z' },
  },
  { // 5 黄瓜
    leaf: 'heart', greens: ['#b5cd7b', '#67904e', '#345b3b'], seed: 'pair',
    stems: 'M28 49C11 43 38 29 24 20Q17 15 27 10M23 27Q13 24 10 30Q9 34 14 32M25 23Q37 16 44 23Q48 28 43 28Q40 27 43 25M28 27Q35 26 35 31',
    leaves: [[25, 18, 18, 8, 5.9], [24, 23, 8, 19, 7.1], [28, 25, 45, 13, 7.9], [26, 35, 10, 39, 7.1], [26, 43, 44, 43, 6.4]],
    produce: { colors: ['#bfd075', '#6a974e', '#345c3a'], at: [[33, 35, 1, -18], [19, 34, .64, 35]],
      outline: 'M-2-10Q2-12 4-7Q7-1 6 7Q5 12 0 12Q-5 12-5 6Q-5-5-2-10Z',
      marks: 'M-2-4h.5M2-1h.5M0 4h.5M3 7h.5M-2 8h.5', glint: 'M-2-7Q-4-1-3 5', cap: 'M-3-9-1-14 1-14 2-9Z' },
  },
  { // 6 茄子
    leaf: 'oval', greens: ['#aeb77b', '#667d50', '#3b5340'], seed: 'upright', stemColor: '#757b4d',
    stems: 'M28 49Q25 31 33 14M28 39Q20 28 13 27M30 31Q39 24 40 32M28 40Q21 32 19 36',
    leaves: [[30, 23, 22, 8, 6.6], [31, 20, 45, 11, 6.2], [27, 35, 7, 25, 8.4], [31, 30, 50, 22, 7.5]],
    produce: { colors: ['#c286aa', '#805881', '#453650'], at: [[38, 37, .83, 21], [18, 39, .53, -26]],
      outline: 'M0-12Q4-12 5-7C5 0 11 1 9 8C8 15-7 16-9 9C-11 3-5-1-5-7Q-4-10 0-12Z',
      shading: 'M4-7C5 0 11 1 9 8Q7 14-1 13Q6 8 4-7Z', glint: 'M-5 1Q-8 5-6 8',
      cap: 'M-1-11 0-15 2-15 2-11Q6-10 6-6L3-7 1-3-2-7-5-5Q-6-10-1-11Z' },
  },
  { // 7 青椒
    leaf: 'oval', greens: ['#c6ca7a', '#77984d', '#3a633d'], seed: 'fork',
    stems: 'M28 49Q28 41 28 33M28 38Q20 25 13 22M28 37Q34 24 40 19M30 35Q33 29 36 32M25 34Q21 28 18 33',
    leaves: [[20, 29, 7, 20, 4.1], [22, 31, 21, 13, 4.9], [34, 28, 34, 10, 4.5], [36, 26, 48, 18, 4.4], [28, 42, 43, 33, 5.3]],
    produce: { colors: ['#d0d774', '#7d9e50', '#3c653c'], at: [[18, 38, .75, 9], [36, 37, .88, -7]],
      outline: 'M0-8Q5-10 8-6Q11-2 8 5Q7 10 3 8Q0 11-3 8Q-8 10-9 4Q-11-4-7-7Q-4-10 0-8Z',
      shading: 'M4-8Q11-8 9 2Q7 10 3 8Q6 2 4-8Z', marks: 'M-3-5Q-5 2-3 6M3-5Q5 0 3 6', glint: 'M-7-3Q-8 0-7 3', cap: 'M-3-7Q-1-9-1-13L2-14Q1-10 4-7Z' },
  },
  { // 8 玉米
    leaf: 'blade', greens: ['#d1d776', '#8aa750', '#496d3b'], seed: 'hook', stemColor: '#a8b961',
    stems: 'M28 49Q29 33 27 10M27 13l-5-7m5 8 1-10m0 10 5-7M28 36Q35 25 42 25',
    leaves: [[26, 47, 7, 37, 5.2], [29, 43, 50, 32, 4.9], [29, 32, 10, 19, 5], [28, 25, 46, 15, 4.3], [27, 17, 18, 9, 3.1]],
    produce: { colors: ['#f9db7d', '#dba749', '#9a6b32'], at: [[32, 31, .82, 23]],
      outline: 'M0-14C6-14 7-3 6 5Q5 13 0 13Q-6 13-6 6C-7-3-5-13 0-14Z',
      marks: 'M-3-8Q0-9 4-8M-4-4h9M-5 0H5M-4 4H4M-3 8H3M-2-11Q-3 0-2 10M2-11Q3 1 2 10', glint: 'M-2-11Q0-13 2-11',
      cap: 'M-1 13Q-9 8-8-7Q-4-1-3 4Q-2 8-1 9Q3 7 8-3Q8 9 1 13Z' },
  },
  { // 9 草莓
    leaf: 'toothed', greens: ['#b3c672', '#65954c', '#385f38'], seed: 'rosette',
    stems: 'M28 49Q19 31 12 28M28 49Q28 27 31 24M28 49Q39 30 46 30M27 48Q20 36 15 39M29 48Q37 36 39 40',
    leaves: [[17, 36, 5, 32, 5.2], [17, 35, 12, 22, 5.7], [17, 35, 24, 24, 4.9], [29, 31, 29, 17, 5.3], [35, 38, 39, 22, 5.8], [36, 36, 51, 27, 5.2]],
    produce: { colors: ['#ffc692', '#d96258', '#8d3d46'], at: [[15, 43, .65, 18], [38, 43, .8, -22], [28, 38, .5, 12]],
      outline: 'M0-7Q8-10 10-4Q11 1 5 6Q0 12-3 8Q-11 1-10-4Q-9-9 0-7Z',
      marks: 'M-5-2l.6 .9M1-3l.5 .9M5-1l.5 .9M-3 2l.6 .9M2 3l.5 .9M0 6l.5 .9', glint: 'M-7-3Q-6-5-4-5', cap: 'M0-7 1-10 3-9 2-7 7-8 4-5 6-3 0-5-5-3-3-6-7-7Z' },
  },
  { // 10 秋葵
    leaf: 'lobed', greens: ['#caca74', '#799751', '#446538'], seed: 'fork', stemColor: '#a18352',
    stems: 'M26 49Q29 29 30 10M28 40Q36 36 42 35M28 29Q19 21 13 25M29 34Q35 31 36 29M27 43Q21 38 18 39',
    leaves: [[29, 19, 22, 8, 5], [26, 28, 8, 21, 7.7], [29, 25, 45, 12, 5.8], [31, 39, 49, 31, 7.5], [26, 43, 11, 40, 6]],
    produce: { colors: ['#d0d88a', '#92a84e', '#546e3e'], at: [[35, 26, .95, 24], [20, 35, .72, -33]],
      outline: 'M-4 7-5 0Q-4-7 0-14Q3-8 5 1L3 7 1 10-2 10Z', marks: 'M-2 6Q-3-1 0-11M2 6Q3-1 0-11', glint: 'M-2 6-2 8', cap: 'M-4 6 4 6 2 9 1 12-1 12-2 9Z' },
  },
  { // 11 南瓜
    leaf: 'lobed', greens: ['#b8c878', '#6d944f', '#3e6540'], seed: 'rosette',
    stems: 'M28 49Q22 42 12 42Q3 42 6 37Q9 34 11 37M28 49Q38 38 47 40Q54 43 49 46Q45 47 45 43M27 42Q25 27 20 24M31 43Q31 31 35 28',
    leaves: [[19, 40, 6, 30, 7.6], [25, 34, 15, 18, 8.6], [31, 37, 39, 19, 8.5], [38, 42, 51, 32, 7.3]],
    produce: { colors: ['#ffd587', '#db8d46', '#9a5334'], at: [[29, 42]],
      outline: 'M0-8Q6-11 9-8Q18-9 18 1Q17 9 8 9Q4 12 0 10Q-5 12-9 9Q-18 8-18 1Q-17-9-10-8Q-6-11 0-8Z',
      shading: 'M0 9Q7 2 6-9Q12-8 11-1Q12 6 7 9L4 11Z', marks: 'M-8-7Q-13 2-8 8M0-7Q-4 1-1 9M9-7Q14 0 10 8', glint: 'M-15 0Q-14-5-11-5M-6-3Q-4-6-2-6', cap: 'M-2-8Q0-12-5-13L-3-15Q3-14 3-8Z' },
  },
  { // 12 西瓜
    leaf: 'lobed', greens: ['#a9bb80', '#648c5a', '#356040'], seed: 'pair',
    stems: 'M28 49Q18 46 10 45Q3 44 5 40M28 49Q34 41 45 37Q51 35 50 30Q47 27 46 31M19 46Q16 38 16 32M36 43Q31 32 32 27',
    leaves: [[18, 42, 6, 33, 5.8], [19, 42, 14, 24, 6.6], [32, 36, 32, 18, 7.2], [41, 39, 49, 29, 6.4]],
    produce: { colors: ['#b5c879', '#688d50', '#355c40'], at: [[30, 41, 1, -10]],
      outline: 'M0-10C11-10 17-5 17 2C16 9 9 11 0 11C-10 11-17 7-17 1C-17-6-10-10 0-10Z',
      shading: 'M-14-5C-10-7-7-8-4-9Q-14-2-9 8L-12 7Q-16 2-14-5ZM2-10Q-5-4-4 10L0 11Q-2-1 5-10ZM10-8Q7 0 9 9L12 8Q10 2 12-7Z',
      glint: 'M-12-3Q-7-8 0-8', cap: 'M-12-6Q-16-7-15-10L-13-11Q-14-8-10-8Z' },
  },
  { // 13 葡萄
    leaf: 'lobed', greens: ['#b7c477', '#719052', '#416143'], seed: 'pair', stemColor: '#8c8752',
    stems: 'M28 49C23 41 23 28 29 21Q35 13 44 15M28 24Q19 15 12 18Q4 21 9 24Q13 25 12 22M27 28Q34 25 38 30M26 34Q21 33 18 37',
    leaves: [[17, 19, 8, 9, 6.8], [27, 22, 24, 6, 8.1], [33, 19, 46, 8, 7.3], [26, 34, 8, 31, 6.8], [33, 24, 49, 23, 6.9]],
    produce: { colors: ['#c394bc', '#88618e', '#483b61'], at: [[37, 35, .91, -6], [18, 39, .55, 12]],
      outline: 'M-10-3Q-12-8-6-9Q-3-9-2-7Q1-12 6-8Q11-9 12-4Q14 0 10 2Q11 7 6 8Q5 12 0 13Q-4 13-5 9Q-10 9-10 4Q-15 1-10-3Z',
      shading: 'M-10-1Q-5 6-2 1Q1 7 6 1Q9 3 11-1L10 4Q10 8 6 8Q5 13 0 13Q-4 13-5 9Q-10 9-10 4Z',
      marks: 'M-4-6Q-1-3-4-1M2-3Q4 0 1 2M7-4Q9-2 7 0M-6 3Q-3 5-5 7M3 5Q5 7 2 8', glint: 'M-8-5l1-1M0-7l1-1M5-4l1-1M-2 4l1-1M1 9h1', cap: 'M-2-7Q-2-11 1-14L4-13Q1-11 1-8Z' },
  },
  { // 14 蓝莓
    leaf: 'oval', greens: ['#b8c991', '#73946b', '#426b53'], seed: 'rosette', stemColor: '#8b7959',
    stems: 'M27 49Q25 32 14 24M28 49Q27 32 28 17M29 49Q34 31 45 24M24 37 13 34M30 37 36 30M31 40 46 37',
    leaves: [[17, 29, 8, 22, 3.4], [19, 31, 19, 19, 3.6], [24, 39, 10, 39, 4.8], [27, 26, 25, 13, 3.9], [28, 29, 36, 17, 4.1], [36, 34, 43, 18, 4.1], [39, 31, 51, 25, 4.1], [35, 41, 48, 41, 4.4]],
    produce: { colors: ['#a8b7db', '#647da8', '#3d4d76'], at: [[13, 34, .66], [35, 31, .7], [46, 36, .7], [23, 41, .6]],
      outline: 'M-9-2Q-10-7-4-8Q0-8 1-5Q4-9 9-6Q14-1 9 4Q5 8 0 5Q-8 8-9-2Z',
      shading: 'M-8 0Q-4 4 0 0Q4 5 11 0Q9 8 2 6L0 5Q-7 8-8 0Z', marks: 'M-6-4l2-1 1 1M5-3l2-1 1 1', glint: 'M-7-2h.7M3-1h.9' },
  },
  { // 15 蜜桃
    leaf: 'blade', greens: ['#bdce85', '#799e5c', '#436644'], seed: 'upright', stemColor: '#81613f',
    stems: 'M27 49Q31 36 26 23M28 40Q22 29 13 25M29 37Q35 25 44 21M27 29Q20 22 18 17M36 29Q37 27 39 30',
    leaves: [[16, 26, 4, 23, 3.8], [18, 26, 9, 14, 4.5], [24, 27, 17, 10, 4.4], [25, 24, 31, 10, 4.8], [32, 31, 37, 12, 4.7], [38, 26, 51, 16, 4.8], [37, 29, 51, 31, 4.3]],
    produce: { colors: ['#ffe3ae', '#eba48b', '#ae6469'], at: [[17, 30, .69, 12], [38, 34, .86, -14]],
      outline: 'M0-7C-7-12-13-5-12 1Q-10 9 0 12Q7 10 11 4C16-4 9-11 0-7Z',
      shading: 'M0-7Q4-1 1 10Q8 9 11 4C15-4 9-11 0-7Z', marks: 'M0-6Q4 1 0 9', glint: 'M-9-1Q-8-5-4-6' },
  },
  { // 16 猕猴桃
    leaf: 'heart', greens: ['#b6c982', '#749357', '#436140'], seed: 'pair', stemColor: '#8b714f',
    stems: 'M28 49Q18 40 25 31Q33 23 25 18Q20 14 11 18M25 20Q34 14 45 15M25 27Q36 25 39 31M23 36Q18 31 13 35',
    leaves: [[16, 17, 7, 12, 7.3], [25, 18, 22, 7, 8], [31, 18, 39, 7, 7.8], [37, 17, 50, 14, 7.6], [24, 35, 9, 28, 7.5], [34, 27, 50, 26, 7.3]],
    produce: { colors: ['#d4b581', '#a38158', '#644a39'], at: [[38, 36, .92, -22], [15, 38, .58, 20]],
      outline: 'M-6-8Q0-12 5-8Q10-4 9 4Q8 11 1 12Q-7 11-9 5Q-10-3-6-8Z',
      marks: 'M-4-5l-1 1M1-6l-1 1M5-3l-1 1M-5-1l-1 1M-1 1l-1 1M5 2l-1 1M-5 5l-1 1M1 7l-1 1M5 7l-1 1', glint: 'M-6-4Q-8 0-7 3' },
  },
  { // 17 柚子
    leaf: 'oval', greens: ['#b6bd6c', '#728e4b', '#405e39'], seed: 'upright', stemColor: '#8e6d45',
    stems: 'M28 49 28 39Q28 30 25 19M28 37Q20 29 12 24M28 39Q34 29 44 22M30 34Q33 28 33 26',
    leaves: [[15, 26, 5, 22, 5.1], [18, 27, 9, 14, 5.6], [22, 23, 19, 10, 5.6], [26, 23, 29, 8, 6], [32, 29, 40, 12, 6], [37, 29, 51, 20, 6.5]],
    produce: { colors: ['#f4dc8b', '#caa957', '#8b723c'], at: [[33, 36]],
      outline: 'M-4-11Q0-13 3-11Q13-7 14 0Q15 11 4 13Q-12 16-15 4Q-16-4-4-11Z',
      shading: 'M11-6Q18 3 11 10Q6 15-5 12Q9 11 11-6Z', marks: 'M-7-4h.5M-2-7h.5M3-5h.6M6-3h.5M-9 2h.5M-3 1h.5M0 5h.5M6 4h.5', glint: 'M-10-2Q-8-7-4-8', cap: 'M-5-10Q-6-15 4-14Q2-11-1-10Z' },
  },
  { // 18 石榴
    leaf: 'oval', greens: ['#c7bd72', '#819150', '#516039'], seed: 'fork', stemColor: '#8f694d',
    stems: 'M28 49Q28 40 25 32Q20 21 13 16M27 42Q28 24 34 13M29 42Q39 35 44 23M33 28Q38 25 38 27',
    leaves: [[17, 20, 7, 13, 3.9], [20, 24, 18, 11, 3.8], [22, 28, 8, 26, 4.2], [29, 30, 24, 17, 3.9], [31, 23, 35, 8, 4.4], [32, 22, 44, 14, 4.4], [41, 30, 50, 20, 4.2], [39, 34, 52, 32, 4.5]],
    produce: { colors: ['#f6b87c', '#c75f52', '#873e46'], at: [[36, 34, 1, -17], [19, 35, .54, 22]],
      outline: 'M-1-10C7-11 12-4 11 2Q10 7 3 9L5 14 0 12-3 15-6 11-3 8Q-10 6-11 0C-12-6-7-10-1-10Z',
      shading: 'M6-8Q15-4 10 5Q8 7 3 9L5 14 0 12-3 15-6 11-2 10Q6 5 6-8Z', marks: 'M-4 10 3 10M-2-7l1-.3', glint: 'M-8-3Q-7-6-4-7' },
  },
  { // 19 莲蓬
    leaf: 'cup', greens: ['#b8c990', '#6c9469', '#3e6857'], seed: 'rosette', stemColor: '#889c61',
    stems: 'M28 49Q21 36 17 31M28 49Q32 28 31 16M29 49Q36 35 43 29',
    leaves: [[21, 39, 5, 32, 7.6], [22, 33, 14, 23, 8.6], [37, 36, 51, 24, 8.3]],
    growing: { stems: 'M28 49Q22 42 17 36M28 49Q33 36 32 25M29 49Q37 42 41 36', leaves: [[22, 40, 8, 34, 6.2], [32, 30, 31, 20, 6.3], [35, 42, 47, 34, 6.5]] },
    produce: { colors: ['#c6d492', '#80a16e', '#446b52'], at: [[31, 17, 1, -8]],
      outline: 'M-13-2Q-11-8 0-8Q12-8 13-2Q12 3 5 6Q1 10 0 10Q-4 9-7 5Q-12 3-13-2Z',
      shading: 'M-13 0Q-1 5 12-1Q10 5 5 6Q1 10 0 10Q-4 9-7 5Q-12 4-13 0Z',
      marks: 'M-8-2h1M-4-5h1M0-2h1M4-5h1M8-2h1M-3 1h1M5 1h1', glint: 'M-12-2Q-11-5-7-6' },
  },
  { // 20 青梅
    leaf: 'toothed', greens: ['#c3c878', '#829855', '#4a663e'], seed: 'upright', stemColor: '#8a7254',
    stems: 'M28 49Q30 32 25 16M28 41Q20 32 12 32M29 37Q31 28 44 23M28 29Q19 24 12 21M24 36 19 40M31 34 36 37',
    leaves: [[25, 23, 19, 12, 4.3], [26, 23, 33, 8, 4.8], [24, 27, 7, 17, 5.2], [23, 34, 6, 31, 4.8], [33, 30, 42, 15, 5], [37, 29, 51, 23, 4.2]],
    produce: { colors: ['#e1df93', '#a1b567', '#627746'], at: [[18, 39, .88, -21], [40, 34, .8, 24], [30, 28, .56, 9]],
      outline: 'M-3-8Q0-9 2-7C8-7 10-1 7 5Q4 11-2 9C-10 7-12-3-3-8Z', marks: 'M1-6Q5-2 4 4', glint: 'M-6-3Q-6-5-3-6' },
  },
  { // 21 荔枝
    leaf: 'blade', greens: ['#b8bb72', '#6f8750', '#3d5e40'], seed: 'pair', stemColor: '#8b684a',
    stems: 'M28 49Q28 35 24 19M26 34Q19 22 9 23M27 35Q36 25 45 28M25 26Q31 15 39 15M15 25 13 33M42 28Q42 31 39 35',
    leaves: [[18, 25, 5, 19, 4.7], [20, 25, 11, 11, 4.5], [24, 23, 20, 7, 4.3], [28, 22, 33, 8, 4.8], [32, 19, 47, 10, 4.3], [38, 28, 51, 19, 4.1], [43, 29, 52, 35, 3.6]],
    produce: { colors: ['#f5b183', '#d07567', '#914852'], at: [[14, 37, .87, 10], [37, 39, .92, -18], [46, 35, .55, 16]],
      outline: 'M0-8 3-9 5-6 8-5 8-2 10 0 8 3 7 6 4 7 1 10-2 9-4 8-7 7-7 4-10 1-9-2-8-5-5-7-3-7Z',
      marks: 'M-6-3l2 1M-2-6l2 1M2-3l2 1M-7 1l2 1M-3 2l2 1M5 1l2 1M1 6l2 1M-3 6l1 .5', glint: 'M-6-4l2-1M-2-1l1-.6' },
  },
  { // 22 菠萝
    leaf: 'blade', greens: ['#c2ca76', '#749957', '#3a6848'], seed: 'hook',
    stems: 'M28 49Q27 43 30 35',
    leaves: [[27, 49, 4, 37, 3.6], [29, 48, 9, 26, 3.7], [30, 48, 49, 24, 4], [33, 49, 53, 39, 3.4], [25, 48, 8, 46, 2.9], [31, 49, 48, 48, 3.1]],
    front: [[28, 28, 16, 14, 3.3], [28, 28, 24, 6, 3.3], [28, 27, 31, 5, 3.8], [29, 27, 41, 10, 3.3], [29, 27, 45, 18, 3.3]],
    growing: { stems: 'M28 49Q27 42 28 34', leaves: [[27, 49, 8, 39, 3.2], [29, 48, 15, 26, 3.6], [28, 48, 24, 19, 4], [29, 48, 33, 21, 4], [29, 48, 42, 29, 3.8], [29, 48, 48, 40, 3.1]] },
    produce: { colors: ['#f5d57d', '#cb994d', '#856239'], at: [[28, 37]],
      outline: 'M-2-13Q8-14 10-7Q13 0 10 7Q7 13 0 13Q-9 13-12 6Q-15-4-9-10Q-6-13-2-13Z',
      shading: 'M7-10Q16-4 10 7Q7 13 0 13Q7 9 7-10Z', marks: 'M-10-7 8 10M-12-1 1 12M-6-11 11 5M0-12 11-1M-11 6 6-11M-8 10 10-7M-3 12 11-1M3 12 10 6M-12 0 0-12', glint: 'M-9-5l1-1M-5-1l1-1M-4-8l1-1M-8 3l1-1M0-4l1-1' },
  },
  { // 23 杨梅
    leaf: 'blade', greens: ['#b5bc78', '#698453', '#405c43'], seed: 'fork', stemColor: '#8b6b52',
    stems: 'M28 49Q34 40 30 28Q26 20 21 17M31 40Q22 34 14 32M31 34Q36 24 45 22M30 32Q32 18 35 15M24 36 21 39',
    leaves: [[21, 18, 9, 13, 3.3], [23, 20, 14, 6, 3.5], [25, 25, 26, 10, 3.9], [33, 23, 36, 7, 4], [35, 24, 48, 11, 4.1], [42, 24, 52, 23, 3.4], [23, 36, 6, 28, 4.2], [34, 35, 48, 32, 3.8]],
    produce: { colors: ['#dc8f8f', '#ac586b', '#733c56'], at: [[17, 37, 1, -5], [43, 29, .72, 18]],
      outline: 'M0-9Q3-11 5-8Q9-8 9-5Q13-3 11 0Q13 3 10 5Q10 9 6 9Q4 12 1 10Q-2 12-4 9Q-8 11-9 7Q-12 7-11 3Q-14 1-11-2Q-13-6-9-6Q-9-10-5-9Q-3-11 0-9Z',
      shading: 'M-10 3Q-6 8 1 5Q8 5 11-1Q13 3 10 5Q10 9 6 9Q4 12 1 10Q-2 12-4 9Q-8 11-9 7Q-12 7-10 3Z', marks: 'M-7-4h.5M-2-2h.6M1-6h.6M6-5h.6M7 0h.6M2 2h.6M-6 2h.6M-3 6h.6M4 7h.6', glint: 'M-5-6h1M-7 0h1M1-3h1' },
  },
  { // 24 枇杷
    leaf: 'toothed', greens: ['#bec17f', '#768952', '#415e3e'], seed: 'upright', stemColor: '#8d7353',
    stems: 'M28 49Q26 39 28 23M28 38Q19 31 13 25M28 31Q36 25 45 24M30 25Q34 21 36 23M30 27Q32 29 33 32',
    leaves: [[22, 33, 5, 21, 5.9], [26, 29, 12, 11, 6.3], [28, 23, 25, 7, 5.6], [32, 27, 39, 8, 5.6], [34, 30, 49, 14, 5.9], [38, 31, 52, 27, 5.4]],
    produce: { colors: ['#ffd28b', '#d99a53', '#98603d'], at: [[33, 32, .64, 10], [41, 36, .81, -19], [30, 41, .73, 19]],
      outline: 'M-2-9Q0-11 3-8Q9-5 8 2Q8 8 3 10Q-3 12-7 7Q-10 2-7-4Q-5-7-2-9Z', marks: 'M-2 8l2-2 2 1-2 2Z', glint: 'M-5-2Q-5-5-3-6' },
  },
  { // 25 桑葚
    leaf: 'heart', greens: ['#b9c478', '#729853', '#3a6541'], seed: 'fork', stemColor: '#846a50',
    stems: 'M28 49Q25 37 31 22M27 41Q20 28 10 26M28 35Q36 28 46 28M31 22Q34 18 33 13M19 31Q16 34 14 34M34 32Q36 31 37 35',
    leaves: [[19, 30, 6, 17, 7.5], [25, 28, 18, 11, 7.9], [31, 24, 32, 8, 7.4], [33, 25, 46, 11, 8.3], [38, 32, 52, 23, 7.6]],
    produce: { colors: ['#ae849a', '#635067', '#343047'], at: [[15, 39, .77, 33], [38, 38, .9, -18], [28, 44, .51, 16]],
      outline: 'M-3-8Q-5-11-1-12Q3-13 4-9Q7-9 7-6Q10-4 8-1Q10 3 7 5Q7 9 4 9Q2 13-1 12Q-4 11-4 9Q-8 9-7 5Q-10 3-8 0Q-10-3-7-5Q-7-9-3-8Z',
      shading: 'M6-6Q5 2 1 3Q3 7-2 11Q2 14 4 9Q7 9 7 5Q10 3 8-1Q10-4 6-6Z', marks: 'M-6-3Q-2-4 0-1Q2-3 6-2M-7 1Q-3 0-2 3Q0 0 4 2M-5 5Q-1 4 0 7Q1 4 5 5M-3-8Q0-7 1-5Q3-7 5-6', glint: 'M-2-9h.7M-5-4h.7M1-3h.7M-4 2h.7M0 5h.7', cap: 'M-2-10-1-15 1-15 1-10Z' },
  },
  { // 26 火龙果
    leaf: 'cactus', greens: ['#b4cc85', '#66955e', '#376a50'], seed: 'upright',
    stems: 'M28 49Q20 36 29 25',
    leaves: [[27, 49, 12, 12, 6.2], [28, 49, 29, 6, 6.5], [30, 45, 44, 15, 6.7], [25, 43, 7, 33, 5.8], [32, 41, 50, 30, 5.5]],
    produce: { colors: ['#f1a397', '#ce678d', '#833d68'], at: [[35, 37, 1, -15]],
      outline: 'M0-11 3-17 5-10 12-13 10-6 15-6 12-1 14 4 10 4Q7 12 0 13Q-8 13-12 6L-16 3-12 1-15-5-10-4-9-11-4-8Z',
      shading: 'M3-7Q8-5 8 1Q7 8-2 12Q7 14 11 4L14 4 12-1 15-6 10-6 12-13Z', marks: 'M-9 3-5 2-2-3M2 5 6 1 7-2', glint: 'M-7-3Q-4-7 0-7', cap: 'M0-11 3-17 5-10 3-8ZM10-6 12-13 8-8 7-5ZM-9-11-4-8-6-5Z' },
  },
  { // 27 雪莲
    leaf: 'blade', greens: ['#acc9a2', '#739e81', '#467464'], seed: 'rosette',
    stems: 'M28 49Q28 38 28 30M28 48Q21 44 15 42M29 48Q36 44 41 43',
    leaves: [[28, 48, 5, 34, 6], [27, 46, 14, 19, 5.6], [28, 44, 24, 15, 5.1], [30, 46, 39, 20, 5.6], [30, 48, 51, 34, 6]],
    produce: { colors: ['#fffce0', '#dfe5d2', '#869d8c'], at: [[28, 31]],
      outline: 'M0 14Q-10 15-17 8Q-20 4-21-2L-13 0Q-16-6-14-14L-7-8Q-7-14-2-21Q2-19 5-10L12-16Q16-9 12-3L20-6Q20 3 16 7Q11 13 0 14Z',
      shading: 'M-21-2Q-10 7-3 10Q-9 0-7-8Q-5 2 1 9Q6 4 12-3Q9 6 5 11Q12 9 16 7Q11 13 0 14Q-14 14-21-2Z', marks: 'M-13-12Q-12-3-4 5M-2-18Q1-11 0-5M12-13Q12-5 5 4M17-3Q15 3 8 7', glint: 'M-12 3Q-6 6-1 8M-1-11Q1-6 1 0' },
  },
  { // 28 朱果
    leaf: 'blade', greens: ['#c6cb75', '#889a51', '#4c673b'], seed: 'fork', stemColor: '#9a774c',
    stems: 'M28 49Q29 41 27 31Q25 24 29 15M28 41Q20 30 12 31M28 39Q34 29 43 29M28 30 28 24',
    leaves: [[25, 36, 7, 24, 5.7], [24, 39, 6, 39, 4.9], [28, 39, 42, 39, 5.3], [30, 37, 49, 23, 6.2], [28, 42, 44, 46, 4.5]],
    produce: { colors: ['#ffcb76', '#db6949', '#983e37'], at: [[28, 23]],
      outline: 'M0-14Q4-9 8-7Q16-4 12 5Q9 12 1 12Q-8 13-12 7Q-16 2-11-5Q-6-8 0-14Z',
      shading: 'M2-10Q15-6 13 3Q11 12 2 12Q10 5 6 0Z', marks: 'M-8 3Q-5 4-3 7M2 7Q5 5 7 2', glint: 'M-9 0Q-8-4-3-6M-1-8l.6-.6', cap: 'M-1-12 1-17 4-18Q2-15 2-11Z' },
  },
  { // 29 蟠桃
    leaf: 'blade', greens: ['#b4c98a', '#739364', '#42664d'], seed: 'pair', stemColor: '#8c684c',
    stems: 'M27 49Q23 38 30 32Q38 26 39 17M27 39Q18 34 11 28M31 32Q33 24 29 21M36 26Q18 21 13 14M38 22Q44 19 47 22',
    leaves: [[13, 29, 4, 22, 4.5], [14, 28, 10, 18, 4.2], [19, 20, 8, 11, 4.5], [26, 23, 20, 8, 4.8], [31, 23, 33, 9, 4.8], [38, 21, 44, 9, 4.6], [41, 21, 52, 17, 4.3]],
    produce: { colors: ['#ffe2af', '#eaa084', '#ac615e'], at: [[29, 31, 1, 8], [43, 26, .52, -12]],
      outline: 'M-1-6Q8-10 14-5Q19-1 17 4Q14 11 3 10Q-10 12-16 6Q-21 1-14-5Q-7-9-1-6Z',
      shading: 'M-17 4Q-10 9 4 6Q14 4 17 1Q19 5 13 8Q8 12 3 10Q-10 12-16 6Z', marks: 'M-4-4Q0-1 5-4M-3-2Q1 0 4-2', glint: 'M-14-1Q-11-4-7-4', cap: 'M-1-5Q1-9 6-10Q6-7 2-5Z' },
  },
];

const ROOT_X = 28;
const ROOT_Y = 49;
const SUN_ANGLE = -2.3;

function pigmentWash(
  context: CanvasRenderingContext2D, colors: Palette, x: number, y: number,
  halfWidth: number, halfHeight: number, angle = 0,
): CanvasGradient {
  const sunX = Math.cos(SUN_ANGLE - angle);
  const sunY = Math.sin(SUN_ANGLE - angle);
  const reach = Math.abs(sunX) * halfWidth + Math.abs(sunY) * halfHeight;
  const dx = sunX * reach;
  const dy = sunY * reach;
  const wash = context.createLinearGradient(x + dx, y + dy, x - dx, y - dy);
  wash.addColorStop(0, colors[0]);
  wash.addColorStop(.53, colors[1]);
  wash.addColorStop(1, colors[2]);
  return wash;
}

let leafBrushes: { glaze: Path2D; rim: Path2D; fold: Path2D } | undefined;

function strokeWorldPath(context: CanvasRenderingContext2D, path: Path2D, color: string, width: number): void {
  context.strokeStyle = color;
  context.lineWidth = width;
  context.stroke(path);
}

function paintWorldLeaves(context: CanvasRenderingContext2D, canopy: readonly Leaf[], kind: LeafKind, greens: Palette): void {
  const [outline, veins] = leaves[kind];
  const edge = new Path2D(outline);
  const ribs = new Path2D(veins);
  const brushes = leafBrushes ??= {
    glaze: new Path2D('M-.08-.06Q-.53-.18-.72-.4Q-.67-.63-.11-.94Q-.45-.57-.08-.06Z'),
    rim: new Path2D('M-.2-.22Q-.6-.38-.62-.53M-.49-.65Q-.33-.78-.14-.85'),
    fold: new Path2D('M0-.05Q.22-.43 .14-.91Q.42-.72 .48-.49Q.41-.26 0-.05Z'),
  };
  for (const [x, y, tipX, tipY, width] of canopy) {
    const length = Math.hypot(tipX - x, tipY - y);
    const angle = Math.atan2(tipX - x, y - tipY);
    const leafScale = { a: width, d: length };
    const litSide = { a: Math.cos(SUN_ANGLE - angle) < 0 ? width : -width, d: length };
    const shape = new Path2D();
    const detail = new Path2D();
    const glaze = new Path2D();
    const fold = new Path2D();
    const rim = new Path2D();
    shape.addPath(edge, leafScale);
    detail.addPath(ribs, leafScale);
    glaze.addPath(brushes.glaze, litSide);
    fold.addPath(brushes.fold, litSide);
    rim.addPath(brushes.rim, litSide);

    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.fillStyle = greens[1];
    context.fill(shape);
    strokeWorldPath(context, shape, '#204634', width < 3 ? .6 : 1.25);
    context.clip(shape);
    context.fillStyle = greens[2];
    context.fill(fold);
    context.fillStyle = greens[0];
    context.fill(glaze);
    strokeWorldPath(context, rim, '#ffffbcaf', .75);
    strokeWorldPath(context, detail, `${greens[0]}dd`, width < 3 ? .55 : .83);
    context.restore();
  }
}

function paintCanopy(
  context: CanvasRenderingContext2D, canopy: Canopy, kind: LeafKind, greens: Palette, stemColor: string, stemWidth: number,
): void {
  const stems = new Path2D(canopy.stems);
  strokeWorldPath(context, stems, greens[2], stemWidth);
  context.save();
  context.translate(-.23, -.24);
  strokeWorldPath(context, stems, stemColor, stemWidth * .48);
  context.restore();
  paintWorldLeaves(context, canopy.leaves, kind, greens);
}

function paintProduce(
  context: CanvasRenderingContext2D, produce: Produce, greens: Palette, positions = produce.at,
): void {
  const outline = new Path2D(produce.outline);
  const shading = produce.shading && new Path2D(produce.shading);
  const marks = produce.marks && new Path2D(produce.marks);
  const glint = new Path2D(produce.glint);
  const cap = produce.cap && new Path2D(produce.cap);
  const [light, base, shade] = produce.colors;
  for (const [x, y, scale = 1, degrees = 0] of positions) {
    const angle = degrees * Math.PI / 180;
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.scale(scale, scale);
    context.fillStyle = base;
    context.fill(outline);
    strokeWorldPath(context, outline, shade, 1.65);
    context.save();
    context.clip(outline);
    if (shading) {
      context.fillStyle = shade;
      context.fill(shading);
    }
    if (marks) strokeWorldPath(context, marks, shade, 1.05);
    strokeWorldPath(context, glint, light, 3);
    strokeWorldPath(context, glint, '#fff8d1bf', 1.1);
    context.restore();
    if (cap) {
      context.fillStyle = pigmentWash(context, greens, 0, -7, 5, 6, angle);
      context.fill(cap);
      strokeWorldPath(context, cap, `${greens[2]}c9`, .63);
    }
    context.restore();
  }
}

const seedLeaf: Record<SeedKind, LeafKind> = {
  hook: 'blade', pair: 'oval', fork: 'blade', rosette: 'cup', upright: 'oval',
};
const seedHusks: Record<SeedKind, string> = {
  hook: 'M-4 0Q-4-2-1-2L2-1 3 1 0 2-3 1Z',
  pair: 'M-3 1Q-4-1-1-2Q2-3 3-1Q3 1 0 2Q-2 2-3 1Z',
  fork: 'M-4 0Q-3-2 1-2L4-1Q3 1 0 2Q-3 2-4 0Z',
  rosette: 'M-2 1Q-3-2 0-2Q2-2 3 0Q2 2 0 2Z',
  upright: 'M-4 0Q-3-2 0-2Q3-2 4 0Q3 2 0 2Q-3 2-4 0Z',
};

function paintSeedling(context: CanvasRenderingContext2D, crop: WorldCrop): void {
  paintCanopy(context, seedlings[crop.seed], seedLeaf[crop.seed], crop.greens, crop.greens[0], 1.65);
  context.save();
  context.translate(24, 48);
  context.rotate(crop.seed === 'fork' ? -.43 : .19);
  const husk = new Path2D(seedHusks[crop.seed]);
  context.fillStyle = pigmentWash(context, ['#e9d49a', '#b8915d', '#76513c'], 0, 0, 3, 2);
  context.fill(husk);
  strokeWorldPath(context, husk, '#76513c', .66);
  strokeWorldPath(context, new Path2D('M-2 0Q-1-1 1-1'), '#f1d598', .7);
  context.restore();
}

function paintShadow(context: CanvasRenderingContext2D, x: number, y: number, radius: number): void {
  context.save();
  context.translate(x, y);
  context.scale(1, .19);
  const shadow = context.createRadialGradient(-radius * .19, 0, 0, 0, 0, radius);
  shadow.addColorStop(0, '#45322898');
  shadow.addColorStop(.43, '#53413466');
  shadow.addColorStop(1, '#714c3600');
  context.fillStyle = shadow;
  context.fillRect(-radius, -radius, 2 * radius, 2 * radius);
  context.restore();
}

/** Paint one transparent 56 px crop, rooted at the Phaser anchor (28, 49). */
export function paintWorldCrop(context: CanvasRenderingContext2D, id: number, stage: WorldStage): void {
  const crop = worldCrops[id];
  if (!crop) return;
  context.save();
  try {
    context.lineCap = 'round';
    context.lineJoin = 'round';
    const radius = stage === 'sown' ? 8 : stage === 'growing' ? 13 : 18;
    paintShadow(context, ROOT_X + radius * .2, ROOT_Y + 1, radius);
    if (stage === 'sown') {
      paintSeedling(context, crop);
      return;
    }

    const stemColor = crop.stemColor ?? crop.greens[1];
    if (stage === 'growing') {
      if (crop.growing) {
        paintCanopy(context, crop.growing, crop.leaf, crop.greens, stemColor, 2.25);
      } else {
        // Juvenile foliage retains the growth habit and stays planted at the same origin.
        context.save();
        context.translate(ROOT_X, ROOT_Y);
        context.scale(.78, .71);
        context.translate(-ROOT_X, -ROOT_Y);
        paintCanopy(context, crop, crop.leaf, crop.greens, stemColor, 2.45);
        context.restore();
      }
      if (crop.youngProduce) paintProduce(context, crop.youngProduce, crop.greens);
      return;
    }

    paintCanopy(context, crop, crop.leaf, crop.greens, stemColor, 2.9);
    if (crop.produce) paintProduce(context, crop.produce, crop.greens);
    if (crop.front) paintWorldLeaves(context, crop.front, crop.leaf, crop.greens);
  } finally {
    context.restore();
  }
}

const pictures = new Map<number, string>();
const wholePlantPortraits = new Set([0, 3, 22]);
const portraitScales: Partial<Record<number, number>> = {
  8: 1.24, 10: 1.42, 11: 1.12, 12: 1.15, 17: 1.25, 18: 1.24, 19: 1.4, 26: 1.19, 27: 1.04, 28: 1.28, 29: 1.09,
};
const rootPortraitLeaves: readonly Leaf[] = [[0, -7, -8, -14, 2.6], [0, -7, -3, -16, 2.9], [0, -7, 5, -17, 2.8]];

export function cropPicture(id: number): string {
  const cached = pictures.get(id);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 96;
  const context = canvas.getContext('2d')!;
  context.scale(2, 2);
  context.lineCap = 'round';
  context.lineJoin = 'round';

  const crop = worldCrops[id];
  if (crop?.produce) {
    if (wholePlantPortraits.has(id)) {
      context.scale(48 / 56, 48 / 56);
      paintWorldCrop(context, id, 'mature');
    } else {
      const scale = portraitScales[id] ?? 1.55;
      const root = id === 1 || id === 2;
      const angle = id === 5 ? 36 : crop.produce.at[0][3] ?? 0;
      const y = root ? 29 : 24;
      paintShadow(context, 26, 42, 15);
      if (root) {
        context.save();
        context.translate(24, y);
        context.scale(scale, scale);
        paintWorldLeaves(context, rootPortraitLeaves, crop.leaf, crop.greens);
        context.restore();
      }
      paintProduce(context, crop.produce, crop.greens, [[24, y, scale, angle]]);
    }
  }
  const url = canvas.toDataURL();
  pictures.set(id, url);
  return url;
}