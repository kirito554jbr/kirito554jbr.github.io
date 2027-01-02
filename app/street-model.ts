import { demos } from './demo-data'
import {
  AdditiveBlending,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  MirroredRepeatWrapping,
  NearestFilter,
  NearestMipmapLinearFilter,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Texture,
  WebGLRenderer,
} from 'three'

// World units follow the street artwork, with the pavement at y=0 and the facade at z=0.
const width = 2172,
  height = 724,
  ground = 590,
  door = 205
const buildings = [
  {
    x: door,
    half: 75,
    height: 148,
    eye: 71,
    accent: '#bcf5c0',
    icon: 'M256 27 L297 48 V94 L256 117 L215 94 V48 Z M215 48 L256 71 L297 48 M256 71 V117 M236 38 L277 60',
  },
  {
    x: 647,
    half: 30,
    height: 88,
    eye: 46,
    accent: '#ffda95',
    icon: 'M190 60 L256 29 L322 60 L256 90 Z M212 72 V97 Q256 130 300 97 V72 M322 60 V105',
  },
  {
    x: 1139,
    half: 37,
    height: 121,
    eye: 59,
    accent: '#81e5eb',
    icon: 'M207 50 H305 V116 H207 Z M238 50 V33 H274 V50 M207 73 L241 84 H271 L305 73 M249 77 H263 V91 H249 Z',
  },
  {
    x: 1643,
    half: 26,
    height: 104,
    eye: 52,
    accent: '#ffa2da',
    icon: 'M186 61 Q186 47 211 47 H230 Q250 47 247 67 L243 86 Q238 106 215 103 Q192 103 188 82 Z M265 67 Q262 47 282 47 H301 Q326 47 326 61 L324 82 Q320 103 297 103 Q274 106 269 86 Z M247 67 Q256 60 265 67',
  },
  {
    x: 1897,
    half: 30,
    height: 119,
    eye: 59,
    accent: '#ffca7b',
    icon: 'M214 52 H298 L306 121 H206 Z M234 71 V48 Q234 25 256 25 Q278 25 278 48 V71',
  },
]
type Rect = [number, number, number, number]
type Point = [number, number, number]
type Finish = string | Rect
const timber: Rect = [32, 542, 83, 588]
const plaster: Rect = [126, 316, 272, 357]

