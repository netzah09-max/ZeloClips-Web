const $ = (s) => document.querySelector(s),
  main = $("main"),
  modal = $("dialog");
let worker;
$("nav").innerHTML =
  '<a href="#home" class="active"><i data-lucide="house"></i>Home</a><a href="#clips"><i data-lucide="clapperboard"></i>My Clips</a>';
main.innerHTML = `<div class="hero"><canvas></canvas><div class="badge"><i data-lucide="scissors"></i> Browser clip editor</div><h1>Turn long videos<br>into <span>viral shorts.</span></h1><p>Trim and reframe videos for Shorts, TikTok, and Reels.</p>
<div class="composer"><form class="bar" id="youtube"><svg width="26" height="20" viewBox="0 0 26 20"><rect y="1" width="26" height="18" rx="5" fill="#ff1740"/><path fill="white" d="M10 6L17 10L10 14Z"/></svg><input required id="url" aria-label="YouTube link" placeholder="Paste a YouTube link here…"><button class="primary" id="import">Import video</button></form>
<div class="tools"><input id="file" hidden type="file" accept=".mp4,.mov,.webm"><button id="choose"><i data-lucide="upload"></i>Upload video</button><small>MP4, MOV or WebM</small><span class="grow"></span><button id="guide">How it works</button></div>
<p id="notice" role="status" style="font-size:13px;margin:0 8px 10px">YouTube imports use ZeloClips on this PC. Only import videos you have permission to use.</p></div></div>
<section hidden id="editor"><h2 id="title"></h2><video playsinline controls></video><div class="fields"><label>Start in seconds<input type="number" step=".01" id="a"></label><label>End in seconds<input type="number" step=".01" id="b"></label><button id="start">Start at playhead</button><button id="end">End at playhead</button><label>Aspect ratio<select id="layout"><option value="720x1280">Vertical · 9:16</option><option value="1280x720">Landscape · 16:9</option><option value="720x720">Square · 1:1</option><option value="original">Original</option></select></label><button id="preview">Play selection</button></div><button class="primary" id="export">Export MP4</button><p id="status" role="status"></p></section>
<section id="clips"><h2>My clips</h2><div class="empty">Your exports will appear here for this session.</div><div class="grid"></div></section>`;
waves();
lucide.createIcons();
const video = $("video"),
  file = $("#file"),
  a = $("#a"),
  b = $("#b"),
  out = $("#status"),
  button = $("#export");
$("#choose").onclick = () => file.click();
const local = location.hostname === "127.0.0.1",
  notice = $("#notice"),
  linkField = $("#url");
$("#guide").onclick = () => $("header a").click();
let studio;
const openStudio = document.createElement("button");
openStudio.className = "primary";
openStudio.style.margin = "10px auto";
openStudio.textContent = "Open AI studio";
notice.after(openStudio);
const statusLine = document.createElement("p");
statusLine.style.cssText = "text-align:center;font-size:13px;margin:10px";
openStudio.after(statusLine);
async function findStudio() {
  try {
    const r = await fetch(
      "https://raw.githubusercontent.com/netzah09-max/ZeloClips-Web/main/host.json?t=" +
        Date.now(),
      { cache: "no-store" },
    );
    const data = await r.json();
    if (
      /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(data.url) &&
      Date.now() < data.until
    )
      return data.url;
  } catch {}
  return null;
}
const offline =
  "The AI host is offline. You can still upload and trim a video in this browser.";
async function launchStudio(id) {
  statusLine.textContent = "Checking AI studio availability…";
  studio = await findStudio();
  if (!studio) {
    statusLine.textContent = offline;
    return;
  }
  location.assign(studio + (id ? "/?yt=" + id + "#new" : "/#new"));
}
openStudio.onclick = () => launchStudio();
notice.textContent =
  "Sign in to generate AI clips. Only import videos you have permission to use.";
