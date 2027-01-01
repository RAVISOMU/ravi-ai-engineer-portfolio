(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const $$ = (s) => [...document.querySelectorAll(s)];
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const cards = $$(".project-card,.expertise-card,.experience-card,.education-card,.certification-card,.about-card,.principle");

  // 3D entrance as content scrolls into view
  const blocks = [...new Set([...cards, ...$$(".section-heading,.approach-left,.contact-section>*,.hero-copy>*")])];
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.classList.remove("wait3d");
      e.target.animate([
        { opacity: 0, transform: "perspective(900px) translate3d(0,60px,-180px) rotateX(22deg)" },
        { opacity: 1, transform: "perspective(900px) translate3d(0,0,0) rotateX(0)" }
      ], { duration: 800, easing: "cubic-bezier(.2,.7,.2,1)" });
    }), { threshold: 0.08 });
    blocks.forEach((b) => { b.classList.add("wait3d"); io.observe(b); });
  }

  // Tilt on hover, press on click
  if (fine) cards.forEach((c) => {
    c.classList.add("tilt");
    const max = c.offsetWidth > 600 ? 3 : 9;
    let x = 0, y = 0;
    const set = (z) => c.style.transform = `perspective(900px) rotateX(${y * max}deg) rotateY(${x * max}deg) translateZ(${z}px)`;
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      x = (e.clientX - r.left) / r.width - 0.5;
      y = 0.5 - (e.clientY - r.top) / r.height;
      set(12);
    });
    c.addEventListener("pointerdown", () => set(-14));
    c.addEventListener("pointerup", () => set(12));
    c.addEventListener("pointerleave", () => c.style.transform = "");
  });

  // Flip-in when a case study is opened
  $$("details").forEach((d) => d.addEventListener("toggle", () => {
    if (d.open) d.querySelector(".details-body")?.animate(
      [{ opacity: 0, transform: "perspective(700px) rotateX(-35deg)", transformOrigin: "top" },
       { opacity: 1, transform: "none", transformOrigin: "top" }], { duration: 450, easing: "ease-out" });
  }));

  let mx = 0, my = 0;
  const hero = document.querySelector(".hero-visual");
  addEventListener("pointermove", (e) => {
    mx = e.clientX / innerWidth - 0.5;
    my = e.clientY / innerHeight - 0.5;
    if (hero && fine && innerWidth > 1000)
      hero.style.transform = `perspective(900px) rotateY(${mx * 18}deg) rotateX(${-my * 14}deg)`;
  });

  // 3D background: the camera travels down through it as you scroll
  if (!window.THREE) return;
  const T = THREE, canvas = document.createElement("canvas");
  canvas.id = "bg3d";
  canvas.setAttribute("aria-hidden", "true");
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { return; }
  document.body.prepend(canvas);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(55, 1, 0.1, 120);
  scene.fog = new T.Fog(0x080d18, 10, 45);

  const pos = new Float32Array(4500);
  for (let i = 0; i < pos.length; i += 3) {
    pos[i] = (Math.random() - 0.5) * 50;
    pos[i + 1] = 12 - Math.random() * 95;
    pos[i + 2] = (Math.random() - 0.5) * 30;
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(pos, 3));
  scene.add(new T.Points(geo, new T.PointsMaterial({ color: 0x72a8ff, size: 0.09 })));

  const kinds = [new T.IcosahedronGeometry(3, 1), new T.TorusKnotGeometry(2, 0.5, 90, 12),
    new T.TorusGeometry(2.6, 0.7, 12, 40), new T.OctahedronGeometry(3), new T.BoxGeometry(3.5, 3.5, 3.5)];
  const shapes = [...Array(10)].map((_, i) => {
    const m = new T.Mesh(kinds[i % 5], new T.MeshBasicMaterial({
      color: [0x72a8ff, 0x72eadb, 0xa69bff][i % 3], wireframe: true, transparent: true, opacity: 0.22 }));
    m.position.set((i % 2 ? -1 : 1) * 11, -i * 8, -6 - (i % 3) * 3);
    scene.add(m);
    return m;
  });

  const resize = () => {
    renderer.setSize(innerWidth, innerHeight, false);
    cam.aspect = innerWidth / innerHeight;
    cam.updateProjectionMatrix();
  };
  addEventListener("resize", resize);
  resize();
  renderer.setAnimationLoop((t) => {
    const p = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
    cam.position.x += (mx * 3 - cam.position.x) * 0.05;
    cam.position.y += (-p * 70 - my * 2 - cam.position.y) * 0.08;
    cam.position.z = 16;
    shapes.forEach((s, i) => { s.rotation.x = t / 5000 + i; s.rotation.y = t / 7000 + p * 6; });
    renderer.render(scene, cam);
  });
})();