// Bake the static architecture into two draw calls, one painted and one textured.
function build(scene: Scene, atlas: Texture) {
  const batches = [false, true].map((textured) => ({
    positions: [] as number[],
    colors: [] as number[],
    uv: [] as number[],
    textured,
  }))
  function face(a: Point, b: Point, c: Point, d: Point, finish: Finish, shade = 1) {
    const batch = batches[Number(Array.isArray(finish))]
    const color = new Color(typeof finish === 'string' ? finish : '#ffffff').multiplyScalar(shade)
    const [x1, y1, x2, y2] = typeof finish === 'string' ? [0, 0, 0, 0] : finish
    const corners = [a, b, c, d]
    for (const i of [0, 1, 2, 0, 2, 3]) {
      batch.positions.push(...corners[i])
      batch.colors.push(color.r, color.g, color.b)
      batch.uv.push((i === 0 || i === 3 ? x1 : x2) / width, 1 - (i < 2 ? y1 : y2) / height)
    }
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    depth: number,
    front: Finish,
    side: Finish = front,
    shade = 1,
  ) {
    const r = x + w,
      t = y + h,
      back = z - depth
    face([x, t, z], [r, t, z], [r, y, z], [x, y, z], front, shade)
    face([x, t, back], [x, t, z], [x, y, z], [x, y, back], side, 0.6 * shade)
    face([r, t, z], [r, t, back], [r, y, back], [r, y, z], side, 0.49 * shade)
    face([x, t, back], [r, t, back], [r, t, z], [x, t, z], side, 1.18 * shade)
    face([x, y, z], [r, y, z], [r, y, back], [x, y, back], side, 0.3 * shade)
    face([r, t, back], [x, t, back], [x, y, back], [r, y, back], side, 0.45 * shade)
  }

  // Set the street back from the loading dock. Leave the entire bay open
  // so there is no background geometry in the camera path through the warehouse.
  function street(x: number, y: number, r: number, b: number, source: Rect = [x, y, r, b]) {
    const z = -245
    const sky = (row: number) => (ground - row) * 1.18
    face([x, sky(y), z], [r, sky(y), z], [r, sky(b), z], [x, sky(b), z], source)
  }
  street(357, 0, 411, ground, [365, 0, 395, ground])
  face([356, 245, 0], [394, 245, 0], [394, 0, 0], [356, 0, 0], [356, 345, 394, 590])
  street(-85, 0, 357, 345, [0, 0, 357, 286])
  street(-85, 345, 38, ground, [0, 286, 30, ground])
  // Extend the night sky above the illustrated street for tall viewports.
  face([-width, 2000, -1], [width * 2, 2000, -1], [width * 2, ground, -1], [-width, ground, -1], '#031919')
  for (let i = 1; i < 180; i++) {
    const sx = ((i * 941) % 3000) - 500,
      sy = ground + 5 + ((i * 177) % 700)
    const size = 1 + (i % 3)
    face([sx, sy, 0], [sx + size, sy, 0], [sx + size, sy - size, 0], [sx, sy - size, 0], i % 3 ? '#578983' : '#cceade')
  }
  street(-width, 0, -85, ground, [width + 935, 0, 935, ground])
  for (const [x, r] of [
    [-width, 28],
    [356, 400],
  ]) {
    face([x, 0, -245], [r, 0, -245], [r, 0, 0], [x, 0, 0], [x, 601, r, 611], 0.72)
  }
  // Tessellate the pavement to preserve the street's perspective at rest.
  const row = (depth: number) => {
    const offset = (107 * depth) / (1100 - depth)
    return offset < 125 ? 598 + offset : 723 - Math.min(82, (offset - 125) * 0.42)
  }
  const edge = (depth: number, x: number) => x + ((530 - x) * depth) / 1100
  for (let z = 0; z < 800; z += 24) {
    const next = z + 24
    for (let x = -1500; x < 4700; x += 120) {
      face(
        [edge(z, x), 0, z],
        [edge(z, x + 120), 0, z],
        [edge(next, x + 120), 0, next],
        [edge(next, x), 0, next],
        [x, row(z), x + 120, row(next)],
      )
    }
  }

  // Factory shell, deep reveals on the loading bay and a stepped stone gable.
  function facade(x: number, y: number, r: number, b: number, depth: number, z = 0, side: Finish = plaster) {
    box(x, ground - b, z, r - x, b - y, depth, [x, y, r, b], side)
  }
  facade(28, 410, 130, 590, 20)
  facade(280, 410, 356, 590, 20)
  facade(28, 386, 356, 442, 20)
  facade(65, 345, 349, 386, 20)
  box(346, 0, -1, 10, 244, 290, plaster, '#17625d')
  box(28, 0, -1, 10, 200, 290, plaster)
  for (let i = 0; i < 7; i++) {
    box(356, 0, -5 - 45 * i, 4, 242, 6, '#40635b')
    box(359, 130, -11 - 45 * i, 3, 60, 36, '#142d2a', [121, 364, 165, 409], 0.9)
    box(358, 16, -11 - 45 * i, 2, 95, 36, '#143d3a', plaster, 0.8)
  }
  box(347, 235, 0, 15, 10, 300, '#416964')
  box(66, 236, -5, 281, 10, 290, '#194a40')
  for (let i = 0; i < 17; i++) {
    const x = 65 + i * 16.7
    const y = 293 + Math.abs(i - 8) * 5.8
    facade(x, y, x + 16.7, 346, 18)
    box(x, ground - y - 9, 4, 16.8, 10, 300, [144, 310, 161, 321], '#58605a')
  }
  box(28, 180, -5, 327, 64, 20, plaster)
  box(28, 0, -5, 56, 188, 20, plaster)
  box(322, 0, -5, 34, 188, 20, plaster)
  facade(118, 365, 296, 410, 9, 6, '#4c3a21')
  facade(124, 435, 286, 442, 10, 5, '#254440')
  for (const x of [124, 280]) facade(x, 440, x + 6, 590, 12, 4, '#35625b')
  for (const x of [86, 315]) {
    facade(x - 10, 437, x + 10, 465, 12, 14, '#346447')
    box(x - 6, 130, 15, 12, 12, 9, '#dbffd3')
  }
  // Separate cargo stacks leave the passage clear.
  for (const [x, y, z, size] of [
    [37, 0, 32, 49],
    [84, 0, 25, 32],
    [52, 49, 27, 32],
    [306, 0, 29, 35],
    [340, 0, 19, 31],
    [313, 35, 23, 41],
  ]) {
    box(x, y, z, size, size, size, timber)
  }
  box(128, 0, 4, 154, 2, 20, '#d8a245')
  // Aisle with steel racks, stock, beams, suspended fixtures and painted floor markings.
  box(24, -6, 0, 364, 6, 520, '#324c48')
  box(25, 0, -494, 365, 215, 12, '#103431')
  box(24, 205, -17, 364, 12, 489, '#142926')
  for (let z = -20; z > -490; z -= 32) {
    box(25, 0, z, 360, 0.2, 1, '#172e2e')
    for (const x of [144, 261]) box(x, 0.25, z, 4, 0.2, 23, '#edbd65')
  }
  for (let i = 0; i < 6; i++) {
    const z = -22 - i * 79
    for (const x of [39, 284]) {
      for (const y of [2, 61, 120]) {
        box(x, y, z, 84, 5, 76, '#dc883c')
        for (let j = 0; j < 2; j++) {
          const size = 29 + ((i * 7 + j * 3 + y) % 8)
          box(x + 5 + j * 38, y + 5, z - 6, size, size, size, timber, timber, 0.68)
          box(x + 5 + j * 38, y + 5, z - 44, 32, 34, 30, '#b8804e')
          box(x + 12 + j * 38, y + 5 + size * 0.5, z - 5, 14, 6, 1, '#ffe2ad')
        }
      }
      for (const post of [x, x + 80]) box(post, 0, z + 1, 5, 200, 5, '#46887d')
    }
    box(31, 187, z, 345, 9, 8, '#426d64')
    box(160, 174, z, 90, 5, 14, '#876135')
    box(164, 172, z, 82, 3, 12, '#ffeda9')
  }
  for (const x of [117, 288]) {
    box(x, 0, -472, 5, 180, 8, '#52786a')
    box(x, 12, -471, 3, 126, 3, '#baf7b2')
  }
  box(128, 30, -477, 154, 82, 10, '#547368')
  box(131, 33, -475, 148, 76, 8, '#081e1c')

  // Keep the architectural texture registered to street coordinates while the
  // pilasters, balconies and door reveals project out from the two facades.
  function wall(x: number, y: number, r: number, b: number) {
    face([x, ground - y, 0], [r, ground - y, 0], [r, ground - b, 0], [x, ground - b, 0], [x, y, r, b])
  }
  wall(394, 0, 420, ground)
  wall(882, 0, 930, ground)
  wall(1330, 0, 1400, ground)
  wall(1728, 0, 1812, ground)
  wall(2152, 0, width, ground)
  // Continue the street past the right edge for wide camera angles.
  face([width, ground, 0], [width + 1620, ground, 0], [width + 1620, 0, 0], [width, 0, 0], [925, 0, 2545, ground])
  const stone: Rect = [586, 187, 597, 275]
  const steel: Rect = [958, 173, 966, 270]
  for (const index of [1, 2, 3, 4]) {
    const campus = index === 1
    const { x, half, height: h } = buildings[index]
    const [l, r, roof] = [
      [420, 882, 286],
      [930, 1330, 118],
      [1400, 1728, 366],
      [1812, 2152, 298],
    ][index - 1]
    const material: Finish = [stone, steel, '#8d4c59', '#aa6933'][index - 1] as Finish
    wall(l, 0, r, roof)
    facade(l, roof, r, ground - h, 10, 0, material)
    facade(l, ground - h, x - half, ground, 10, 0, material)
    facade(x + half, ground - h, r, ground, 10, 0, material)
    for (const side of [-1, 1]) {
      const jamb = side < 0 ? x - half - 5 : x + half
      box(jamb, 0, 4, 5, h, 18, material)
    }
    if (index >= 3) {
      const optics = index === 3
      const trim = optics ? '#d29583' : '#d19145'
      const wood = optics ? '#542e3e' : '#6b3821'
      const light = optics ? '#ffc3da' : '#ffe39b'
      if (optics) {
        // Recessed window, illuminated frame display and projecting neon sign.
        facade(1473, 378, 1648, 439, 14, 13, wood)
        facade(1447, 465, 1590, 557, 8, 7, wood)
        for (const y of [497, 518, 535, 555]) box(1447, ground - y, 10, 144, 2, 9, trim)
        for (const pot of [1411, 1697]) facade(pot, 560, pot + 30, 589, 17, 19, wood)
      } else {
        // Sloped canvas canopy and the timber produce stands.
        face([1842, 183, 1], [2134, 183, 1], [2149, 148, 46], [1842, 148, 46], [1842, 407, 2150, 443])
        facade(1842, 442, 2150, 459, 6, 46, wood)
        for (const bin of [1945, 1993, 2041, 2089]) facade(bin, 545, bin + 45, 588, 31, 23, wood)
        for (const lantern of [1826, 2114]) facade(lantern, 470, lantern + 23, 503, 12, 14, wood)
      }
      box(x - 118, -5, 0, 236, 5, 492, optics ? '#4c3542' : '#b27c4d')
      box(x - 118, 0, -481, 236, 158, 8, wood)
      box(x - 118, 151, -8, 236, 7, 477, wood)
      box(x - 74, buildings[index].eye - 38, -475, 148, 76, 6, trim)
      for (const side of [-1, 1]) {
        box(x + side * 114 - 3, 0, -10, 6, 152, 470, wood)
        box(x + side * 40, 0, -1, 2, 0.42, 460, trim)
        box(x + side * 82, 0, -469, 3, 138, 4, light)
      }
      for (let i = 0; i < 6; i++) {
        const z = -23 - 75 * i
        box(x - 115, 0, z, 230, 0.2, 1, wood)
        box(x - 115, 143, z, 230, 8, 8, trim)
        box(x - 1, 119, z, 2, 24, 2, wood)
        box(x - 10, 111, z + 8, 20, 10, 18, light)
        box(x - 12, 121, z + 9, 24, 4, 20, trim)
        for (const side of [-1, 1]) {
          const cx = x + side * 81
          if (optics) {
            // Each display has its own backlight and pairs of miniature frames.
            box(cx - 26, 0, z, 52, 29, 42, '#8c5160')
            box(cx - 25, 29, z - 19, 50, 85, 3, '#f4cdba')
            for (const edge of [-27, 24]) box(cx + edge, 29, z, 3, 88, 22, trim)
            for (let row = 0; row < 4; row++) {
              const y = 30 + row * 21
              box(cx - 27, y, z, 54, 2, 22, wood)
              const color = ['#3a2038', '#80503a', '#244b55'][(row + i) % 3]
              for (const lens of [-10, 10]) {
                box(cx + lens - 8, y + 5, z - 3, 16, 2, 3, color)
                box(cx + lens - 8, y + 15, z - 3, 16, 2, 3, color)
                for (const rim of [-8, 6]) box(cx + lens + rim, y + 6, z - 3, 2, 10, 3, color)
              }
              box(cx - 3, y + 12, z - 3, 6, 2, 3, color)
            }
            box(cx - 27, 115, z + 1, 54, 3, 23, light)
          } else {
            // Three tiers of stocked market crates with brass rails.
            for (let row = 0; row < 3; row++) {
              const y = 8 + row * 31
              box(cx - 28, y, z, 56, 15, 49, wood)
              box(cx - 28, y + 11, z + 1, 56, 3, 49, trim)
              box(cx - 8, y + 2, z + 1, 16, 7, 2, '#ffe6b0')
              const color = ['#d43f39', '#f09c24', '#8db544', '#db6334'][(row + i + (side === 1 ? 2 : 0)) % 4]
              for (let k = 0; k < 5; k++) {
                box(cx - 25 + k * 10, y + 15, z - 4, 9, 8, 12, color)
                if (k < 4) box(cx - 20 + k * 10, y + 23, z - 10, 9, 7, 10, color)
              }
            }
            for (const post of [-29, 26]) box(cx + post, 0, z + 1, 3, 103, 5, trim)
            for (let j = 0; j < 6; j++) box(cx - 30 + j * 10, 104, z + 6, 10, 8, 40, j % 2 ? '#ffe9bb' : '#d86629')
          }
        }
      }
      continue
    }
    if (campus) {
      facade(584, 135, 701, 398, 28, 20, stone)
      facade(593, 168, 692, 268, 7, 25, '#ac7547')
      facade(432, 397, 865, 416, 25, 23, stone)
      for (const column of [431, 516, 601, 693, 777, 859]) {
        facade(column - 7, 490, column + 7, 590, 23, 21, stone)
        facade(column - 12, 490, column + 12, 508, 27, 25, stone)
        facade(column - 11, 570, column + 11, 590, 27, 25, stone)
      }
      for (const pot of [454, 812]) facade(pot, 550, pot + 29, 587, 22, 23, '#8d4c2f')
    } else {
      for (const beam of [951, 1026, 1233, 1306]) facade(beam, 126, beam + 12, 589, 17, 15, steel)
      for (const floor of [228, 308, 388]) facade(952, floor, 1318, floor + 8, 14, 13, steel)
      facade(1076, 411, 1201, 442, 25, 22, steel)
      for (const pot of [1054, 1191]) facade(pot, 561, pot + 34, 590, 21, 19, steel)
    }

    // A tiled academic hall and a glass-fronted office share a clear central aisle.
    const wood = campus ? '#a76438' : '#23515a'
    const trim = campus ? '#f6c477' : '#71cad1'
    box(x - 146, -4, 0, 292, 4, 490, campus ? '#bc895e' : '#284045')
    box(x - 146, 0, -480, 292, 160, 7, campus ? '#6a382b' : '#10262e')
    box(x - 146, 158, -6, 292, 5, 480, campus ? '#603d31' : '#253844')
    for (const side of [-1, 1]) {
      box(x + side * 140 - 3, 0, -10, 6, 160, 476, campus ? '#c07d50' : '#123d47')
      box(x + side * 37, 0, -5, 2, 0.45, 466, trim)
      box(x + side * 78, 0, -465, 4, 120, 5, trim)
    }
    if (campus) box(x - 34, 0, -4, 68, 0.35, 475, '#993e32')
    for (let i = 0; i < 6; i++) {
      const z = -26 - i * 75
      box(x - 140, 0.15, z, 280, 0.1, 1, campus ? '#794a39' : '#446069')
      box(x - 140, 148, z, 280, 10, 8, wood)
      if (campus) {
        box(x - 1, 125, z, 2, 24, 2, '#8c542c')
        box(x - 7, 110, z + 5, 14, 19, 12, '#ffe297')
        for (const level of [108, 126]) box(x - 9, level, z + 7, 18, 4, 16, '#895129')
        for (const side of [-1, 1]) {
          const col = x + side * 65
          box(col - 5, 0, z, 10, 148, 10, '#cb946b')
          for (const level of [0, 111, 119]) box(col - 9, level, z + 4, 18, 8, 18, '#e8b886')
          for (let step = 0; step < 6; step++) {
            const w = 6 + step * 5
            box(side < 0 ? col : col - w, 124 + step * 4, z, w, 4, 10, '#da9b66')
          }
          const shelf = x + side * 107 - 24
          for (let y = 7; y < 115; y += 28) {
            box(shelf, y, z, 48, 4, 14, wood)
            for (let j = 0; j < 7; j++)
              box(
                shelf + 2 + j * 6,
                y + 4,
                z - 2,
                5,
                14 + ((j + i) % 8),
                9,
                ['#294c49', '#904134', '#edbb70', '#3e6663'][(i + j + y) % 4],
              )
          }
        }
      } else {
        box(x - 38, 145, z, 76, 3, 9, '#b3f5fb')
        for (const side of [-1, 1]) {
          const desk = x + side * 96
          box(desk - 34, 33, z, 68, 4, 38, '#986643')
          for (const leg of [-30, 27]) box(desk + leg, 0, z - 2, 3, 33, 30, '#182529')
          box(desk - 3, 37, z - 18, 6, 12, 4, '#11272f')
          box(desk - 21, 46, z - 14, 42, 26, 5, '#0a171d')
          box(desk - 19, 48, z - 13, 38, 22, 1, '#225670')
          for (let j = 0; j < 4; j++)
            box(desk - 15, 52 + j * 4, z - 12, 10 + ((i + j * 3) % 17), 1, 1, j % 2 ? '#85efe8' : '#ffca87')
          box(desk - 12, 37, z - 2, 24, 1, 8, '#343a42')
          box(x + side * 134, 28, z, 2, 104, 54, '#498894', [1130, 177, 1164, 224], 0.75)
        }
      }
    }
    box(x - 73, 16, -475, 146, 76, 6, wood)
  }
  for (const { positions, colors, uv, textured } of batches) {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    scene.add(
      new Mesh(geometry, new MeshBasicMaterial({ map: textured ? atlas : null, vertexColors: true, side: DoubleSide })),
    )
  }
}

