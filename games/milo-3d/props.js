import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const { PI, sin, cos, sqrt, abs, max } = Math
const tau = 2 * PI
const vector = (x, y, z) => new THREE.Vector3(x, y, z)
const fabrics = [
  ['#f32d46', '#ba1434', '#ff6870'],
  ['#07c9bb', '#008e91', '#5ffcef'],
  ['#9a51ec', '#6d2fc1', '#df92ff'],
]
const cream = '#fff2dc', slate = '#83859b', ink = '#28263c'
const felt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .84 })
const lacquer = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .29, metalness: .09 })
const sparkle = new THREE.MeshBasicMaterial({ vertexColors: true })

// Each independently moving part shares one geometry across all of its copies.
// Batching by finish keeps the knitted cap and all its trim in one draw call.
const parts = new Map()
function part(parent, key, x, y, z, make, finish = felt) {
  if (!parts.has(key)) {
    const batch = new Batch()
    make(batch)
    const geometry = new THREE.BufferGeometry()
    for (const field of ['position', 'normal', 'color']) {
      geometry.setAttribute(field, new THREE.Float32BufferAttribute(batch[field], 3))
    }
    geometry.setIndex(batch.index)
    parts.set(key, geometry)
  }
  const mesh = new THREE.Mesh(parts.get(key), finish)
  mesh.position.set(x, y, z)
  mesh.castShadow = mesh.receiveShadow = finish !== sparkle
  parent.add(mesh)
  return mesh
}
class Batch {
  position = []
  normal = []
  color = []
  index = []
  add(geo, color, x = 0, y = 0, z = 0, rz = 0, ry = 0, rx = 0) {
    if (rx) geo.rotateX(rx)
    if (rz) geo.rotateZ(rz)
    if (ry) geo.rotateY(ry)
    geo.translate(x, y, z)
    const { position, normal } = geo.attributes
    const start = this.position.length / 3
    const c = new THREE.Color(color)
    for (let i = 0; i < position.count; ++i) this.color.push(c.r, c.g, c.b)
    this.position.push(...position.array)
    this.normal.push(...normal.array)
    if (geo.index) for (const i of geo.index.array) this.index.push(start + i)
    else for (let i = 0; i < position.count; ++i) this.index.push(start + i)
  }
  oval(col, x, y, z, sx, sy = sx, sz = sx, rz = 0, ry = 0, rx = 0, detail = 12) {
    const geo = new THREE.SphereGeometry(1, detail, Math.ceil(detail * .66))
    this.add(geo.scale(sx, sy, sz), col, x, y, z, rz, ry, rx)
  }
  line(col, points, radius, count = 12) {
    const path = new THREE.CatmullRomCurve3(points.map(p => vector(...p)))
    this.add(new THREE.TubeGeometry(path, count, radius, 7, false), col)
  }
  // Surface of adjacent rings. The two end rows of each strip are independent
  // so hue may change abruptly along a stripe without breaking its contour.
  strip(col, around, rows, surface) {
    const start = this.position.length / 3
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= around; i++) {
        const [p, n, c = col] = surface(i / around, j / rows)
        const color = new THREE.Color(c)
        this.color.push(color.r, color.g, color.b)
        this.position.push(p.x, p.y, p.z)
        this.normal.push(n.x, n.y, n.z)
        if (i && j) {
          const k = start + j * (around + 1) + i
          const a = k - around - 2
          this.index.push(a, a + 1, k, a, k, k - 1)
        }
      }
    }
  }
}

