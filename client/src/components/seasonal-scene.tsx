import {useEffect, useRef} from "react"
import * as THREE from "three"
import type {SeasonalTheme} from "@/types/seasonal-theme.type"

type Palette = {
    primary: number
    secondary: number
    highlight: number
    ambient: number
}

const palettes: Record<Exclude<SeasonalTheme, "default">, Palette> = {
    "new-year": {primary: 0xf8c66a, secondary: 0x8fb9e8, highlight: 0xfff0c7, ambient: 0x7186cd},
    "lunar-new-year": {primary: 0xb82635, secondary: 0xe4ad55, highlight: 0xffe3a0, ambient: 0xc34345},
    valentines: {primary: 0xd75e82, secondary: 0xeab2c1, highlight: 0xffd8e1, ambient: 0x8f456b},
    ramadan: {primary: 0x9182d5, secondary: 0xd4b76b, highlight: 0xe4d7ff, ambient: 0x53569d},
    eid: {primary: 0x56ad9d, secondary: 0xe2c879, highlight: 0xc9f1df, ambient: 0x3c8580},
    easter: {primary: 0xb18bd6, secondary: 0xe8bd75, highlight: 0xf2d8ec, ambient: 0x7e8abd},
    "earth-day": {primary: 0x55a88b, secondary: 0x78a8c8, highlight: 0xc7e0a2, ambient: 0x387d73},
    pride: {primary: 0xc678a8, secondary: 0x82a9dc, highlight: 0xf0c873, ambient: 0x8669ba},
    halloween: {primary: 0xdf854d, secondary: 0x8b70b8, highlight: 0xf0c77b, ambient: 0x70447f},
    christmas: {primary: 0x2b8a68, secondary: 0xc95353, highlight: 0xe7c878, ambient: 0x638db0},
}

const material = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({color, roughness: 0.38, metalness: 0.12, ...extra})

function addSphere(group: THREE.Group, color: number, position: [number, number, number], scale: [number, number, number]) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), material(color))
    mesh.position.set(...position)
    mesh.scale.set(...scale)
    group.add(mesh)
    return mesh
}

function heartGeometry() {
    const shape = new THREE.Shape()
    shape.moveTo(0, -0.9)
    shape.bezierCurveTo(-0.25, -0.55, -1.15, 0, -1.15, 0.65)
    shape.bezierCurveTo(-1.15, 1.35, -0.25, 1.55, 0, 0.8)
    shape.bezierCurveTo(0.25, 1.55, 1.15, 1.35, 1.15, 0.65)
    shape.bezierCurveTo(1.15, 0, 0.25, -0.55, 0, -0.9)
    const geometry = new THREE.ExtrudeGeometry(shape, {depth: 0.28, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.08, bevelThickness: 0.08})
    geometry.center()
    return geometry
}

function addLantern(group: THREE.Group, x: number, y: number, color: number, scale = 1) {
    const lantern = new THREE.Group()
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 1.25, 32, 1, false), material(color, {metalness: 0.35, roughness: 0.3}))
    body.scale.x = 0.72
    lantern.add(body)
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 0.2, 24), material(0xd8b96d, {metalness: 0.6}))
    top.position.y = 0.72
    lantern.add(top)
    const bottom = top.clone()
    bottom.position.y = -0.72
    lantern.add(bottom)
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.035, 8, 24), material(0xd8b96d, {metalness: 0.65}))
    loop.position.y = 0.91
    lantern.add(loop)
    for (const xOffset of [-0.3, 0, 0.3]) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.15, 8), material(0xf2d88c, {metalness: 0.4}))
        bar.position.set(xOffset, 0, 0.31)
        lantern.add(bar)
    }
    lantern.position.set(x, y, 0)
    lantern.scale.setScalar(scale)
    group.add(lantern)
    return lantern
}