$("#import").textContent = "Generate Clips";
if (local && /^#yt=[\w-]{11}$/.test(location.hash)) {
  linkField.value = "https://www.youtube.com/watch?v=" + location.hash.slice(4);
  notice.textContent =
    "Confirm you have permission to process this video, then click Import video to start.";
  linkField.focus();
}
$("#youtube").onsubmit = async (e) => {
  e.preventDefault();
  if (worker) return;
  const match = linkField.value
    .trim()
    .match(
      /^(?:https?:\/\/)?(?:(?:www\.|m\.|music\.)?youtube\.com\/(?:watch\?.*?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([\w-]{11})(?:[?&#/]|$)/i,
    );
  if (!match) {
    notice.textContent = "Enter a valid YouTube video or Shorts link.";
    return;
  }
  const id = match[1];
  if (!local) {
    return launchStudio(id);
  }
  $("#import").disabled = $("#choose").disabled = true;
  notice.textContent = "Importing from YouTube… Keep this tab open.";
  try {
    const r = await fetch("/api/youtube", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!r.ok) throw Error((await r.json()).error || "Import failed.");
    const dt = new DataTransfer();
    dt.items.add(
      new File(
        [await r.blob()],
        decodeURIComponent(r.headers.get("X-Video-Title") || id) + ".mp4",
        { type: "video/mp4" },
      ),
    );
    file.files = dt.files;
    file.onchange();
    notice.textContent =
      "Video imported. Select the start and end times below.";
  } catch (err) {
    notice.textContent =
      err.message + " You can upload the original video instead.";
  } finally {
    $("#import").disabled = $("#choose").disabled = false;
  }
};
file.onchange = () => {
  if (!file.files.length) return;
  URL.revokeObjectURL(video.src);
  video.src = URL.createObjectURL(file.files[0]);
  $("#title").textContent = file.files[0].name;
  $("#editor").hidden = false;
  $("#editor").scrollIntoView();
  out.textContent = "";
};
video.onloadedmetadata = () => {
  a.value = 0;
  b.value = Math.min(video.duration, 60).toFixed(2);
};
video.onerror = () =>
  (out.textContent = "Preview unavailable. Try an H.264 MP4.");
$("#start").onclick = () => (a.value = video.currentTime.toFixed(2));
$("#end").onclick = () => (b.value = video.currentTime.toFixed(2));
function valid() {
  out.textContent = "";
  if (+a.value >= 0 && +b.value > +a.value && +b.value <= video.duration + 0.01)
    return true;
  out.textContent = "Choose a valid start and end within the video.";
}
$("#preview").onclick = () => {
  if (valid()) {
    video.currentTime = +a.value;
    video.ontimeupdate = () => {
      if (video.currentTime >= +b.value) {
        video.pause();
        video.ontimeupdate = null;
      }
    };
    video.play();
  }
};
function finish(msg) {
  worker.terminate();
  worker = null;
  button.textContent = "Export MP4";
  $("#choose").disabled = false;
  out.textContent = msg;
}
button.onclick = () => {
  if (worker) return finish("Export cancelled.");
  if (!valid()) return;
  video.pause();
  worker = new Worker("export.js");
  button.textContent = "Cancel export";
  $("#choose").disabled = true;
  out.textContent = "Loading video engine…";
  worker.onerror = () =>
    finish("Could not load video engine. Check your connection and retry.");
  worker.onmessage = ({ data }) => {
    if (typeof data === "string") {
      out.textContent = data;
      return;
    }
    if (data.error) return finish("Export failed. " + data.error);
    const url = URL.createObjectURL(data);
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML =
      '<video controls playsinline src="' +
      url +
      '"></video><br><br><a class="primary" download="ZeloClip.mp4" href="' +
      url +
      '">Download MP4</a>';
    $(".empty").hidden = true;
    $(".grid").prepend(card);
    finish("Export complete.");
    card.scrollIntoView();
  };
  worker.postMessage({
    file: file.files[0],
    a: +a.value,
    b: +b.value,
    layout: $("#layout").value,
  });
};
$("#layout").value = localStorage.layout || "720x1280";
document.addEventListener("click", (e) => {
  const link = e.target.closest("a");
  if (!e.target.closest(".mobile")) document.body.classList.remove("open");
  if (!link || link.hasAttribute("download")) return;
  e.preventDefault();
  if (link.hash === "#new") return linkField.focus();
  if (link.hash === "#home") return scrollTo(0, 0);
  if (link.hash === "#clips") return $("#clips").scrollIntoView();
  modal.innerHTML =
    (link.hash === "#settings"
      ? "<h2>Settings</h2><label>Default aspect ratio<select>" +
        $("#layout").innerHTML +
        "</select></label><br>"
      : "<h2>Quick guide</h2><p>Choose a video, set the start and end in seconds, then export and download your MP4 before closing this tab. Layouts use a center crop. Smaller files work best on mobile.</p><p>This browser edition supports manual editing. For AI generation, paste an authorized YouTube link or choose Open AI studio. Sign in and confirm your settings before starting. The AI studio is available while the host is online.</p>") +
    '<button class="primary" onclick="modal.close()">Done</button>';
  if (modal.querySelector("select")) {
    let s = modal.querySelector("select");
    s.value = $("#layout").value;
    s.onchange = () => (localStorage.layout = $("#layout").value = s.value);
  }
  modal.showModal();
});
