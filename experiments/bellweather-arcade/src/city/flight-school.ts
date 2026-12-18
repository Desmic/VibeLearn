import * as T from 'three';

// Study 34. The wing section is shared by the wind catchers, the launch
// terrace and a student's suit. All marks live on the folds in world space.
type Point = [number, number, number];
const mix = (a: Point, b: Point, t: number): Point =>
  [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t];

function paint() {
  const xyz: number[] = [], rgb: number[] = [];
  const tint = new T.Color();
  function face(hex: number, a: Point, b: Point, c: Point, d?: Point) {
    tint.setHex(hex);
    for (const p of d ? [a,b,c,a,c,d] : [a,b,c]) {
      xyz.push(...p); rgb.push(tint.r,tint.g,tint.b);
    }
  }
  function batch(name: string, light = false) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.computeVertexNormals();
    const ink = { vertexColors:true, side:T.DoubleSide };
    const mesh = new T.Mesh(geo, light ? new T.MeshBasicMaterial(ink) :
      new T.MeshStandardMaterial({...ink, roughness:.79}));
    mesh.name = name;
    return mesh;
  }
  return {face,batch};
}

export function buildFlightSchool(scene: T.Scene) {
  const school = new T.Group();
  school.name = 'Flight school';
  school.position.set(36,-4,-88);
  school.rotation.y = -.37;
  scene.add(school);
  const stone = paint(), sun = paint(), {face} = stone;
  const ink = 0x1b2047, slate = 0x394278, coral = 0xff3923, paper = 0xffedbf;
  // A deep central fold carries the classrooms. Its open side gathers
  // reflected light from the lake. Narrow ledges double as takeoff lips.
  function loft(left: number, right: number, floor: number, rise: number, depth: number, tier: number) {
    const length = right-left, bays = 18, z = -tier*2;
    function rib(i: number) {
      const u = i/bays, swell = 4*u*(1-u), x = left+u*length;
      const h = floor+1.35+rise*u+1.7*swell;
      const lip: Point = [x,h,z+depth*swell];
      const ridge: Point = [x,h+1.7*swell,z-depth*swell*.14];
      const eave: Point = [x,h-(.45+3.8*(1-u))*swell,z+depth*swell*.69];
      const back: Point = [x,h-.85*swell,z-depth*swell];
      return {lip,ridge,eave,back};
    }
    for (let i=0; i<bays; i++) {
      const a = rib(i), b = rib(i+1);
      face(i%5===2 ? 0xff6c3a : 0xff4b26,a.lip,b.lip,b.ridge,a.ridge);
      face(0xb31b39,a.ridge,b.ridge,b.back,a.back);
      face(i<6 ? ink : 0x57244e,a.back,b.back,b.eave,a.eave);
      face(i>13 ? 0xa81538 : i%4===2 ? 0xec1f25 : coral,a.eave,b.eave,b.lip,a.lip);
      // A sun-catching edge and broken, tapered strokes inset on each panel.
      const mark = (t: number, r: number): Point => {
        const p = mix(mix(a.eave,a.lip,r),mix(b.eave,b.lip,r),t);
        p[2] += .035;
        return p;
      };
      face(i%6 ? 0xff975b : paper,mark(0,.93),mark(1,.94),mark(1,1),mark(0,1));
      if (i>0 && i<bays-1) {
        const k = ((i*7+tier*3)%11)/14;
        face(i%3 ? 0xff7841 : 0x9a183d,mark(.03,k),mark(.98,k+.22),mark(.38,k+.18));
        face(0xcf122d,mark(.25,.05),mark(.97,.28),mark(.92,.12));
      }
    }

    const base = left+length*.30, end = left+length*.61, glass = z+depth*.48;
    const low = (u: number): Point => [base+(end-base)*u,floor,glass];
    const high = (u: number): Point => {
      const tip = rib(6+u*7).eave;
      return [tip[0],tip[1]+.34,glass];
    };
    const l = low(0), r = low(1), cap = high(1);
    const heel: Point = [base-3,floor-4,z-3], corner: Point = [end-3,floor-2,z-4];
    face(slate,l,r,corner,heel);
    face(ink,l,heel,rib(5).back,high(0));
    face(0x69244a,r,cap,rib(13).back,corner);
    face(ink,heel,corner,rib(13).back,rib(5).back);
    face(ink,l,r,[end+2,floor+.08,glass+2],[base-4,floor+.08,glass+2]);
    face(0xfbb060,[base-4,floor+.08,glass+2],[end+2,floor+.08,glass+2],
      [end+.8,floor-.3,glass+1],[base-3,floor-.3,glass+1]);
    for (let i=0; i<7; i++) {
      const u = i/7, v = (i+1)/7;
      sun.face(i%3===1 ? 0xffca61 : 0xffac4a,low(u),low(v),high(v),high(u));
      const post = (p: Point, offset = .105): Point => [p[0],p[1],p[2]+offset];
      const glint = (s: number, t: number) => post(mix(low(s),high(s),t),.055);
      sun.face(paper,glint(u,.3),glint(v,.77),glint(v,.55));
      face(ink,post(low(u)),post(low(u+.011)),post(high(u+.011)),post(high(u)));
    }
    // The line of pupils balancing with arms out reads against the warm panes.
    for (const i of [1,2,4,5]) {
      const x = base+.15*i*(end-base), h = i===4 ? 1.64 : 1.25;
      const p = (dx: number, dy: number): Point => [x+dx,floor+dy*h,glass+.73];
      face(ink,p(-.22,.05),p(.19,.05),p(.12,.79),p(-.17,.79));
      face(ink,p(-.14,.81),p(.12,.79),p(.12,.96),p(-.11,1));
      face(ink,p(-.61,i%2 ? .54 : .89),p(-.09,.61),p(.62,i%2 ? .88 : .5),p(0,.79));
    }
  }
  loft(-22,18,4,4.1,9,0);
  loft(-15,21,10,6,7,1);
  loft(-9,23,17.65,7.6,5,2);
  // A folded keel, bright on the lake side and indigo in the lee.
  function shell(points: Point[], crown: Point, keel: Point, base = false) {
    points.forEach((p,i) => {
      const q = points[(i+1)%points.length];
      face(base ? (i%2 ? 0xf9be82 : paper) : (i%2 ? ink : slate),p,q,crown);
      face([slate,ink,0x783550,0x435995][i%4],q,p,keel);
      if (!base) return;
      // Wrap the prow in a second turned-back fold. The thin sun slit
      // runs around the outside so it reads from the departing skiff.
      const edge = (u: number, t: number, flare: number): Point => {
        const v = mix(mix(p,q,u),keel,t);
        return [v[0]+(v[0]+6)*flare,v[1],v[2]+v[2]*flare];
      };
      face(ink,p,q,edge(1,.18,.12),edge(0,.18,.12));
      face(0x506fa3,edge(0,.18,.12),edge(1,.18,.12),edge(.75,.53,.075),edge(.19,.42,.03));
      face(0x26305f,edge(.19,.42,.03),edge(.75,.53,.075),keel);
      sun.face(0xffb75e,edge(.11,.105,.09),edge(.92,.07,.065),edge(.93,.095,.08),edge(.07,.13,.106));
      for (let j=0; j<5; j++) {
        const u = .2+j*.095;
        face(0x202654,edge(u,.21,.15),edge(u+.034,.21,.15),edge(u+.13,.28+j*.035,.15));
      }
    });
  }
  shell([[-25,4,3],[-13,1,10],[2,1,9],[16,4,7],[7,2,-7],[-12,2,-10]],[-6,3,1],[-8,-12,-2],true);
  shell([[-11,7,-1],[-4,8,3],[5,12,-3],[1,10,-9],[-9,10,-7]],[-1,19,-5],[-5,-6,0]);
  // Wind-pruned sun trees follow the same sweeping profile.
  for (const [x,y,z,size] of [[-17,2,6,1],[-11,2,8,.68],[7,2,7,.46]]){
    const pt = (u:number,v:number,w=0): Point => [x+u*size,y+v*size,z+w*size];
    face(ink,pt(-1,-1),pt(0,-1),pt(2,5),pt(.8,4));
    face(ink,pt(0,2),pt(.4,2),pt(-3,5));
    for (const [u,v,w] of [[-3,5,-1],[1,6,0],[4,5,.5],[0,4.6,1]]) {
      const a = pt(u-3,v,w), b = pt(u+3,v+.6,w), c = pt(u,v+1.36,w);
      const d = pt(u-.7,v+.3,w+1.9), e = pt(u-.7,v-.85,w);
      face(0xff5933,a,c,d); face(0xf51d40,c,d,b);
      face(0x8a1845,a,d,e); face(0xbf1a48,d,b,e);
      face(0x9a2155,a,b,c); face(ink,a,b,e);
    }
  }
  const galleries = sun.batch('Sun galleries',true);
  school.add(stone.batch('Three wind catchers'),galleries);

  // A pupil launches, banks over the grove and glides back to the same lip.
  // Both halves of the suit open on the climb and tuck for the return.
  const fold = paint();
  fold.face(paper,[0,0,1.45],[1.75,.55,-.75],[.35,.17,-.41]);
  fold.face(coral,[0,0,1.45],[.35,.17,-.41],[0,-.23,-.78]);
  fold.face(ink,[0,-.23,-.78],[.35,.17,-.41],[1.75,.55,-.75]);
  const student = new T.Group(), right = fold.batch('Sun wing'), left = right.clone();
  student.name = 'Flight lesson';
  left.scale.x = -1;
  student.add(left,right); school.add(student);
  const circuit = new T.CatmullRomCurve3([
    [4,12.8,6],[14,12.5,10],[24,15,12],[20,19,17],[3,16,22],
    [-15,13,20],[-20,11,13],[-14,11.6,8],[-4,12,6],
  ].map(p => new T.Vector3(...p)),true);
  const ahead = new T.Vector3(), direction = new T.Vector3();
  let time = 0, spread = 1;
  function tick(dt: number, reduced: boolean, active: boolean, dim = 0, drain = 0) {
    // Power falls across the whole city as the voices go. The daylight on
    // the shell follows the scene sun separately from the inner galleries.
    galleries.material.color.setRGB(1-.78*drain,1-.48*drain,1).multiplyScalar(1-.8*dim);
    spread = T.MathUtils.clamp(spread+(active ? dt : -dt)*1.4,0,1);
    student.visible = spread > 0 && !reduced;
    student.scale.setScalar(T.MathUtils.smoothstep(spread,0,1));
    if (!student.visible) return;
    time = (time+dt)%19;
    const u = time/19;
    circuit.getPointAt(u,student.position);
    circuit.getTangentAt(u,direction);
    circuit.getTangentAt((u+.025)%1,ahead);
    const bank = T.MathUtils.clamp(direction.z*ahead.x-direction.x*ahead.z,-.76,.76);
    student.rotation.set(-Math.asin(T.MathUtils.clamp(direction.y,-1,1)),Math.atan2(direction.x,direction.z),-bank,'YXZ');
    right.rotation.z = .19*Math.sin(u*Math.PI*4)+.36*Math.max(0,-direction.y);
    left.rotation.z = -right.rotation.z;
  }
  tick(0,false,true);
  return {tick};
}