function createSanta(group: THREE.Group, colors: Palette) {
    const santa = new THREE.Group()
    const red = material(0xb6323b, {roughness: 0.55})
    const white = material(0xf3eee7, {roughness: 0.8})
    const black = material(0x252733, {roughness: 0.5})
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.83, 32, 24), red)
    body.scale.set(0.78, 1.1, 0.58)
    body.position.y = -0.16
    santa.add(body)
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.61, 0.18, 32), black)
    belt.position.y = -0.45
    santa.add(belt)
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.18, 0.08), material(colors.highlight, {metalness: 0.65}))
    buckle.position.set(0, -0.45, 0.58)
    santa.add(buckle)
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.54, 32, 24), material(0xf1c5a1, {roughness: 0.7}))
    head.position.y = 1.05
    santa.add(head)
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 24), white)
    beard.scale.set(1.05, 0.72, 0.84)
    beard.position.set(0, 0.65, 0.27)
    santa.add(beard)
    const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.13, 12, 32), white)
    hatBrim.position.set(0, 1.43, 0)
    hatBrim.rotation.x = Math.PI / 2
    santa.add(hatBrim)
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.43, 0.9, 32), red)
    hat.position.set(0.08, 1.91, 0)
    hat.rotation.z = -0.28
    santa.add(hat)
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 16), white)
    pom.position.set(0.22, 2.34, 0)
    santa.add(pom)
    for (const x of [-0.48, 0.48]) {
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.55, 4, 12), red)
        arm.position.set(x, 0.08, 0)
        arm.rotation.z = x < 0 ? 0.68 : -0.68
        santa.add(arm)
        const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.09, 8, 20), white)
        cuff.position.set(x * 1.42, -0.12, 0)
        cuff.rotation.y = Math.PI / 2
        santa.add(cuff)
        const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), red)
        mitten.position.set(x * 1.65, -0.25, 0.02)
        santa.add(mitten)
    }
    const boots = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.26, 0.55), black)
    boots.position.set(-0.25, -1.05, 0.08)
    santa.add(boots)
    const otherBoot = boots.clone()
    otherBoot.position.x = 0.25
    santa.add(otherBoot)
    santa.position.set(1.28, 0.28, 0.2)
    santa.scale.setScalar(0.8)
    group.add(santa)
    return santa
}

