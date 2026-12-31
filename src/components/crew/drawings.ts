/**
 * The Moustache Crew's colours, moustaches and bodies, copied character for character from the approved design. Each one
 * is a string of SVG drawn standing on (0, 0) and facing right. The parts marked data-* are posed by the Rig in rig.ts.
 */
export const INK='#1E1E1E',LIME='#CFF35B',BLUE='#3F6FF2',ORANGE='#F2602C',PINK='#F39AC0',YELLOW='#F9CF45',GOLD='#E0AC1F',WOOD='#B97A3C',DARKWOOD='#8F5A28',CRUST='#DC8F3F',CREAM='#F8DFB0',STONE='#EFEEEB',GREY='#C9C7C0',CLOTH='#DEDBD3';
const CLASSIC='M63.5 50C60.5 50 59 45.5 54.5 45.5C50 45.5 50 48.5 50 48.5C50 48.5 50 45.5 45.5 45.5C41 45.5 39.5 50 36.5 50C35 50 33.5 48.5 33.5 48.5C33.5 48.5 35 56 41 56C48.5 56 50 51.5 50 51.5C50 51.5 51.5 56 59 56C65 56 66.5 48.5 66.5 48.5C66.5 48.5 65 50 63.5 50Z';
const WALRUS='M0 -9C-12 -20 -44 -18 -52 16C-34 9 -14 11 0 7C14 11 34 9 52 16C44 -18 12 -20 0 -9Z';
const GENTM='M0 -5C5 -12 15 -11 22 -5C28 0 34 -4 38 -14C41 1 31 11 18 10C10 9 4 6 0 2Z';
const CURL='M0 0C10 12 32 14 46 2C57 -8 50 -23 39 -20C31 -17 33 -7 40 -8';
const TANK='M0 -236C62 -236 100 -206 100 -160C100 -112 62 -84 54 -44C52 -32 44 -28 34 -28H-34C-44 -28 -52 -32 -54 -44C-62 -84 -100 -112 -100 -160C-100 -206 -62 -236 0 -236Z';

export type Kind = "doherty" | "monty" | "chef" | "tank" | "pip";
export type Side = "L" | "R";

