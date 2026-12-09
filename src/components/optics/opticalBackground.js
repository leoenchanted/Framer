import { fragmentShader, vertexShader } from './shaders.js';

const defaultAccent = [0.22, 0.36, 0.68];

export function mountOpticalBackground(canvas, dark, lowPower, still) {
  let gl;
  try {
    gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      powerPreference: 'low-power',
    });
  } catch {
    return;
  }
  if (!gl) return;

  const program = gl.createProgram();
  const shaders = [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ].map(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    return shader;
  });
  gl.linkProgram(program);
  shaders.forEach(shader => gl.deleteShader(shader));
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );
  const position = gl.getAttribLocation(program, 'a_pos');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uniforms = Object.fromEntries(
    ['res', 'time', 'mouse', 'vel', 'accent', 'dark', 'ripplePos', 'rippleTime'].map(name => [
      name,
      gl.getUniformLocation(program, 'u_' + name),
    ])
  );

  const events = new AbortController();
  const listener = { passive: true, signal: events.signal };
  const targetMouse = [innerWidth * 0.65, innerHeight * 0.45];
  let mouse = [...targetMouse];
  let accent = [...defaultAccent],
    targetAccent = defaultAccent;
  let currentDark = Number(dark),
    targetDark = currentDark;
  let speed = 0,
    scrollBoost = 0,
    lastScroll = scrollY;
  let ripple = [0, 0],
    rippleTime = 10;
  let time = 0,
    frame = 0,
    nextFrame;

  function draw() {
    const sx = canvas.width / innerWidth,
      sy = canvas.height / innerHeight;
    gl.uniform2f(uniforms.res, canvas.width, canvas.height);
    gl.uniform1f(uniforms.time, time);
    gl.uniform2f(uniforms.mouse, mouse[0] * sx, mouse[1] * sy);
    gl.uniform1f(uniforms.vel, speed);
    gl.uniform3fv(uniforms.accent, accent);
    gl.uniform1f(uniforms.dark, currentDark);
    gl.uniform2f(uniforms.ripplePos, ripple[0] * sx, ripple[1] * sy);
    gl.uniform1f(uniforms.rippleTime, rippleTime);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  function resize() {
    const scale = Math.min(devicePixelRatio || 1, 1.5) * 0.72;
    canvas.width = Math.max(1, Math.floor(innerWidth * scale));
    canvas.height = Math.max(1, Math.floor(innerHeight * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw();
  }

  function animate() {
    nextFrame = requestAnimationFrame(animate);
    if ((lowPower && ++frame % 3 !== 0) || document.hidden || gl.isContextLost()) return;
    mouse = mouse.map((value, i) => value + (targetMouse[i] - value) * 0.08);
    accent = accent.map((value, i) => value + (targetAccent[i] - value) * 0.05);
    speed *= 0.92;
    scrollBoost *= 0.92;
    time += 0.016 + scrollBoost * 0.025;
    rippleTime = Math.min(10, rippleTime + 0.028);
    currentDark += (targetDark - currentDark) * 0.08;
    draw();
  }

  resize();
  window.addEventListener('resize', resize, listener);
  if (!still) {
    window.addEventListener(
      'pointermove',
      event => {
        const x = event.clientX,
          y = innerHeight - event.clientY;
        speed = Math.min(1.5, speed + Math.hypot(x - targetMouse[0], y - targetMouse[1]) * 0.004);
        targetMouse[0] = x;
        targetMouse[1] = y;
      },
      listener
    );
    window.addEventListener(
      'pointerdown',
      event => {
        ripple = [event.clientX, innerHeight - event.clientY];
        rippleTime = 0;
      },
      listener
    );
    window.addEventListener(
      'scroll',
      () => {
        scrollBoost = Math.min(1.5, scrollBoost + Math.abs(scrollY - lastScroll) * 0.015);
        lastScroll = scrollY;
      },
      listener
    );
    nextFrame = requestAnimationFrame(animate);
  }

  return {
    setTheme(isDark) {
      targetDark = Number(isDark);
      if (still) {
        currentDark = targetDark;
        draw();
      }
    },
    setAccent(rgb) {
      targetAccent = rgb || defaultAccent;
    },
    setLowPower(flag) {
      lowPower = flag;
    },
    dispose() {
      events.abort();
      cancelAnimationFrame(nextFrame);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