function createSeasonalObject(theme: Exclude<SeasonalTheme, "default">, colors: Palette) {
    const group = new THREE.Group()
    let animate = (_time: number) => {}
    if (theme === "christmas") {
        const tree = new THREE.Group()
        for (let index = 0; index < 3; index++) {
            const cone = new THREE.Mesh(new THREE.ConeGeometry(1.1 - index * 0.18, 1.35, 32), material(index === 1 ? 0x287c5b : colors.primary, {roughness: 0.65}))
            cone.position.y = 0.15 + index * 0.78
            tree.add(cone)
        }
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.55, 16), material(0x755138))
        trunk.position.y = -0.72
        tree.add(trunk)
        const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), material(colors.highlight, {emissive: colors.highlight, emissiveIntensity: 0.35, metalness: 0.55}))
        star.position.y = 2.05
        tree.add(star)
        for (let index = 0; index < 9; index++) {
            const angle = index * 2.4
            const radius = 0.48 + (index % 3) * 0.16
            const ornament = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), material(index % 2 ? colors.secondary : colors.highlight, {metalness: 0.48}))
            ornament.position.set(Math.cos(angle) * radius, -0.24 + index * 0.22, Math.sin(angle) * radius)
            tree.add(ornament)
        }
        tree.position.set(-1.25, 0.22, 0)
        group.add(tree)
        const santa = createSanta(group, colors)
        for (let index = 0; index < 3; index++) {
            const box = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.42, 0.42), material(index === 1 ? colors.secondary : 0xa53c4b, {roughness: 0.5}))
            box.position.set(-1.15 + (index - 1) * 0.52, -1.25, 0.12)
            group.add(box)
        }
        animate = (time) => {
            santa.position.y = 0.28 + Math.sin(time * 1.15) * 0.08
            santa.rotation.y = Math.sin(time * 0.7) * 0.11
            tree.rotation.y = Math.sin(time * 0.45) * 0.035
        }
    } else if (theme === "new-year") {
        const bursts: THREE.Group[] = []
        for (let burst = 0; burst < 3; burst++) {
            const center = new THREE.Vector3((burst - 1) * 1.5, burst === 1 ? 1.7 : 0.6, -0.5)
            const points: number[] = []
            const segments = 18
            for (let index = 0; index < segments; index++) {
                const angle = (index / segments) * Math.PI * 2
                const radius = 0.65 + burst * 0.15
                points.push(0, 0, 0, Math.cos(angle) * radius, Math.sin(angle) * radius, 0)
            }
            const geometry = new THREE.BufferGeometry()
            geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3))
            const firework = new THREE.Group()
            firework.position.copy(center)
            firework.add(new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({color: burst === 1 ? colors.highlight : colors.primary, transparent: true, opacity: 0.78})))
            bursts.push(firework)
            group.add(firework)
        }
        animate = (time) => bursts.forEach((burst, index) => {
            const pulse = (Math.sin(time * 2.1 + index * 2.4) + 1) / 2
            burst.scale.setScalar(0.55 + pulse * 0.7)
            const lines = burst.children[0] as THREE.LineSegments
            ;(lines.material as THREE.LineBasicMaterial).opacity = 0.3 + pulse * 0.7
        })
    } else if (theme === "lunar-new-year") {
        const lanterns = [
            addLantern(group, -1.15, 0.65, colors.primary, 1.05),
            addLantern(group, 1.1, 0.05, colors.secondary, 0.75),
            addLantern(group, -0.05, -1.05, 0xb6333e, 0.55),
        ]
        lanterns.forEach((lantern) => { lantern.userData.baseY = lantern.position.y })
        for (let index = 0; index < 7; index++) {
            const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.045, 32), material(colors.highlight, {metalness: 0.75, roughness: 0.22}))
            coin.rotation.x = Math.PI / 2
            coin.position.set(-1.2 + index * 0.38, -1.65 + Math.sin(index) * 0.16, -0.4)
            group.add(coin)
        }
        animate = (time) => lanterns.forEach((lantern, index) => {
            lantern.rotation.z = Math.sin(time * 1.1 + index * 1.7) * 0.12
            lantern.position.y = (lantern.userData.baseY as number) + Math.sin(time * 1.1 + index * 1.7) * 0.045
        })
    } else if (theme === "valentines") {
        const geometry = heartGeometry()
        const hearts: THREE.Mesh[] = []
        for (let index = 0; index < 5; index++) {
            const heart = new THREE.Mesh(geometry, material(index % 2 ? colors.secondary : colors.primary, {metalness: 0.28, roughness: 0.3}))
            heart.position.set((index - 2) * 0.85, Math.sin(index * 1.4) * 1.1, (index % 2) * 0.2)
            heart.rotation.z = (index - 2) * -0.14
            heart.scale.setScalar(0.48 + (index % 2) * 0.12)
            heart.userData.baseY = heart.position.y
            heart.userData.phase = index * 1.4
            hearts.push(heart)
            group.add(heart)
        }
        animate = (time) => hearts.forEach((heart) => {
            heart.position.y = (heart.userData.baseY as number) + Math.sin(time * 1.15 + (heart.userData.phase as number)) * 0.17
            heart.rotation.y = Math.sin(time * 0.8 + (heart.userData.phase as number)) * 0.2
        })
    } else if (theme === "ramadan" || theme === "eid") {
        const moonShape = new THREE.Shape()
        moonShape.moveTo(0.3, 1.5)
        moonShape.bezierCurveTo(-1.5, 1.5, -1.7, -1.35, 0.35, -1.4)
        moonShape.bezierCurveTo(-0.55, -0.55, -0.55, 0.55, 0.3, 1.5)
        const moon = new THREE.Mesh(new THREE.ExtrudeGeometry(moonShape, {depth: 0.28, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.08, bevelThickness: 0.08}), material(colors.secondary, {metalness: 0.58, roughness: 0.24}))
        moon.geometry.center()
        moon.position.set(-0.55, 0.35, 0)
        group.add(moon)
        const lantern = addLantern(group, 1.32, -0.3, colors.primary, 0.7)
        const stars: THREE.Mesh[] = []
        for (let index = 0; index < 4; index++) {
            const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), material(colors.highlight, {emissive: colors.highlight, emissiveIntensity: 0.25}))
            star.position.set(0.3 + Math.cos(index * 1.7) * 1.15, 0.45 + Math.sin(index * 1.7) * 1.2, 0.5)
            star.userData.baseY = star.position.y
            star.userData.phase = index * 1.6
            stars.push(star)
            group.add(star)
        }
        animate = (time) => {
            lantern.rotation.z = Math.sin(time * 0.9) * 0.1
            moon.rotation.y = Math.sin(time * 0.35) * 0.16
            stars.forEach((star) => {
                const phase = star.userData.phase as number
                star.position.y = (star.userData.baseY as number) + Math.sin(time * 1.2 + phase) * 0.12
                star.rotation.y = time + phase
            })
        }
    } else if (theme === "easter") {
        const eggs: THREE.Mesh[] = []
        for (let index = 0; index < 5; index++) {
            const egg = addSphere(group, index % 2 ? colors.secondary : colors.primary, [(index - 2) * 0.72, Math.sin(index * 1.5) * 0.36, 0], [0.38, 0.58, 0.34])
            egg.rotation.z = (index - 2) * 0.14
            egg.userData.baseY = egg.position.y
            egg.userData.baseRotationZ = egg.rotation.z
            egg.userData.phase = index * 1.35
            const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 32), material(colors.highlight))
            stripe.position.set(0, 0.03, 0.13)
            stripe.rotation.x = Math.PI / 2
            stripe.scale.set(1, 0.78, 1)
            egg.add(stripe)
            eggs.push(egg)
        }
        addSphere(group, 0xeee9df, [0, -1.2, -0.4], [1.75, 0.14, 0.42])
        animate = (time) => eggs.forEach((egg) => {
            egg.position.y = (egg.userData.baseY as number) + Math.sin(time * 1.05 + (egg.userData.phase as number)) * 0.11
            egg.rotation.z = (egg.userData.baseRotationZ as number) + Math.sin(time * 0.8 + (egg.userData.phase as number)) * 0.04
        })
    } else if (theme === "earth-day") {
        const globe = new THREE.Group()
        const earth = new THREE.Mesh(new THREE.SphereGeometry(1.45, 48, 32), material(colors.secondary, {metalness: 0.08, roughness: 0.48}))
        earth.position.set(-0.2, 0.15, 0)
        globe.add(earth)
        const continents = [
            [-0.7, 0.64, 1.17, 0.5, 0.2], [0.5, 0.22, 1.34, 0.44, 0.24],
            [-0.22, -0.55, 1.3, 0.24, 0.42], [0.82, -0.68, 1.08, 0.24, 0.19],
        ]
        for (const [x, y, z, sx, sy] of continents) {
            const land = addSphere(group, colors.primary, [x, y, z], [sx, sy, 0.08])
            land.rotation.z = x * 0.4
            group.remove(land)
            globe.add(land)
        }
        const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.025, 8, 96), material(colors.highlight, {metalness: 0.5}))
        orbit.rotation.x = 0.8
        orbit.rotation.y = -0.25
        orbit.position.set(-0.2, 0.15, 0)
        globe.add(orbit)
        group.add(globe)
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 16), material(0x8fbf87))
        leaf.scale.set(0.48, 1.2, 0.18)
        leaf.rotation.z = -0.8
        leaf.position.set(1.7, 1.25, 0.3)
        group.add(leaf)
        animate = (time) => {
            globe.rotation.y = time * 0.22
            leaf.rotation.z = -0.8 + Math.sin(time * 0.9) * 0.12
        }
    } else if (theme === "pride") {
        const rainbow = [0xe86c73, 0xeaa65d, 0xe5ce74, 0x6eac86, 0x6c9dcc, 0x9b80bd]
        const arch = new THREE.Group()
        for (let arc = 0; arc < rainbow.length; arc++) {
            const radius = 2.05 - arc * 0.21
            const points: THREE.Vector3[] = []
            for (let index = 0; index <= 32; index++) {
                const angle = Math.PI - (index / 32) * Math.PI
                points.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius - 0.45, 0))
            }
            const curve = new THREE.CatmullRomCurve3(points)
            arch.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.065, 8, false), material(rainbow[arc])))
        }
        group.add(arch)
        animate = (time) => {
            arch.rotation.y = Math.sin(time * 0.7) * 0.16
            arch.rotation.z = Math.sin(time * 0.42) * 0.035
        }
    } else if (theme === "halloween") {
        const pumpkin = new THREE.Group()
        for (let index = 0; index < 7; index++) {
            const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.76, 24, 18), material(index % 2 ? 0xd7763e : colors.primary, {roughness: 0.58}))
            lobe.scale.set(0.42, 0.8, 0.75)
            lobe.position.x = Math.sin((index / 7) * Math.PI * 2) * 0.43
            pumpkin.add(lobe)
        }
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.45, 12), material(0x5b7445))
        stem.position.y = 0.78
        stem.rotation.z = -0.18
        pumpkin.add(stem)
        const eyeMaterial = material(0x261629, {emissive: 0xf18c3a, emissiveIntensity: 0.45})
        for (const x of [-0.32, 0.32]) {
            const eye = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 3), eyeMaterial)
            eye.position.set(x, 0.12, 0.61)
            eye.rotation.z = Math.PI
            pumpkin.add(eye)
        }
        const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.09, 0.08), eyeMaterial)
        mouth.position.set(0, -0.24, 0.63)
        pumpkin.add(mouth)
        pumpkin.position.set(-0.3, -0.15, 0)
        group.add(pumpkin)
        const ghost = new THREE.Mesh(new THREE.SphereGeometry(0.58, 32, 24), material(0xd9d8e8, {transparent: true, opacity: 0.85}))
        ghost.scale.set(0.7, 1.15, 0.62)
        ghost.position.set(1.55, 0.9, -0.1)
        group.add(ghost)
        for (const x of [1.4, 1.7]) {
            const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), material(0x242334))
            eye.position.set(x, 1.05, 0.48)
            group.add(eye)
        }
        animate = (time) => {
            pumpkin.rotation.y = Math.sin(time * 0.65) * 0.12
            ghost.position.y = 0.9 + Math.sin(time * 1.2) * 0.2
            ghost.rotation.z = Math.sin(time * 0.8) * 0.08
        }
    }
    return {group, animate}
}