// A raccoon's mask is part of its fur. Following the curved head all the way
// round to the temples keeps the expression recognizable in profile.
function sculptHead(b) {
  const bands = [cream, ink, cream, slate]
  const bounds = angle => {
    const d = abs(angle)
    const mask = Math.exp(-(((Math.hypot(d, .14) - .56) / .68) ** 2))
    const bridge = Math.exp(-((d / .22) ** 2))
    const fade = THREE.MathUtils.smoothstep(d, 1.2, 1.86)
    const top = THREE.MathUtils.lerp(-.16 + .51 * mask - bridge * .13, -.35, fade)
    const bottom = THREE.MathUtils.lerp(-.37 - .18 * mask + bridge * .26, -.35, fade)
    return [-1, bottom, top, top + (.09 + .07 * mask) * (1 - fade), 1]
  }
  for (let band = 0; band < bands.length; band++) {
    b.strip(bands[band], 48, [6, 6, 2, 7][band], (u, v) => {
      const a = tau * (u - .5), edge = bounds(a)
      const h = THREE.MathUtils.lerp(edge[band], edge[band + 1], v)
      const r = sqrt(max(0, 1 - h * h)), width = .87 * (1 - .18 * h)
      const p = vector(width * r * sin(a), .663 * h, .692 * r * cos(a))
      const n = vector(r * sin(a) / width, (h + .157 * r * r * sin(a) ** 2 / width) / .663, r * cos(a) / .692).normalize()
      return [p, n]
    })
  }
  for (const s of [-1, 1]) {
    // Rounded fur-lined ears sit just outside the rim of the cap.
    b.oval(slate, s * .657, .387, -.03, .235, .284, .164, -s * .58, s * .46)
    b.oval(cream, s * .691, .416, .045, .21, .25, .122, -s * .58, s * .46)
    b.oval(ink, s * .706, .434, .085, .16, .19, .117, -s * .58, s * .46)
    b.oval('#935969', s * .698, .416, .151, .103, .128, .083, -s * .58, s * .46)
    // A pink flush and the light ridge over each eye.
    b.oval('#ed978a', s * .563, -.282, .483, .089, .039, .029, -.14 * s, .6 * s)
    b.oval(cream, s * .348, .249, .586, .147, .045, .046, .148 * s, .33 * s, -.32)
  }

  b.oval(cream, 0, -.19, .598, .338, .228, .235, 0, 0, 0, 22)
  b.oval(ink, 0, -.092, .828, .125, .082, .078)
  b.oval('#a09aa5', -.04, -.06, .89, .032, .015, .01, .18)
  b.line(ink, [[0, -.135, .849], [0, -.193, .834], [.008, -.22, .834]], .013)
  b.line(ink, [[-.104, -.205, .819], [-.06, -.239, .829], [.007, -.219, .834], [.084, -.244, .822], [.165, -.178, .8]], .015)
  for (const s of [-1, 1]) {
    b.oval('#b68476', s * .2, -.142, .783, .014)
    b.oval('#b68476', s * .238, -.19, .76, .014)
  }
}

function hat(b, type) {
  const [wool, hem, highlight] = fabrics[type]
  b.oval(wool, 0, .134, -.03, .604, .418, .534, 0, 0, 0, 26)
  // Wide rolled brim with modeled ribs and a contrast stitch.
  b.oval(hem, 0, -.011, 0, .689, .153, .595, 0, 0, 0, 16)
  b.strip(wool, 128, 7, (u, v) => {
    const a = u * tau + v * .039, rib = u * 32 * tau
    const roll = (v - .5) * PI
    const r = .572 + .14 * cos(roll) + .008 * cos(rib)
    const p = vector(r * sin(a), .146 * sin(roll), r * .886 * cos(a))
    const n = vector(sin(a + .41 * sin(rib)) * cos(roll), sin(roll), cos(a + .41 * sin(rib)) * cos(roll)).normalize()
    return [p, n, cos(rib) > .9 ? highlight : wool]
  })
  for (let row = 0; row < 2; ++row) {
    const tube = new THREE.TorusGeometry(.57 - row * .018, row ? .011 : .023, 5, 40)
    tube.rotateX(PI / 2).scale(1, 1, .88)
    b.add(tube, row ? highlight : cream, 0, .285 + row * .05, -.025)
  }
  // Snow stitches along the crown, visible from the gameplay camera.
  for (let i = 0; i < 15; i++) {
    const a = i * tau / 15
    b.add(new THREE.OctahedronGeometry(.045).scale(.82, 1.48, .58),
      cream, .451 * sin(a), .409, .399 * cos(a) - .03, 0, a, -.847)
  }
  if (type === 2) {
    b.oval('#ffbd37', 0, .002, .647, .105, .107, .033)
    b.oval('#fff8ad', 0, .002, .671, .07, .071, .023)
  }
}

