function waves() {
  const canvas = $("canvas"),
    ctx = canvas.getContext("2d");
  function draw() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    canvas.width = w * 2;
    canvas.height = h * 2;
    ctx.scale(2, 2);
    let rand = 77,
      r = () => (rand = (rand * 16807) % 2147483647) / 2147483647;
    for (let side of [0, 1]) {
      ctx.save();
      if (side) {
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
      }
      const grad = ctx.createLinearGradient(0, 0, w * 0.49, 0);
      grad.addColorStop(0, "#7c32ff");
      grad.addColorStop(0.3, "#b076ff");
      grad.addColorStop(0.79, "#6624ff00");
      grad.addColorStop(1, "#00000000");
      ctx.strokeStyle = grad;
      ctx.globalCompositeOperation = "lighter";
      for (let k = 0; k < 110; k++) {
        ctx.beginPath();
        ctx.globalAlpha = 0.03 + r() * 0.14;
        ctx.lineWidth = 0.3 + r() * 0.7;
        for (let x = 0; x < w * 0.5; x += 2) {
          let a = x / w,
            t = k / 110,
            y =
              h *
              (0.53 +
                0.118 * Math.sin(a * 14 - 1.45 + side * 0.6) +
                0.091 * Math.sin(22 * a + side * 0.4 + t * 2.2) +
                (t - 0.5) * (0.11 + 0.19 * Math.cos(19 * a + side)));
          if (x < w * 0.38) ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      for (let i = 0; i < 780; i++) {
        let x = r() * w * 0.49,
          y = h * (0.1 + 0.76 * r()),
          s = r() ** 4 * 1.65 + 0.25;
        ctx.globalAlpha =
          r() * 0.85 * (1 - x / (w * 0.5)) * Math.sin((y / h) * Math.PI);
        ctx.fillStyle = i % 3 ? "#ac6cff" : "#e2c6ff";
        ctx.beginPath();
        ctx.arc(x, y, s, 0, 7);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  draw();
  window.onresize = draw;
}
