// Renders one kit view as a still: ?kit=butter-bot&view=robot&yaw=0&pitch=0.12&dist=1050
// Sets document.body.dataset.ready = "true" once the frame is drawn.
import '../src/index.css'
import * as THREE from 'three'
import { butterBot } from '../src/three/kits/butterBot'
import { ModelBuilder, readPalette } from '../src/three/parts'

const params = new URLSearchParams(location.search)
const view = butterBot.views.find((v) => v.id === (params.get('view') ?? 'robot')) ?? butterBot.views[0]
const num = (name: string, fallback: number) => Number(params.get(name) ?? fallback)
const yaw = num('yaw', 0)
const pitch = num('pitch', 0.12)
const dist = num('dist', view.dist)
const [tx, ty, tz] = [num('tx', view.target[0]), num('ty', view.target[1]), num('tz', view.target[2])]

const stage = document.getElementById('stage') as HTMLDivElement
stage.className = 'kit-stage'
stage.style.cssText = 'position:fixed;inset:0;border:0;border-radius:0;box-shadow:none;aspect-ratio:auto'

await document.fonts.ready
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
renderer.setPixelRatio(1)
renderer.setSize(innerWidth, innerHeight)
stage.append(renderer.domElement)

const palette = readPalette()
const scene = new THREE.Scene()
scene.add(new THREE.HemisphereLight('white', new THREE.Color(palette.muted), 0.78 * Math.PI))
const sun = new THREE.DirectionalLight('white', 0.5 * Math.PI)
sun.position.set(300, 800, 600)
scene.add(sun)
const rim = new THREE.DirectionalLight('white', 0.18 * Math.PI)
rim.position.set(-500, -200, -600)
scene.add(rim)
scene.add(butterBot.build(view.id, new ModelBuilder(palette)))

const camera = new THREE.PerspectiveCamera(28, innerWidth / innerHeight, 10, 20000)
camera.position.set(
  tx + dist * Math.sin(yaw) * Math.cos(pitch),
  ty + dist * Math.sin(pitch),
  tz + dist * Math.cos(yaw) * Math.cos(pitch),
)
camera.lookAt(tx, ty, tz)
renderer.render(scene, camera)
document.body.dataset.ready = 'true'