function torso(b) {
  for (let i = 0; i < 7; ++i) {
    b.strip(i % 2 ? cream : ink, 20, 3, (u, v) => {
      const a = u * tau, h = (i + v) * 2 / 7 - 1, r = sqrt(max(0, 1 - h * h))
      const p = vector(.46 * r * sin(a), .482 * h, .432 * r * cos(a))
      return [p, p.clone().normalize()]
    })
  }
}

function tail(b) {
  const path = new THREE.CatmullRomCurve3([
    vector(0, 0, 0), vector(-.22, -.034, -.392), vector(-.64, .056, -.625),
    vector(-1.029, .331, -.58), vector(-1.168, .678, -.426), vector(-1.061, .87, -.283),
  ])
  const steps = 30
  const { normals, binormals, tangents } = path.computeFrenetFrames(steps, false)
  const radius = t => .13 + .166 * sin(t * PI * .83)
  for (let i = 0; i < 6; ++i) {
    b.strip(i % 2 ? ink : slate, 14, 5, (u, v) => {
      const k = i * 5 + Math.round(v * 5)
      const r = radius(k / steps)
      const n = normals[k].clone().multiplyScalar(cos(tau * u)).addScaledVector(binormals[k], sin(tau * u))
      const p = path.getPointAt(k / steps).addScaledVector(n, r)
      return [p, n.addScaledVector(tangents[k], -.21 * cos(PI * .83 * k / steps)).normalize()]
    })
  }
  const tip = path.getPoint(1)
  b.oval(ink, tip.x, tip.y, tip.z, radius(1))
}