function canvasTexture(size: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  paint(canvas.getContext('2d')!)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

function fitOut(scene: Scene, atlas: Texture) {
  const shutter = new Mesh(new PlaneGeometry(150, 148), new MeshBasicMaterial({ map: atlas }))
  shutter.position.set(door, 74, -3)
  scene.add(shutter)
  const gates = buildings.map(({ x, half, height: h, eye, accent }, index) => {
    const leaves = (index ? [-1, 1] : []).map((side) => {
      const geometry = new PlaneGeometry(half, h)
      geometry.translate(side < 0 ? half / 2 : -half / 2, h / 2, 0)
      const u = x + (side < 0 ? -half : 0)
      const uv = geometry.getAttribute('uv')
      for (let i = 0; i < 4; i++) uv.setXY(i, (u + (i % 2) * half) / width, 1 - (ground - (i < 2 ? h : 0)) / height)
      const leaf = new Mesh(geometry, new MeshBasicMaterial({ map: atlas, side: DoubleSide }))
      leaf.position.set(x + side * half, 0, -1)
      scene.add(leaf)
      return leaf
    })
    const sign = canvasTexture(512, (ctx) => {
      ctx.fillStyle = '#0b201e'
      ctx.fillRect(0, 0, 512, 512)
      ctx.scale(1, 2)
      ctx.fillStyle = accent
      ctx.textAlign = 'center'
      ctx.font = index === 3 ? 'bold 44px sans-serif' : 'bold 59px sans-serif'
      ctx.fillText(demos[index].name, 256, 184, 468)
      ctx.lineWidth = 5
      ctx.strokeStyle = accent
      ctx.stroke(new Path2D(buildings[index].icon))
    })
    const screen = new Mesh(new PlaneGeometry(142, 70), new MeshBasicMaterial({ map: sign }))
    screen.position.set(x, eye, -473)
    scene.add(screen)
    return (amount: number) => {
      leaves.forEach((leaf, i) => {
        const side = i ? 1 : -1
        if (index === 1 || index === 4) leaf.rotation.y = (-side * amount * Math.PI) / 2
        else leaf.position.x = x + side * half * (1 + amount)
      })
    }
  })
  const glow = canvasTexture(128, (ctx) => {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    gradient.addColorStop(0, '#fff')
    gradient.addColorStop(0.35, '#ffffff50')
    gradient.addColorStop(1, '#ffffff00')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 128, 128)
  })
  function lamp(x: number, y: number, z: number, w: number, h: number, color: string, opacity: number) {
    const light = new Sprite(
      new SpriteMaterial({ map: glow, color, opacity, depthWrite: false, blending: AdditiveBlending }),
    )
    light.scale.set(w, h, 1)
    light.position.set(x, y, z)
    scene.add(light)
  }
  for (const x of [86, 315]) lamp(x, 136, 23, 107, 115, '#70ffa0', 0.55)
  for (let i = 0; i < 6; i++) {
    lamp(205, 170, -20 - i * 79, 197, 78, '#ffce84', 0.46)
    lamp(205, 1, -32 - i * 79, 185, 28, '#ffcc71', 0.22)
  }
  for (const x of [1516, 1606]) lamp(x, 182, 19, 147, 81, '#ff4bd9', 0.35)
  for (const x of [1837, 2125]) lamp(x, 101, 17, 72, 86, '#ffd96c', 0.5)
  for (const x of [477, 559, 647, 732, 818]) lamp(x, 111, 27, 65, 81, '#ffb249', 0.5)
  for (const x of [1077, 1201]) lamp(x, 108, 24, 70, 85, '#98ffdb', 0.5)
  for (let i = 0; i < 6; i++) {
    lamp(1643, 110, -11 - i * 75, 115, 86, '#ff9ec5', 0.46)
    lamp(1897, 110, -11 - i * 75, 116, 85, '#ffbc54', 0.48)
    lamp(647, 118, -18 - i * 75, 80, 90, '#ffb054', 0.54)
    lamp(1139, 143, -18 - i * 75, 154, 60, '#77d9ff', 0.37)
    for (const side of [-1, 1]) lamp(1139 + side * 96, 60, -36 - i * 75, 68, 46, '#79f4fa', 0.22)
  }
  return (amount: number, index = 0) => {
    gates.forEach((open, j) => open(j === index ? amount : 0))
    if (index) amount = 0
    // Roll the visible slats up into the lintel, keeping each slat the same height.
    shutter.scale.y = 1 - amount
    shutter.position.y = 74 + amount * 74
    const uv = shutter.geometry.getAttribute('uv')
    const upper = 1 - (442 + amount * 148) / height,
      lower = 1 - ground / height
    uv.setXY(0, 130 / width, upper)
    uv.setXY(1, 280 / width, upper)
    uv.setXY(2, 130 / width, lower)
    uv.setXY(3, 280 / width, lower)
    uv.needsUpdate = true
  }
}

