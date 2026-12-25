// The scene of post 168: a pinhole camera, its near plane with the projected landmarks, and the 3D face.
import { basis, triangles, vertices } from './face-model';

type Vec = [number, number, number];
type Rgb = [number, number, number];

const FACE: Vec[] = Array.from({ length: vertices.length / 3 }, (_, i) =>
  [vertices[i * 3] / 100, vertices[i * 3 + 1] / 100, vertices[i * 3 + 2] / 100]);
const CAMERA_Z = 28; // cm in front of the face
const NEAR_Z = 17;
const HALF_W = 4.3, HALF_H = 4.6; // near plane size
const INK = '#04140d';
const SHADE: Rgb[] = [[0, 48, 31], [0, 118, 76], [0, 176, 112], [96, 222, 168], [226, 255, 240]];
const BODY: Rgb[] = [[4, 20, 13], [12, 36, 25], [30, 66, 49], [64, 108, 87], [120, 160, 140]];

const rotate = ([x, y, z]: Vec, yaw: number, pitch: number): Vec => {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x1 = x * cy + z * sy, z1 = z * cy - x * sy;
  return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
};
const unit = ([x, y, z]: Vec): Vec => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
const LIGHT = unit([-0.62, 0.62, 0.48]);
const HALFWAY = unit([LIGHT[0], LIGHT[1], LIGHT[2] + 1]);

const ramp = (stops: Rgb[], t: number) => {
  const at = Math.min(Math.max(t, 0), 0.9999) * (stops.length - 1), i = Math.floor(at);
  return `rgb(${stops[i].map((c, k) => Math.round(c + (stops[i + 1][k] - c) * (at - i)))})`;
};

// Seen from the side and a little above. Returns screen x, y (cm, y down) and depth towards the viewer.
const DISTANCE = 95;
const toView = ([x, y, z]: Vec) => rotate([x, y, z - 13.5], -0.88, 0.17);
const flatten = ([x, y, z]: Vec): Vec => { const k = DISTANCE / (DISTANCE - z); return [x * k, -y * k, z]; };

// Camera body: a box, and a lens barrel whose mouth is the pinhole.
const ring = (r: number, z: number): Vec[] =>
  Array.from({ length: 24 }, (_, i) => [r * Math.cos(i * Math.PI / 12), r * Math.sin(i * Math.PI / 12), z]);
const box = (w: number, h: number, y: number, z0: number, z1: number): Vec[][] => {
  const c = (sx: number, sy: number, z: number): Vec => [sx * w, y + sy * h, z];
  return [
    [c(1, -1, z0), c(-1, -1, z0), c(-1, 1, z0), c(1, 1, z0)], [c(-1, -1, z1), c(1, -1, z1), c(1, 1, z1), c(-1, 1, z1)],
    [c(-1, 1, z0), c(-1, 1, z1), c(1, 1, z1), c(1, 1, z0)], [c(-1, -1, z1), c(-1, -1, z0), c(1, -1, z0), c(1, -1, z1)],
    [c(1, -1, z0), c(1, 1, z0), c(1, 1, z1), c(1, -1, z1)], [c(-1, -1, z1), c(-1, 1, z1), c(-1, 1, z0), c(-1, -1, z0)],
  ];
};
const front = ring(1.9, CAMERA_Z), back = ring(2.1, CAMERA_Z + 2.6);
const CAMERA: Vec[][] = [
  ...box(1.3, 0.5, 3, CAMERA_Z + 3.4, CAMERA_Z + 5.6),
  ...box(3.9, 2.6, 0, CAMERA_Z + 2.6, CAMERA_Z + 6.2),
  ...front.map((p, i) => { const j = (i + 1) % 24; return [p, front[j], back[j], back[i]]; }),
  [...front].reverse(),
];

