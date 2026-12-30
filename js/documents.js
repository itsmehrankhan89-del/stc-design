/* ID and intro video. Files are shown on this device only: never uploaded, never stored. */
(function () {
  "use strict";
  var STC = window.STC, $ = function (id) { return document.getElementById(id); };
  function fail(message, input) {
    var box = $("doc-error");
    box.textContent = message; box.hidden = !message;
    if (input) { if (message) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid"); }
    if (message) (input || box).focus();
  }

  function initIdentity() {
    var image = null, url = null, stream = null, bySsn = false, ssn = $("ssn");
    function show(blob, name) {
      if (url) URL.revokeObjectURL(url);
      image = blob; url = blob ? URL.createObjectURL(blob) : null;
      $("picked").hidden = !blob; $("pick").hidden = !!blob;
      if (blob) { $("preview").src = url; $("picked-name").textContent = name; }
      fail("");
    }
    function stopCamera() { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; $("camera").hidden = true; $("pick").hidden = !!image; }

    $("id-file").addEventListener("change", function () {
      var f = this.files[0];
      this.value = "";
      if (!f) return;
      if (["image/jpeg", "image/png"].indexOf(f.type) < 0) return fail("Only JPG and PNG images are accepted for this doctor network.");
      if (f.size > 3 * 1024 * 1024) return fail("Maximum file size is 3MB.");
      show(f, f.name);
    });
    $("camera-open").addEventListener("click", function () {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return fail("Camera is not available here. Select a file instead.");
      navigator.mediaDevices.getUserMedia({ video: true }).then(function (s) {
        stream = s; $("camera-view").srcObject = s; $("camera").hidden = false; $("pick").hidden = true; fail("");
      }, function () { fail("Camera is not available here. Select a file instead."); });
    });
    $("camera-take").addEventListener("click", function () {
      var v = $("camera-view"), c = document.createElement("canvas");
      c.width = v.videoWidth; c.height = v.videoHeight;
      c.getContext("2d").drawImage(v, 0, 0);
      c.toBlob(function (b) { stopCamera(); if (b) show(b, "Camera photo"); }, "image/jpeg", 0.9);
    });
    $("camera-stop").addEventListener("click", stopCamera);
    $("picked-remove").addEventListener("click", function () { show(null); });
    document.querySelectorAll("[data-swap]").forEach(function (b) {
      b.addEventListener("click", function () {
        bySsn = b.dataset.swap === "ssn";
        stopCamera(); show(null); ssn.value = "";
        ssn.removeAttribute("aria-invalid");
        $("by-id").hidden = bySsn; $("by-ssn").hidden = !bySsn;
        (bySsn ? ssn : $("id-file")).focus();
      });
    });
    ssn.addEventListener("input", function () { ssn.value = ssn.value.replace(/\D/g, ""); fail("", ssn); });
    $("identity").addEventListener("submit", function (e) {
      e.preventDefault();
      if (bySsn ? !/^\d{4}$/.test(ssn.value) : !image) return fail("Upload an ID image or enter the last 4 digits of SSN.", bySsn ? ssn : null);
      ssn.value = "";
      location.href = STC.nextPage("identity");
    });
  }

  function initVideo() {
    var file = null, url = null, TYPES = ["video/mp4", "video/quicktime", "video/x-msvideo", "video/avi", "video/webm"];
    $("video-open").addEventListener("click", function () { STC.openDialog($("video-dialog")); });
    $("video-file").addEventListener("change", function () {
      var f = this.files[0];
      this.value = "";
      if (!f) return;
      $("video-dialog").close();
      if (TYPES.indexOf(f.type) < 0) return fail("Only MP4, MOV, AVI, and WEBM video formats are allowed.");
      if (f.size > 30 * 1024 * 1024) return fail("Video size must not exceed 30MB.");
      fail("");
      file = f;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(f);
      $("stage-video").src = url; $("stage-video").hidden = false; $("stage-empty").hidden = true;
      $("video-name").textContent = "Selected: " + f.name;
    });
    $("video").addEventListener("submit", function (e) {
      e.preventDefault();
      if (!file) return fail("Please upload a video before submitting.");
      location.href = STC.nextPage("video");
    });
  }

  document.addEventListener("DOMContentLoaded", function () { if ($("identity")) initIdentity(); if ($("video")) initVideo(); });
})();
