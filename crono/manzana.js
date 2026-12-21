/* Crono · Las tres miniaturas comparten proyección, iluminación y control.
   Cada píxel opaco de un objeto aporta sus dos caras y los bordes expuestos.
   Para el bloque se mapean seis texturas completas sobre bases ortogonales. */
(() => {
  "use strict";
  const types = {
    apple: { file: "manzana-dorada.png", yaw: -0.34, pitch: -0.13, size: 0.78 },
    armor: { file: "armor-texture.png", yaw: -0.38, pitch: -0.15, size: 0.8 },
    netherrack: {
      file: "netherrack-texture.png",
      yaw: -0.67,
      pitch: 0.44,
      size: 0.82,
    },
  };
  function mesh(kind, rgba) {
    const faces = [];
    const pixel = (x, y) =>
      x >= 0 && y >= 0 && x < 16 && y < 16 && rgba[(y * 16 + x) * 4 + 3] > 79
        ? Array.from(rgba.subarray((y * 16 + x) * 4, (y * 16 + x) * 4 + 3))
        : null;
    const quad = (normal, color, a, b, c, d) =>
      faces.push({ normal, color, points: [a, b, c, d] });
    const bases = [
      [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ],
      [
        [-1, 0, 0],
        [0, 1, 0],
        [0, 0, -1],
      ],
      [
        [0, 0, -1],
        [0, 1, 0],
        [1, 0, 0],
      ],
      [
        [0, 0, 1],
        [0, 1, 0],
        [-1, 0, 0],
      ],
      [
        [1, 0, 0],
        [0, 0, -1],
        [0, 1, 0],
      ],
      [
        [1, 0, 0],
        [0, 0, 1],
        [0, -1, 0],
      ],
    ];
    for (let j = 0; j < 16; j++)
      for (let i = 0; i < 16; i++) {
        const c = pixel(i, j);
        if (!c) continue;
        const x = i - 8,
          y = 7 - j;
        if (kind === "netherrack") {
          for (const [u, v, n] of bases) {
            const point = (a, b) =>
              n.map((q, index) => 8 * q + u[index] * a + v[index] * b);
            quad(
              n,
              c,
              point(x, y),
              point(x + 1, y),
              point(x + 1, y + 1),
              point(x, y + 1),
            );
          }
        } else {
          const z = kind === "armor" ? 1.14 : 0.95;
          for (const s of [-1, 1]) {
            const X = x + (s + 1) / 2,
              Y = y + (s + 1) / 2;
            quad(
              [0, 0, s],
              c,
              [x, y, s * z],
              [x + 1, y, s * z],
              [x + 1, y + 1, s * z],
              [x, y + 1, s * z],
            );
            if (!pixel(i + s, j))
              quad(
                [s, 0, 0],
                c,
                [X, y, -z],
                [X, y, z],
                [X, y + 1, z],
                [X, y + 1, -z],
              );
            if (!pixel(i, j - s))
              quad(
                [0, s, 0],
                c,
                [x, Y, -z],
                [x, Y, z],
                [x + 1, Y, z],
                [x + 1, Y, -z],
              );
          }
        }
      }
    if (!faces.length) throw Error("Textura vacía");
    return faces;
  }
  // Z-buffer por fragmento para que los laterales de la extrusión no atraviesen el frente.
  function triangle(a, b, c, color, buffer, depth, w) {
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))),
      y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])));
    const x1 = Math.min(w - 1, Math.ceil(Math.max(a[0], b[0], c[0]))),
      y1 = Math.min(w - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    const bx = b[0] - a[0],
      by = b[1] - a[1],
      cx = c[0] - a[0],
      cy = c[1] - a[1],
      det = bx * cy - by * cx;
    if (Math.abs(det) < 1e-6) return;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - a[0],
          dy = y + 0.5 - a[1];
        const u = (dx * cy - dy * cx) / det,
          v = (dy * bx - dx * by) / det;
        if (u < -1e-6 || v < -1e-6 || u + v > 1.000001) continue;
        const p = y * w + x,
          z = a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * v;
        if (depth[p] >= z) continue;
        depth[p] = z;
        buffer[4 * p] = color[0];
        buffer[4 * p + 1] = color[1];
        buffer[4 * p + 2] = color[2];
        buffer[4 * p + 3] = 255;
      }
  }
  function project(faces, yaw, pitch) {
    const sy = Math.sin(yaw),
      cy = Math.cos(yaw),
      sp = Math.sin(pitch),
      cp = Math.cos(pitch);
    const turn = ([x, y, z]) => [
      x * cy + z * sy,
      y * cp - (z * cy - x * sy) * sp,
      y * sp + (z * cy - x * sy) * cp,
    ];
    let minX = Infinity,
      maxX = -Infinity,
      minY = Infinity,
      maxY = -Infinity;
    const visible = [];
    for (const f of faces) {
      const [x, y, z] = turn(f.normal);
      // Proyección oblicua suave. El test incluye el desplazamiento del plano.
      if (z * 65 <= f.normal.reduce((s, n, i) => s + n * f.points[0][i], 0))
        continue;
      const light =
        0.65 + 0.4 * Math.max(0, -0.28 * x + 0.7 * y + 0.65 * z) + 0.105 * z;
      const color = f.color.map((q) => Math.round(q * light));
      const points = f.points.map((p) => {
        const [a, b, c] = turn(p),
          k = 65 / (65 - c),
          u = a * k,
          v = -b * k;
        minX = Math.min(minX, u);
        maxX = Math.max(maxX, u);
        minY = Math.min(minY, v);
        maxY = Math.max(maxY, v);
        return [u, v, k];
      });
      visible.push({ points, color });
    }
    return {
      visible,
      span: Math.max(maxX - minX, maxY - minY),
      center: [(maxX + minX) / 2, (maxY + minY) / 2],
    };
  }
  async function init(control) {
    const kind = control.dataset.model,
      def = types[kind];
    const canvas = control.querySelector("canvas"),
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    const img = new Image();
    img.src = "assets/" + def.file;
    await img.decode();
    if (img.width !== 16 || img.height !== 16) return;
    const temp = document.createElement("canvas");
    temp.width = temp.height = 16;
    const read = temp.getContext("2d");
    read.drawImage(img, 0, 0);
    const faces = mesh(kind, read.getImageData(0, 0, 16, 16).data);
    let { yaw, pitch } = def,
      drag = null,
      scheduled = false;
    const initialSpan = project(faces, yaw, pitch).span;
    const paint = () => {
      scheduled = false;
      const w = Math.max(
        2,
        Math.round(
          control.clientWidth * Math.min(3, Math.max(2, devicePixelRatio || 1)),
        ),
      );
      if (canvas.width !== w) canvas.width = canvas.height = w;
      const { visible, span, center } = project(faces, yaw, pitch);
      const k = w * Math.min(def.size / initialSpan, 0.91 / span);
      const pixels = ctx.createImageData(w, w),
        depth = new Float32Array(w * w);
      for (const f of visible) {
        const [a, b, c, d] = f.points.map(([x, y, z]) => [
          w * 0.5 + (x - center[0]) * k,
          w * 0.5 + (y - center[1]) * k,
          z,
        ]);
        triangle(a, b, c, f.color, pixels.data, depth, w);
        triangle(a, c, d, f.color, pixels.data, depth, w);
      }
      ctx.putImageData(pixels, 0, 0);
    };
    const queue = () => {
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(paint);
      }
    };
    paint();
    canvas.hidden = false;
    control.querySelector("img").hidden = true;
    control.classList.add("is-ready");
    control.onpointerdown = (e) => {
      if (e.button !== 0 || !e.isPrimary) return;
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
      control.classList.add("dragging");
      control.focus({ preventScroll: true });
      control.setPointerCapture(e.pointerId);
    };
    const clamp = (v) => Math.max(-1.52, Math.min(1.52, v));
    control.onpointermove = (e) => {
      if (drag?.id !== e.pointerId) return;
      yaw += (e.clientX - drag.x) * 0.018;
      pitch = clamp(pitch + (e.clientY - drag.y) * 0.018);
      drag.x = e.clientX;
      drag.y = e.clientY;
      queue();
    };
    control.onpointerup =
      control.onpointercancel =
      control.onlostpointercapture =
        () => {
          drag = null;
          control.classList.remove("dragging");
        };
    control.onkeydown = (e) => {
      const deltas = {
        ArrowLeft: [-0.18, 0],
        ArrowRight: [0.18, 0],
        ArrowUp: [0, -0.18],
        ArrowDown: [0, 0.18],
      };
      if (e.key === "Home") ({ yaw, pitch } = def);
      else if (Object.hasOwn(deltas, e.key)) {
        yaw += deltas[e.key][0];
        pitch = clamp(pitch + deltas[e.key][1]);
      } else return;
      e.preventDefault();
      queue();
    };
    if ("ResizeObserver" in window) new ResizeObserver(queue).observe(control);
    window.addEventListener("resize", queue, { passive: true });
  }
  document.querySelectorAll(".apple-control").forEach((control) => {
    init(control)
      .catch(() => {})
      .finally(() => {
        if (control.classList.contains("is-ready")) return;
        control.classList.add("static");
        control.setAttribute(
          "aria-label",
          control.querySelector("img").alt + " · imagen fija",
        );
      });
  });
})();
