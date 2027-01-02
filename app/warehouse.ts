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
  street(357, 0, 2540, ground, [371, 0, width, ground])
  street(-85, 0, 357, 345, [0, 0, 357, 286])
  street(-85, 345, 38, ground, [0, 286, 30, ground])
  street(-width, -height, width, 0, [-width, 50, width, 0])
  street(-width, 0, -85, ground, [width + 935, 0, 935, ground])
  for (const [x, r] of [
    [-width, 28],
    [356, width],
  ]) {
    face([x, 0, -245], [r, 0, -245], [r, 0, 0], [x, 0, 0], [x, 601, r, 611], 0.72)
  }
  // Tessellate the pavement to preserve the street's perspective at rest.
  const row = (depth: number) => 598 + (107 * depth) / (1100 - depth)
  const edge = (depth: number, x: number) => x + ((530 - x) * depth) / 1100
  for (let z = 0; z < 800; z += 24) {
    const next = z + 24
    for (let x = -1500; x < 2300; x += 120) {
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
  const sign = canvasTexture(512, (ctx) => {
    ctx.fillStyle = '#0b201e'
    ctx.fillRect(0, 0, 512, 512)
    ctx.scale(1, 2)
    ctx.fillStyle = '#bcf5c0'
    ctx.textAlign = 'center'
    ctx.font = 'bold 59px sans-serif'
    ctx.fillText('SupplyChainX', 256, 184)
    ctx.lineWidth = 5
    ctx.strokeStyle = '#bcf5c0'
    ctx.stroke(
      new Path2D('M256 27 L297 48 V94 L256 117 L215 94 V48 Z M215 48 L256 71 L297 48 M256 71 V117 M236 38 L277 60'),
    )
  })
  const screen = new Mesh(new PlaneGeometry(142, 70), new MeshBasicMaterial({ map: sign }))
  screen.position.set(205, 71, -473)
  scene.add(screen)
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
  return (amount: number) => {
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

export function createWarehouse(image: HTMLImageElement) {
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

  // Expand from the exact on-page framing, then dolly down the warehouse aisle.
  function enter(rect: DOMRect, clip: DOMRect, finish: () => void) {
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
      const x = mix(530, 502, approach) - 297 * phase(t, 1, 2.25)
      const z = mix(1100, 413, approach) - 698 * inside
      const y = mix(115, 153, approach) - 82 * phase(t, 1, 2.27)
      camera.position.set(x, y, z)
      camera.rotation.y = Math.atan2(x - door, Math.max(100, z)) * approach
      const framedFov = (2 * Math.atan(Math.max(0.47, (0.51 * h) / w)) * 180) / Math.PI
      camera.fov = mix(initialFov, framedFov, approach) - 5 * inside
      camera.setViewOffset(w, h, offsetX * scale * (1 - approach), offsetY * scale * (1 - approach), w, h)
      const inset = [clip.top, w - clip.right, h - clip.bottom, clip.left].map(
        (n) => Math.max(0, n) * (1 - expand) + 'px',
      )
      canvas.style.clipPath = expand === 1 ? 'none' : 'inset(' + inset.join(' ') + ' round ' + (1 - expand) * 18 + 'px)'
      canvas.style.opacity = String(1 - phase(t, 2.97, 3.29))
      lift(phase(t, 0.4, 1.42))
      const step = Math.sin(walk * 65)
      walker.position.set(
        mix(278, 205, phase(t, 0, 1.18)) + 48 * phase(t, 1.45, 2.24),
        52 + Math.abs(step) * 3,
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