export function drawFace(canvas: HTMLCanvasElement, yaw: number, pitch: number) {
  const ratio = Math.min(devicePixelRatio, 2);
  const width = canvas.clientWidth, height = canvas.clientHeight;
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  const g = canvas.getContext('2d')!;
  const scale = Math.min(width / 40, height / 22);
  g.setTransform(ratio * scale, 0, 0, ratio * scale, ratio * (width / 2 + 2.4 * scale), ratio * height / 2);
  g.clearRect(-width, -height, width * 2, height * 2);
  g.lineJoin = 'round';
  const px = 1 / scale;

  const path = (points: Vec[], close = true) => {
    g.beginPath();
    points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    if (close) g.closePath();
  };
  const line = (a: Vec, b: Vec) => { path([a, b], false); g.stroke(); };
  const place = (p: Vec) => flatten(toView(p));

  const solid = (polygons: Vec[][], stops: Rgb[], edge: string, edgeWidth: number) => {
    polygons
      .map((polygon) => {
        const view = polygon.map(toView);
        const [a, b, c] = view;
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        const n = unit([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]);
        const seen = -(n[0] * a[0] + n[1] * a[1] + n[2] * (a[2] - DISTANCE)) > 0;
        const dot = (w: Vec) => Math.max(0, n[0] * w[0] + n[1] * w[1] + n[2] * w[2]);
        const light = seen ? 0.08 + 0.74 * dot(LIGHT) ** 1.3 + 0.3 * dot(HALFWAY) ** 20 : 0;
        return { points: view.map(flatten), light, depth: view.reduce((sum, p) => sum + p[2], 0) / view.length };
      })
      .sort((p, q) => p.depth - q.depth)
      .forEach(({ points, light }) => {
        path(points);
        g.fillStyle = ramp(stops, light);
        g.fill();
        g.strokeStyle = edge;
        g.lineWidth = edgeWidth;
        g.stroke();
      });
  };

  const face = FACE.map((p) => rotate(p, yaw, pitch));
  const eye: Vec = [0, 0, CAMERA_Z];
  const onNear = ([x, y, z]: Vec): Vec => {
    const k = (CAMERA_Z - NEAR_Z) / (CAMERA_Z - z);
    return [x * k, y * k, NEAR_Z];
  };
  const corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]): Vec => [x * HALF_W, y * HALF_H, NEAR_Z]);

  // View volume behind the face
  g.strokeStyle = INK;
  g.lineWidth = 1.5 * px;
  g.setLineDash([5 * px, 6 * px]);
  const reach = (CAMERA_Z - 2) / (CAMERA_Z - NEAR_Z);
  corners.forEach((c) => line(place(c), place([c[0] * reach, c[1] * reach, 2])));
  g.setLineDash([]);

  const mesh: Vec[][] = [];
  for (let i = 0; i < triangles.length; i += 3) mesh.push([face[triangles[i]], face[triangles[i + 1]], face[triangles[i + 2]]]);
  solid(mesh, SHADE, 'rgb(4 20 13 / .3)', 0.7 * px);

  // Pose landmarks, joined to their image on the near plane
  g.strokeStyle = 'rgb(4 20 13 / .3)';
  g.lineWidth = 0.8 * px;
  basis.forEach((i) => line(place(face[i]), place(onNear(face[i]))));

  path(corners.map(place));
  g.fillStyle = 'rgb(255 255 255 / .82)';
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 2.5 * px;
  g.stroke();
  const dot = (p: Vec, radius: number, colour: string) => {
    const [x, y] = place(p);
    g.beginPath();
    g.arc(x, y, radius, 0, Math.PI * 2);
    g.fillStyle = colour;
    g.fill();
  };
  face.forEach((p) => dot(onNear(p), Math.max(0.055, 0.7 * px), '#00a86b'));
  basis.forEach((i) => dot(onNear(face[i]), Math.max(0.12, 1.3 * px), INK));

  g.strokeStyle = INK;
  g.lineWidth = 1.5 * px;
  corners.forEach((c) => line(place(c), place(eye)));
  solid(CAMERA, BODY, INK, 0.8 * px);
}