export const classic=(s: number, f = INK)=>`<path d="${CLASSIC}" transform="scale(${s}) translate(-50 -50.75)" fill="${f}"/>`;
const pair=(d: string, a: string)=>`<g ${a}><path d="${d}"/><path d="${d}" transform="scale(-1 1)"/></g>`;
export const curl=(f=INK,s=1,w=9)=>pair(CURL,`transform="scale(${s})" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
export const gentm=(f=INK,s=1)=>pair(GENTM,`transform="scale(${s})" fill="${f}"`);
export const walrus=(f=INK,s=1)=>`<path d="${WALRUS}" transform="scale(${s})" fill="${f}"/>`;

const { sin, cos, PI } = Math;

const leg=(x: number, y: number, h: number)=>`<g transform="translate(${x} ${y})"><g data-leg><path d="M0 -8V${h}" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M-7 ${-y}v-7a7 7 0 0 1 7-7h8a12 12 0 0 1 12 12v2Z" fill="${INK}"/></g></g>`;
const two=(g: number, r: number, ry: number, f: string)=>`<ellipse cx="${-g}" rx="${r}" ry="${ry}" fill="${f}"/><ellipse cx="${g}" rx="${r}" ry="${ry}" fill="${f}"/>`;
const eyes=(x: number, y: number, g: number, r: number)=>`<g transform="translate(${x} ${y})"><g data-eye>${two(g,r,r*1.15,'#fff')}</g><g data-pup data-r="${r*.56}">${two(g,r*.56,r*.56,INK)}</g></g>`;
const mouth=(x: number, y: number, s: number)=>`<g transform="translate(${x} ${y})"><g data-oh><ellipse rx="${11*s}" ry="${14*s}" fill="${INK}"/><ellipse cy="${7*s}" rx="${6*s}" ry="${5*s}" fill="${ORANGE}"/></g></g>`;
const tache=(x: number, y: number, m: string)=>`<g transform="translate(${x} ${y})"><g data-tache>${m}</g></g>`;
const limb=(k: "L" | "R", c: string, w: number, glove?: number)=>`<g data-arm="${k}"><path fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>${glove?`<circle r="${glove}" fill="#fff"/>`:''}</g>`;
/* Comic surprise: a spiky burst with an exclamation mark, plus flying lines. */
let star='';for(let i=0;i<22;i++){const r=i%2?25:i%4?37:43,a=i/22*2*PI-1.57;star+=(i?'L':'M')+(cos(a)*r).toFixed(1)+' '+(sin(a)*r).toFixed(1)}
const bang=(x: number, y: number, line: string)=>`<g transform="translate(${x} ${y})"><g data-bang><path d="${star}Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-6 -20H6L3.500 5H-3.500Z" fill="${ORANGE}" stroke="${ORANGE}" stroke-width="3" stroke-linejoin="round"/><circle cy="15" r="5" fill="${ORANGE}"/></g></g><g transform="translate(${-x*.9} ${y+6})"><g data-lines stroke="${line}" stroke-width="7" stroke-linecap="round"><path d="M-6 26L-30 20M4 8L-12 -12M22 -4L18 -28"/></g></g>`;
export const HAT=`<path d="M-38 0L-42 -72H42L38 0Z" fill="${INK}"/><path d="M-39.500 -20H39.500L38.500 -3H-38.500Z" fill="${LIME}"/><rect x="-62" y="-6" width="124" height="13" rx="6.500" fill="${INK}"/>`;
const RIBBON='M-112 -150C-74 -108 -34 -98 0 -80C34 -98 74 -108 112 -150';
const plate=(x: number)=>`<rect x="${x<0?-109:96}" y="-24" width="13" height="48" rx="6" fill="${INK}"/><circle cx="${x}" r="36" fill="${INK}"/><circle cx="${x}" r="25" fill="none" stroke="${LIME}" stroke-width="5"/><circle cx="${x}" r="8" fill="${PINK}"/>`;

export const DRAW: Record<Kind, (line: string, id: string) => string> = {
 doherty:(l)=>`${leg(-18,-40,32)}${leg(18,-40,32)}${limb('L',INK,20,12)}<rect data-body x="-54" y="-292" width="108" height="266" rx="54" fill="${LIME}"/><path d="M-55 -168C-40 -176 -20 -176 0 -166C20 -176 40 -176 55 -168V-80A55 55 0 0 1 -55 -80Z" fill="${INK}"/><path d="M-22 -173L4 -92L30 -174C20 -175 12 -172 4 -166C-6 -170 -12 -172 -22 -173Z" fill="#fff"/><path d="M4 -160L-18 -173V-147ZM4 -160L26 -173V-147Z" fill="${ORANGE}" stroke="${ORANGE}" stroke-width="5" stroke-linejoin="round"/>${mouth(6,-187,.65)}${eyes(6,-240,17,12)}${tache(6,-206,classic(2.500))}${limb('R',INK,20,12)}${bang(80,-300,l)}`,
 monty:(l)=>`${leg(-18,-34,26)}${leg(18,-34,26)}${limb('L',BLUE,18)}<rect data-body x="-56" y="-162" width="112" height="140" rx="54" fill="${BLUE}"/>${mouth(8,-44,.75)}${eyes(8,-108,18,12)}<g data-mono><circle cx="26" cy="-108" r="20" fill="none" stroke="${INK}" stroke-width="5"/><path d="M46 -100C55 -88 54 -64 47 -50" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>${tache(8,-66,gentm())}<g transform="translate(0 -148)"><g data-hat>${HAT}</g></g>${limb('R',BLUE,18)}${bang(100,-186,l)}`,
 chef:(l)=>`${leg(-30,-38,30)}${leg(30,-38,30)}${limb('L',ORANGE,24)}<rect data-body x="-88" y="-206" width="176" height="182" rx="84" fill="${ORANGE}"/><path d="M-50 -84H66V-46C66 -34 54 -25 40 -24H-24C-38 -25 -50 -34 -50 -46Z" fill="#fff"/><path d="M-50 -82L-85 -98M66 -82L87 -96" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M-14 -58H30V-44a8 8 0 0 1-8 8H-6a8 8 0 0 1-8-8Z" fill="${CLOTH}"/>${mouth(8,-94,.8)}${eyes(8,-148,20,13)}${tache(8,-114,walrus())}<g data-hat><path d="M-46 -196C-84 -206 -84 -258 -44 -256C-38 -284 28 -288 38 -258C80 -262 82 -206 46 -196Z" fill="#fff"/><path d="M-22 -240V-214M4 -246V-214M28 -240V-214" stroke="${CLOTH}" stroke-width="5" stroke-linecap="round"/><rect x="-48" y="-207" width="96" height="24" rx="6" fill="${CLOTH}"/></g>${limb('R',ORANGE,24)}${bang(100,-244,l)}`,
 tank:(l,id)=>`${leg(-26,-44,36)}${leg(26,-44,36)}<clipPath id="tk${id}"><path d="${TANK}"/></clipPath><path data-body d="${TANK}" fill="${PINK}"/><g clip-path="url(#tk${id})"><path d="M-110 -122C-60 -122 -52 -88 0 -88C52 -88 60 -122 110 -122V-20H-110Z" fill="#fff"/><path d="M-110 -72H110M-110 -47H110" stroke="${INK}" stroke-width="11"/><g data-ribbon fill="none"><path d="${RIBBON}" stroke="${BLUE}" stroke-width="18"/><path d="${RIBBON}" stroke="#fff" stroke-width="4"/></g></g><g transform="translate(0 -60)"><g data-medal><circle r="25" fill="${GOLD}"/><circle r="19" fill="${YELLOW}"/><path d="M0 -12L3.800 -4L12 -3.500L5.800 2.400L7.600 11L0 6.400L-7.600 11L-5.800 2.400L-12 -3.500L-3.800 -4Z" fill="#fff"/></g></g>${mouth(0,-120,.8)}${eyes(0,-186,19,13)}${tache(0,-150,curl())}<g data-bar><path d="M-160 0H160" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>${plate(-138)}${plate(138)}</g>${limb('L',PINK,27)}${limb('R',PINK,27)}${bang(96,-252,l)}`,
 pip:(l)=>`<g data-sack></g>${leg(-14,-26,18)}${leg(14,-26,18)}${limb('R',YELLOW,14)}<rect data-body x="-44" y="-104" width="88" height="88" rx="42" fill="${YELLOW}"/><path d="M-42 -86C-20 -96 30 -96 42 -86L44 -66C28 -60 -24 -60 -44 -66Z" fill="${INK}"/>${eyes(8,-76,14,10)}${tache(8,-44,classic(3))}${bang(58,-126,l)}`};

/** Doherty's head on its own, 108 x 124 from (-54, -292): the same body, eyes and moustache, without the suit. */
export const DOHERTY_HEAD = `<path d="M-54 -168V-238A54 54 0 0 1 54 -238V-168Z" fill="${LIME}"/>${eyes(6, -240, 17, 12)}${tache(6, -206, classic(2.5))}`;

/** Shoulders, and where each hand hangs at rest (x, y, bend). */
export const JOINT: Record<Kind, Partial<Record<Side, number[]>>> = {doherty:{L:[-44,-140],R:[44,-140]},monty:{L:[-46,-74],R:[46,-74]},chef:{L:[-74,-104],R:[74,-104]},tank:{L:[-84,-166],R:[84,-166]},pip:{R:[36,-32]}};
export const REST: Record<Kind, Partial<Record<Side, number[]>>> = {doherty:{L:[-66,-84,14],R:[66,-84,-14]},monty:{L:[-72,-40,8],R:[72,-40,-8]},chef:{L:[-104,-58,10],R:[104,-58,-10]},tank:{L:[-104,-104,30],R:[104,-104,-30]},pip:{R:[52,-16,0]}};