export function createBandit(type = 0) {
  const root = new THREE.Group()
  const actor = new THREE.Group()
  root.add(actor)
  const body = part(actor, 'shirt', 0, .689, 0, torso)
  const brush = part(body, 'tail', 0, -.17, -.211, tail)
  const head = part(body, 'head', 0, .858, .035, sculptHead)
  const cap = part(head, 'hat' + type, 0, .525, -.008, b => hat(b, type))
  const pom = part(cap, 'pompom', -.09, .573, -.056, b => {
    b.oval(cream, 0, 0, 0, .21)
    for (let i = 0; i < 8; i++) {
      const a = i * tau / 8
      b.oval(cream, .142 * sin(a), .142 * cos(a), .035, .078, .078, .098, 0, 0, 0, 7)
    }
  })
  const limbs = [-1, 1].map(s => {
    const eye = part(head, 'eye', .325 * s, -.03, .628, b => {
      b.oval(cream, 0, 0, -.026, .176, .194, .098, 0, 0, 0, 15)
      b.oval('#814134', 0, -.008, -.003, .159, .179, .108, 0, 0, 0, 15)
      b.oval('#140d20', 0, .019, .012, .148, .154, .112, 0, 0, 0, 15)
    }, lacquer)
    part(eye, 'eye gloss', 0, 0, 0, b => {
      b.oval('#fffdf3', -.053, .082, .109, .046, .045, .021, 0, 0, 0, 10)
      b.oval('#fff1d4', .061, -.043, .107, .02, .02, .016, 0, 0, 0, 8)
    }, sparkle)
    eye.rotation.y = s * .38
    const dazed = part(head, 'cross', .325 * s, -.03, .65, b => {
      for (const sign of [-1, 1]) b.oval('#ffdf6b', 0, 0, 0, .028, .142, .028, sign * PI / 4)
    })
    dazed.rotation.y = eye.rotation.y
    const foot = part(body, 'boot', s * .224, -.278, 0, b => {
      b.oval(slate, 0, -.077, 0, .138, .203, .144)
      b.oval(ink, 0, -.264, .067, .174, .141, .226)
    })
    const arm = part(body, 'arm' + type, s * .398, .118, .115, b => {
      b.oval(slate, 0, -.16, 0, .135, .246, .14)
      b.oval(fabrics[type][0], 0, -.294, 0, .143, .071, .146)
      b.oval(ink, 0, -.417, 0, .155, .165, .159)
      b.oval(ink, 0, -.392, .116, .081, .109, .083, 0, 0, .22)
    })
    return { s, eye, dazed, foot, arm }
  })
  let stride = 0
  const phase = Math.random() * tau
  function update(t, dt, { moving = false, carrying = false, stun = false, out = 0, peek = false } = {}) {
    const time = t + phase
    const run = moving && !stun && !out
    stride += dt * (type === 1 ? 15 : 12)
    const swing = run ? sin(stride) : 0
    const blink = 1 - .94 * max(0, cos(time * 1.84)) ** 268
    actor.position.y = 2.52 * sin(out * PI)
    actor.rotation.x = -out * tau
    actor.rotation.y = out * PI
    actor.rotation.z = .55 * out
    actor.scale.setScalar(1 - .995 * out ** 2)
    actor.scale.y *= 1.035
    body.position.y = .689 + (run ? .092 * swing ** 2 : .018 * sin(time * 3.9))
    body.rotation.z = .045 * swing
    body.rotation.y = swing * .108
    brush.rotation.z = -.18 * sin(time * 3.4) - .15 * swing
    brush.rotation.y = .29 * sin(time * 2.7)
    head.rotation.x = (peek ? -.024 : -.283) + .027 * cos(time * 3.9) - .04 * swing
    head.rotation.y = peek ? .26 * sin(time * 1.36) : .04 * sin(time * 2)
    head.rotation.z = stun ? .24 * sin(t * 22) : .056 * sin(time * 2) + (peek ? -.106 : 0)
    cap.rotation.z = -.085 + (stun ? .28 : 0) + .05 * swing
    pom.position.x = -.08 + .08 * sin(time * 3.6) - .091 * swing
    pom.position.y = .58 + abs(swing) * .045
    for (const { s, eye, dazed, arm, foot } of limbs) {
      dazed.visible = !!(stun || out)
      eye.visible = !dazed.visible
      eye.scale.y = blink
      foot.rotation.x = -.69 * s * swing
      foot.position.y = run ? -.278 + .095 * max(0, s * cos(stride)) : .407 - body.position.y
      arm.rotation.x = peek ? -1.7 : carrying ? -2.43 : -.39 + .74 * s * swing
      arm.rotation.z = s * (peek ? .62 : carrying ? .69 : .3 + .1 * sin(time * 4))
    }
  }
  update(0, 0)
  return { root, update }
}

