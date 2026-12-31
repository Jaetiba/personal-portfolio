import { BLUE, INK, LIME, ORANGE, PINK, YELLOW, classic, curl, gentm, walrus } from "./drawings";
import { io } from "./motion";

/** The big face made of moustaches, copied character for character from the approved design. */
const { sin, floor } = Math;

const ART: Record<string, (f: string) => string> = {quarter:(f)=>`<path d="M0 0H100A100 100 0 0 1 0 100Z" fill="${f}"/>`,half:(f)=>`<path d="M0 100A50 50 0 0 1 100 100ZM0 50A50 50 0 0 1 100 50Z" fill="${f}"/>`,dot:(f)=>`<circle cx="50" cy="50" r="31" fill="${f}"/>`,stripes:(f)=>`<path d="M0 12.500H100M0 37.500H100M0 62.500H100M0 87.500H100" stroke="${f}" stroke-width="12.500"/>`,classic:(f)=>`<g transform="translate(50 50)">${classic(2.35,f)}</g>`,curl:(f)=>`<g transform="translate(50 54)">${curl(f,.78,11)}</g>`,gent:(f)=>`<g transform="translate(50 52)">${gentm(f,1.05)}</g>`,walrus:(f)=>`<g transform="translate(50 50)">${walrus(f,.78)}</g>`,bow:(f)=>`<path d="M50 50L18 30V70ZM50 50L82 30V70Z" fill="${f}" stroke="${f}" stroke-width="8" stroke-linejoin="round"/>`};
const TILES: [number, number, string, string, string][] = [[0,0,ORANGE,YELLOW,'quarter'],[1,0,INK,PINK,'curl'],[2,0,YELLOW,INK,'walrus'],[3,0,'#fff',BLUE,'half'],[4,0,PINK,INK,'classic'],[5,0,BLUE,'#fff','bow'],[0,1,BLUE,YELLOW,'gent'],[5,1,YELLOW,ORANGE,'dot'],[0,2,YELLOW,ORANGE,'half'],[5,2,INK,LIME,'curl'],[0,3,'#fff',INK,'stripes'],[5,3,PINK,BLUE,'walrus'],[0,4,INK,ORANGE,'classic'],[1,4,PINK,BLUE,'quarter'],[2,4,BLUE,'#fff','gent'],[3,4,ORANGE,PINK,'curl'],[4,4,YELLOW,INK,'walrus'],[5,4,'#fff',ORANGE,'quarter']];;

export const FACE = `<svg viewBox="0 0 600 500" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"><rect width="600" height="500" fill="${BLUE}"/>${TILES.map(([x,y,b,f,k])=>`<g transform="translate(${x*100} ${y*100})"><rect width="100.500" height="100.500" fill="${b}"/><g data-t="${k}">${ART[k](f)}</g></g>`).join('')}<rect x="100" y="100" width="400" height="300" fill="${ORANGE}"/><path d="M100 400V300A200 200 0 0 1 500 300V400Z" fill="${LIME}"/><g data-e>${[224,376].map(x=>`<circle cx="${x}" cy="215" r="58" fill="#fff"/>`).join('')}<g data-pp>${[224,376].map(x=>`<circle cx="${x}" cy="215" r="29" fill="${INK}"/><circle cx="${x+10}" cy="204" r="8" fill="#fff"/>`).join('')}</g></g><g transform="translate(300 330)"><g data-big>${classic(14)}</g></g></svg>`;

/** The turn of one tile. Shapes turn a quarter every nine seconds; moustaches wiggle, and more so on hover (h, 0 to 1). */
function tile(kind: string, i: number, t: number, h: number) {
  const u=t*.55+i*2.39,ph=u%9,r=/quarter|half|stripes|dot/.test(kind)?90*(floor(u/9)%4+io(ph/1.1)):(ph<1.4?sin(ph*13)*13*(1-ph/1.4):0)+h*sin(t*10+i)*9;
  return `rotate(${r} 50 50)`;
}

/** Every transform in the face at t seconds. `look` is where the eyes point, each way from -1 to 1. */
export function poseFace(t: number, h: number, look: number[]) {
  const blink = t % 4.7 < 0.14 ? 0.08 : 1;
  return {
    tiles: TILES.map(([, , , , kind], i) => tile(kind, i, t, h)),
    pupils: `translate(${look[0] * 24} ${look[1] * 24})`,
    eyes: `translate(0 ${215 * (1 - blink)}) scale(1 ${blink})`,
    moustache: `rotate(${sin(t * 1.7) * 1.6 + h * sin(t * 9) * 4}) scale(${1 + h * 0.05} ${1 + sin(t * 3.4) * 0.018 + h * 0.06})`,
  };
}
