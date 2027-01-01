(() => {
  const FILE = "assets/Ravi_Somu_AI_Engineer.pdf"; // change this if your file has another name
  const NAME = "Ravi_Somu_AI_Engineer.pdf";
  const CDN = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
  const dialog = document.createElement("dialog");
  if (!dialog.showModal) return;
  dialog.className = "resume-modal";
  dialog.setAttribute("aria-label", "Resume");
  dialog.innerHTML = `<div class="resume-bar"><b>Resume</b>
    <a class="button button-primary" href="${FILE}" download="${NAME}" target="_blank" rel="noopener noreferrer">Download</a>
    <button type="button" class="button button-secondary">Close</button></div>
    <div class="resume-pages" tabindex="0"></div>`;
  document.body.append(dialog);
  const pages = dialog.querySelector(".resume-pages");
  dialog.querySelector("button").onclick = () => dialog.close();
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });

  const loadLibrary = () => new Promise((resolve, reject) => {
    if (window.pdfjsLib) return resolve();
    const s = document.createElement("script");
    s.src = CDN + "pdf.min.js";
    s.onload = resolve;
    s.onerror = () => { s.remove(); reject(); };
    document.head.append(s);
  });

  // Browser's built-in PDF viewer, used when pdf.js cannot read the file
  const showFrame = () => {
    const frame = document.createElement("iframe");
    frame.src = FILE;
    frame.title = "Resume";
    frame.style.cssText = "width:100%;height:100%;border:0";
    pages.replaceChildren(frame);
  };

  let started = false;
  async function render() {
    if (started) return;
    started = true;
    if (location.protocol === "file:") return showFrame();
    pages.textContent = "Loading resume…";
    try {
      await loadLibrary();
      pdfjsLib.GlobalWorkerOptions.workerSrc = CDN + "pdf.worker.min.js";
      const pdf = await pdfjsLib.getDocument({ url: FILE, isEvalSupported: false }).promise;
      pages.textContent = "";
      for (let n = 1; n <= pdf.numPages; n++) {
        const page = await pdf.getPage(n);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        pages.append(canvas);
        await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
      }
    } catch (error) {
      console.warn("Resume preview:", error);
      if (error && error.name === "MissingPDFException") {
        started = false;
        pages.textContent = `Resume file not found at ${FILE}.`;
      } else showFrame();
    }
  }

  document.querySelectorAll("[data-resume]").forEach((link) => link.addEventListener("click", (e) => {
    e.preventDefault();
    dialog.showModal();
    render();
  }));
})();