export default function SeasonalScene({theme}: {theme: SeasonalTheme}) {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        if (theme === "default" || !canvasRef.current) return
        const canvas = canvasRef.current
        let renderer: THREE.WebGLRenderer
        try {
            renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true})
        } catch {
            return
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
        renderer.setClearColor(0x000000, 0)
        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100)
        camera.position.set(0, 0, 13)
        scene.add(new THREE.AmbientLight(0xffffff, 2.1))
        const keyLight = new THREE.DirectionalLight(0xfff4df, 3.4)
        keyLight.position.set(-4, 7, 8)
        scene.add(keyLight)
        const rimLight = new THREE.PointLight(palettes[theme].ambient, 30, 24)
        rimLight.position.set(4, 3, 6)
        scene.add(rimLight)

        const seasonalObject = createSeasonalObject(theme, palettes[theme])
        const decoration = seasonalObject.group
        scene.add(decoration)
        const ambientCount = theme === "christmas" ? 90 : 150
        const ambientPositions = new Float32Array(ambientCount * 3)
        const ambientColors = new Float32Array(ambientCount * 3)
        const ambientSpeeds = new Float32Array(ambientCount)
        const ambientPhases = new Float32Array(ambientCount)
        const ambientColorSet = [palettes[theme].primary, palettes[theme].secondary, palettes[theme].highlight]
        for (let index = 0; index < ambientCount; index++) {
            const color = new THREE.Color(ambientColorSet[index % ambientColorSet.length])
            ambientColors[index * 3] = color.r
            ambientColors[index * 3 + 1] = color.g
            ambientColors[index * 3 + 2] = color.b
            ambientSpeeds[index] = 0.0015 + Math.random() * 0.003
            ambientPhases[index] = Math.random() * Math.PI * 2
        }
        const ambientGeometry = new THREE.BufferGeometry()
        ambientGeometry.setAttribute("position", new THREE.BufferAttribute(ambientPositions, 3))
        ambientGeometry.setAttribute("color", new THREE.BufferAttribute(ambientColors, 3))
        const ambientMaterial = new THREE.PointsMaterial({
            size: 0.075,
            vertexColors: true,
            transparent: true,
            opacity: 0.48,
            depthWrite: false,
        })
        const ambientParticles = new THREE.Points(ambientGeometry, ambientMaterial)
        scene.add(ambientParticles)
        const snowCount = theme === "christmas" ? 320 : 0
        const snowPositions = new Float32Array(snowCount * 3)
        const snowSpeeds = new Float32Array(snowCount)
        for (let index = 0; index < snowCount; index++) {
            snowPositions[index * 3] = (Math.random() - 0.5) * 15
            snowPositions[index * 3 + 1] = (Math.random() - 0.5) * 9
            snowPositions[index * 3 + 2] = -1 + Math.random() * 5
            snowSpeeds[index] = 0.006 + Math.random() * 0.014
        }
        let snow: THREE.Points | undefined
        if (snowCount) {
            const geometry = new THREE.BufferGeometry()
            geometry.setAttribute("position", new THREE.BufferAttribute(snowPositions, 3))
            const points = new THREE.PointsMaterial({color: 0xf4f7ff, size: 0.065, transparent: true, opacity: 0.9, depthWrite: false})
            snow = new THREE.Points(geometry, points)
            scene.add(snow)
        }

        let decorationBaseY = 0
        let ambientViewHeight = 0
        const resize = () => {
            const width = window.innerWidth
            const height = window.innerHeight
            renderer.setSize(width, height, false)
            camera.aspect = width / height
            camera.updateProjectionMatrix()
            const viewHeight = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
            const viewWidth = viewHeight * camera.aspect
            ambientViewHeight = viewHeight
            for (let index = 0; index < ambientCount; index++) {
                ambientPositions[index * 3] = (Math.random() - 0.5) * viewWidth
                ambientPositions[index * 3 + 1] = (Math.random() - 0.5) * viewHeight
                ambientPositions[index * 3 + 2] = -3 + Math.random() * 2
            }
            ;(ambientGeometry.attributes.position as THREE.BufferAttribute).needsUpdate = true
            decoration.position.set(camera.aspect < 0.8 ? 0 : viewWidth * 0.27, -viewHeight * 0.14, 0)
            decorationBaseY = decoration.position.y
            decoration.scale.setScalar(camera.aspect < 0.8 ? 0.86 : 1.18)
        }
        resize()
        window.addEventListener("resize", resize)

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        let frame = 0
        const render = () => {
            if (!reducedMotion) {
                frame += 0.01
                decoration.rotation.y = Math.sin(frame * 0.42) * 0.08
                decoration.rotation.z = Math.sin(frame * 0.28) * 0.018
                decoration.position.y = decorationBaseY + Math.sin(frame * 0.6) * 0.05
                seasonalObject.animate(frame)
                const ambientAttribute = ambientGeometry.attributes.position as THREE.BufferAttribute
                for (let index = 0; index < ambientCount; index++) {
                    const yIndex = index * 3 + 1
                    ambientPositions[yIndex] -= ambientSpeeds[index]
                    ambientPositions[index * 3] += Math.sin(frame * 0.5 + ambientPhases[index]) * 0.0015
                    if (ambientPositions[yIndex] < -ambientViewHeight / 2) {
                        ambientPositions[yIndex] = ambientViewHeight / 2
                    }
                }
                ambientAttribute.needsUpdate = true
                ambientMaterial.opacity = 0.38 + Math.sin(frame * 1.5) * 0.08
                if (snow) {
                    const positions = snow.geometry.attributes.position as THREE.BufferAttribute
                    for (let index = 0; index < snowCount; index++) {
                        const yIndex = index * 3 + 1
                        positions.array[yIndex] -= snowSpeeds[index]
                        positions.array[index * 3] += Math.sin(frame + index) * 0.0015
                        if (positions.array[yIndex] < -5) positions.array[yIndex] = 5
                    }
                    positions.needsUpdate = true
                }
            }
            renderer.render(scene, camera)
        }
        if (reducedMotion) render()
        else renderer.setAnimationLoop(render)

        return () => {
            window.removeEventListener("resize", resize)
            renderer.setAnimationLoop(null)
            scene.traverse((object) => {
                if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.LineSegments) {
                    object.geometry.dispose()
                    const materials = Array.isArray(object.material) ? object.material : [object.material]
                    materials.forEach((entry) => entry.dispose())
                }
            })
            renderer.dispose()
        }
    }, [theme])

    if (theme === "default") return null
    return <canvas ref={canvasRef} className="seasonal-scene" aria-hidden="true" />
}