const gold = '#ffbf2e'
const gleam = '#fff19a'
function parcel(b, type) {
  const [paper, shade, spot] = fabrics[type]
  b.add(new RoundedBoxGeometry(.956, .737, .956, 2, .058), paper, 0, .3685, 0)
  b.add(new RoundedBoxGeometry(.964, .064, .964, 1, .025), shade, 0, .726, 0)
  b.add(new RoundedBoxGeometry(1, .266, 1, 2, .055), paper, 0, .867, 0)

  for (let i = 0; i < 4; ++i) {
    const a = PI * i / 2
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const x = s * (j === 1 ? .212 : .341)
        b.add(new THREE.OctahedronGeometry(j === 1 ? .046 : .035).scale(.85, 1.23, .13), spot,
          x * cos(a) + .479 * sin(a), .154 + j * .197, .479 * cos(a) - x * sin(a), 0, a)
      }
    }
  }
}
function loop(b, points, side, width, rows) {
  const path = new THREE.CatmullRomCurve3(points.map(p => vector(...p)))
  b.strip(gold, 12, rows, (u, v) => {
    const p = path.getPointAt(v), tangent = path.getTangentAt(v)
    const across = side.clone().addScaledVector(tangent, -side.dot(tangent)).normalize()
    const up = tangent.clone().cross(across)
    const sa = sin(u * tau), ca = cos(u * tau)
    const w = width * (.68 + .32 * sin(v * PI))
    p.addScaledVector(across, w * ca).addScaledVector(up, .021 * sa)
    const n = across.multiplyScalar(ca * .021).addScaledVector(up, sa * w).normalize()
    const col = abs(ca) > .8 ? gleam : abs(ca) > .46 ? '#ffd037' : gold
    return [p, n, col]
  })
}
function bow(b) {
  for (const angle of [0, PI / 2]) {
    b.add(new RoundedBoxGeometry(.185, .739, .977, 1, .017), gold, 0, .37, 0, 0, angle)
    b.add(new RoundedBoxGeometry(.19, angle ? .288 : .282, 1.023, 1, .021), gold, 0, .868, 0, 0, angle)
  }
  for (const s of [-1, 1]) {
    loop(b, [
      [0, 1.068, 0], [.187 * s, 1.271, -.062 * s], [.366 * s, 1.31, -.126 * s],
      [.457 * s, 1.194, -.142 * s], [.382 * s, 1.087, -.108 * s],
      [.201 * s, 1.042, -.06 * s], [0, 1.07, 0],
    ], vector(.325, 0, 1), .117, 24)
    loop(b, [
      [0, 1.073, 0], [.116 * s, 1.127, .128 * s], [.202 * s, 1.043, .288 * s],
      [.284 * s, 1.015, .444 * s], [.314 * s, .977, .516 * s], [.356 * s, .821, .58 * s],
    ], vector(1, 0, -.53), .089, 17)
  }
  b.add(new RoundedBoxGeometry(.183, .164, .215, 2, .061), gold, 0, 1.126, 0, -.17, .26)
}
export function createGift(type = 0) {
  const root = new THREE.Group()
  part(root, 'box' + type, 0, 0, 0, b => parcel(b, type))
  part(root, 'bow', 0, 0, 0, bow, lacquer)
  return root
}

export function createFish() {
  const root = new THREE.Group()
  part(root, 'fish', 0, 0, 0, b => {
    b.oval('#ff9227', .07, .16, 0, .16, .132, .051, -.42)
    b.oval('#ff9227', -.32, 0, 0, .098, .08, .066)
    for (const s of [-1, 1]) {
      b.oval('#ffac1e', -.398, .073 * s, 0, .078, .151, .066, .54 * s)
    }
    b.oval(gold, .103, 0, 0, .397, .253, .19, 0, 0, 0, 20)
    for (const s of [-1, 1]) {
      b.oval('#ff932a', -.065, -.038, .166 * s, .111, .068, .034, .36, -.215 * s)
      b.oval(gleam, .271, .036, .161 * s, .081, .083, .032, 0, .19 * s)
      b.oval('#632438', .279, .036, .177 * s, .061, .064, .032)
      b.oval(cream, .264, .062, .206 * s, .019, .018, .01)
    }
  }, lacquer)
  return root
}

export function createYarn() {
  const root = new THREE.Group()
  part(root, 'yarn', 0, 0, 0, b => {
    b.oval('#b8214e', 0, 0, 0, .399, .399, .399, 0, 0, 0, 17)
    // Successive bands of cotton follow small circles of the sphere. Later
    // bundles lie slightly higher so a complete strand curls over the top.
    const colors = ['#ff4b79', '#f93b60', '#ff85a3', '#ff5d83']
    const axes = [[PI / 2, .7], [1.71, -.41], [-.55, .34], [.88, -.57]]
    axes.forEach(([pitch, roll], layer) => {
      const r = .396 + layer * .022
      const count = layer === 0 ? 15 : 5
      for (let i = 0; i < count; ++i) {
        const angle = layer === 0 ? (i - 7) * PI / count : (i - 2) * .178
        const z = sin(angle) * r
        const strand = new THREE.TorusGeometry(cos(angle) * r, .044, 6, 24)
        strand.translate(0, 0, z)
        b.add(strand, colors[(i + layer) % colors.length], 0, 0, 0, roll, 0, pitch)
      }
    })
  })
  return root
}
