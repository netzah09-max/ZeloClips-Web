const base =
  "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.";
onmessage = async ({ data: { file, a, b, layout } }) => {
  try {
    importScripts(base + "js");
    const core = await createFFmpegCore({
      mainScriptUrlOrBlob:
        base + "js#" + btoa(JSON.stringify({ wasmURL: base + "wasm" })),
    });
    core.FS.writeFile("in", new Uint8Array(await file.arrayBuffer()));
    postMessage("Rendering MP4…");
    const [w, h] = layout.split("x");
    const vf =
      layout === "original"
        ? "scale=trunc(iw/2)*2:trunc(ih/2)*2"
        : "scale=" +
          w +
          ":" +
          h +
          ":force_original_aspect_ratio=increase,crop=" +
          w +
          ":" +
          h;
    const code = core.exec(
      "-ss",
      String(a),
      "-i",
      "in",
      "-t",
      String(b - a),
      "-vf",
      vf,
      "-c:v",
      "libx264",
      "-preset",
      "ultrafast",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-movflags",
      "+faststart",
      "out.mp4",
    );
    if (code) throw Error("Try a smaller H.264 MP4 file.");
    postMessage(new Blob([core.FS.readFile("out.mp4")], { type: "video/mp4" }));
  } catch (e) {
    postMessage({ error: e.message });
  }
};