function character(scene: Scene) {
  // Back view of the street's pixel character, walking towards the loading bay.
  function pose(lift: number) {
    return canvasTexture(24, (ctx) => {
      function rect(color: string, x: number, y: number, w: number, h: number) {
        ctx.fillStyle = color
        ctx.fillRect(x, y, w, h)
      }
      rect('#08171a', 6, 2, 12, 10)
      rect('#08171a', 7, 1, 10, 2)
      rect('#08171a', 5, 5, 14, 4)
      rect('#394044', 7, 3, 6, 1)
      rect('#394044', 7, 4, 2, 2)
      rect('#d28858', 7, 10, 10, 2)
      rect('#08171a', 6, 12, 12, 8)
      rect('#50875d', 7, 12, 10, 7)
      rect('#abeb9e', 7, 12, 10, 2)
      rect('#08171a', 5, 13, 2, 5)
      rect('#fbb476', 5, 16, 2, 2)
      rect('#08171a', 17, 13, 2, 5)
      rect('#fbb476', 17, 16, 2, 2)
      for (const x of [8, 13]) {
        const dy = lift === x ? 2 : 0
        rect('#08171a', x - 1, 19 - dy, 5, 5)
        rect('#507480', x, 19 - dy, 3, 3)
        rect('#faf1db', x, 22 - dy, 3, 1)
      }
    })
  }
  const poses = [pose(0), pose(8), pose(13)]
  for (const pixels of poses) pixels.magFilter = NearestFilter
  const walker = new Sprite(new SpriteMaterial({ map: poses[0], transparent: true, depthWrite: false }))
  const shadow = new Mesh(
    new PlaneGeometry(65, 29),
    new MeshBasicMaterial({ color: '#020b09', transparent: true, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  scene.add(shadow)
  walker.scale.setScalar(105)
  scene.add(walker)
  return { walker, shadow, poses }
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t
function phase(time: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (time - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

export function createStreet(image: HTMLImageElement) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: false })
  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  const scene = new Scene()
  scene.background = new Color('#071918')
  const camera = new PerspectiveCamera(50, 3, 1, 5000)
  const atlas = new Texture(image)
  atlas.colorSpace = SRGBColorSpace
  atlas.wrapS = atlas.wrapT = MirroredRepeatWrapping
  atlas.magFilter = NearestFilter
  atlas.minFilter = NearestMipmapLinearFilter
  atlas.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  atlas.needsUpdate = true
  build(scene, atlas)
  const lift = fitOut(scene, atlas)
  const { walker, shadow, poses } = character(scene)
  function resize(w: number, h: number) {
    const dpr = Math.min(devicePixelRatio, 2, 2000 / Math.max(w, h))
    renderer.setSize(Math.round(w * dpr), Math.round(h * dpr), false)
  }
  function streetView(w: number, h: number, dx: number, dy: number) {
    camera.position.set(530, 115, 1100)
    camera.rotation.set(0, 0, 0)
    camera.fov = (2 * Math.atan(h / 2200) * 180) / Math.PI
    camera.setViewOffset(w, h, dx + w / 2 - 530, dy + h / 2 - (ground - 115), w, h)
  }
  function rest() {
    resize(width, height)
    streetView(width, height, 0, 0)
    lift(0)
    walker.visible = shadow.visible = false
    renderer.render(scene, camera)
  }

  // Expand from the exact on-page framing, then dolly through the chosen entrance.
  function enter(index: number, rect: DOMRect, clip: DOMRect, finish: () => void) {
    const { x: target, eye, height: opening } = buildings[index]
    const angle = [297, 206, -234, 174, -195][index]
    const w = innerWidth,
      h = innerHeight,
      scale = rect.width / width
    resize(w, h)
    streetView(w / scale, h / scale, -rect.left / scale, -rect.top / scale)
    const initialFov = camera.fov
    const { offsetX, offsetY } = camera.view!
    const start = performance.now()
    let frame = 0
    walker.visible = true
    function animate(now: number) {
      const t = (now - start) / 1000
      const expand = phase(t, 0, 0.85),
        approach = phase(t, 0.04, 1.36)
      const walk = phase(t, 0.02, 2.22),
        inside = phase(t, 1.18, 3.18)
      const x = mix(530, target + angle, approach) - angle * phase(t, 1, 2.16)
      const z = mix(1100, 413, approach) - 698 * inside
      const y = mix(115, index ? 178 : 153, approach) - ((index ? 178 : 153) - eye) * phase(t, 1, 2.13)
      camera.position.set(x, y, z)
      camera.rotation.y = Math.atan2(x - target, Math.max(100, z)) * approach
      const framedFov = (2 * Math.atan(Math.max(0.47, (0.51 * h) / w)) * 180) / Math.PI
      camera.fov = mix(initialFov, framedFov, approach) - 5 * inside
      // Keep distant doors in frame even when the street is panned on a phone.
      let shift = offsetX * scale * (1 - approach)
      if (index >= 3 && approach < 1) {
        const focal = h / (2 * Math.tan((camera.fov * Math.PI) / 360))
        const yaw = Math.atan2(target - x, z) + camera.rotation.y
        shift = focal * Math.tan(yaw) - (target - 530 - offsetX) * scale * (1 - approach)
      }
      camera.setViewOffset(w, h, shift, offsetY * scale * (1 - approach), w, h)
      const inset = [clip.top, w - clip.right, h - clip.bottom, clip.left].map(
        (n) => Math.max(0, n) * (1 - expand) + 'px',
      )
      canvas.style.clipPath = expand === 1 ? 'none' : 'inset(' + inset.join(' ') + ' round ' + (1 - expand) * 18 + 'px)'
      canvas.style.opacity = String(1 - phase(t, 2.97, 3.29))
      lift(phase(t, 0.4, 1.16), index)
      const step = Math.sin(walk * 65)
      const size = mix(105, Math.min(105, opening * 0.77), phase(t, 0, 1.07))
      walker.scale.setScalar(size)
      walker.position.set(
        (index >= 3
          ? target + ((x - target) * Math.max(0, 240 - 485 * walk)) / Math.max(z, 1)
          : mix(target + ((530 - target) * 240) / 1100, target, phase(t, 0, 1.12))) +
          (index ? 25 : 48) * phase(t, 1.45, 2.24),
        size / 2 + Math.abs(step) * 3,
        240 - 485 * walk,
      )
      walker.material.rotation = step * 0.052
      walker.material.opacity = 1 - phase(t, 1.84, 2.28)
      walker.material.map = poses[step > 0.45 ? 1 : step < -0.45 ? 2 : 0]
      shadow.position.set(walker.position.x, 1, walker.position.z)
      shadow.material.opacity = 0.5 * walker.material.opacity
      walker.visible = shadow.visible = t < 2.28
      renderer.render(scene, camera)
      if (t >= 3.29) finish()
      else frame = requestAnimationFrame(animate)
    }
    animate(start)
    return () => cancelAnimationFrame(frame)
  }
  function dispose() {
    const textures = new Set<Texture>(poses)
    scene.traverse((object) => {
      if (object instanceof Mesh || object instanceof Sprite) {
        if (object.material.map) textures.add(object.material.map)
        object.material.dispose()
        if (object instanceof Mesh) object.geometry.dispose()
      }
    })
    textures.forEach((texture) => texture.dispose())
    renderer.dispose()
    canvas.remove()
  }
  return { canvas, rest, enter, dispose }
}
