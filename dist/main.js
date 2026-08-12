import { reactExports, jsxRuntimeExports } from "react";
import { useTranslation, PlaybackPlugin } from "mo-sdk";
const useEffect = reactExports.useEffect;
const useState = reactExports.useState;
const useRef = reactExports.useRef;
const jsx$2 = jsxRuntimeExports.jsx;
const jsxs$1 = jsxRuntimeExports.jsxs;
const SYNC_TOLERANCE = 100;
function CameraView({
  controls,
  context
}) {
  const [timeMs, setTimeMs] = useState(0);
  const timeMsRef = useRef(timeMs);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef(null);
  const rafIdRef = useRef(null);
  const lastRealTimeRef = useRef(0);
  const getDisplayName = (filePath) => {
    const fileName = filePath.split(/[\/\\]/).pop() || "Camera Recorging";
    return fileName.replace(/\.[^/.]+$/, "");
  };
  const getFileUrl = (filePath) => {
    const normalizedPath = filePath.replace(/\\/g, "/").replace(/^\/+/, "");
    return `file:///${normalizedPath}`;
  };
  useEffect(() => {
    timeMsRef.current = timeMs;
  }, [timeMs]);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const targetTime = timeMs / 1e3;
    if (Math.abs(video.currentTime - targetTime) > 0.1) {
      video.currentTime = targetTime;
    }
  }, [timeMs]);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.play().catch((error) => {
        console.error("Error playing video:", error);
      });
    } else {
      video.pause();
    }
  }, [isPlaying]);
  const tick = (now) => {
    const delta = now - lastRealTimeRef.current;
    lastRealTimeRef.current = now;
    setTimeMs((prev) => prev + delta);
    rafIdRef.current = requestAnimationFrame(tick);
  };
  useEffect(() => {
    const unsubPlay = controls.onPlay((from) => {
      setTimeMs(from);
      lastRealTimeRef.current = performance.now();
      setIsPlaying(true);
    });
    const unsubPause = controls.onPause(() => {
      setIsPlaying(false);
    });
    const unsubSeek = controls.onSeek((to) => {
      setTimeMs(to);
      lastRealTimeRef.current = performance.now();
    });
    const unsubSync = controls.onSync((syncTime) => {
      if (Math.abs(syncTime - timeMsRef.current) > SYNC_TOLERANCE) {
        setTimeMs(syncTime);
        lastRealTimeRef.current = performance.now();
      }
    });
    return () => {
      unsubPlay();
      unsubPause();
      unsubSeek();
      unsubSync();
    };
  }, [controls]);
  useEffect(() => {
    if (isPlaying) {
      lastRealTimeRef.current = performance.now();
      rafIdRef.current = requestAnimationFrame(tick);
      return () => {
        if (rafIdRef.current !== null) {
          cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }
      };
    } else {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      return;
    }
  }, [isPlaying]);
  return /* @__PURE__ */ jsxs$1("div", {
    style: {
      width: "100%",
      height: "100%",
      display: "flex",
      flexDirection: "column",
      gap: "16px"
    },
    children: [/* @__PURE__ */ jsxs$1("div", {
      style: {
        fontSize: "1.2rem",
        fontWeight: "bold",
        color: "#333",
        textAlign: "center"
      },
      children: ["Camera Playback - ", getDisplayName(context.filePath)]
    }), /* @__PURE__ */ jsx$2("div", {
      style: {
        flex: 1,
        border: "1px solid #ccc",
        borderRadius: "8px",
        overflow: "hidden",
        backgroundColor: "#000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      },
      children: /* @__PURE__ */ jsx$2("video", {
        ref: videoRef,
        src: getFileUrl(context.filePath),
        style: {
          maxWidth: "100%",
          maxHeight: "100%",
          objectFit: "contain"
        },
        controls: false,
        preload: "metadata"
      })
    }), /* @__PURE__ */ jsxs$1("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontSize: "0.9rem",
        color: "#666",
        padding: "8px 16px",
        backgroundColor: "#f5f5f5",
        borderRadius: "4px"
      },
      children: [/* @__PURE__ */ jsxs$1("span", {
        children: ["Time: ", (timeMs / 1e3).toFixed(1), "s"]
      }), /* @__PURE__ */ jsxs$1("span", {
        children: ["Status: ", isPlaying ? "Playing" : "Paused"]
      })]
    })]
  });
}
const jsx$1 = jsxRuntimeExports.jsx;
const jsxs = jsxRuntimeExports.jsxs;
function CameraPreview() {
  const {
    t
  } = useTranslation("interaction-lab-camera-playback");
  return /* @__PURE__ */ jsxs("div", {
    style: {
      padding: "16px",
      border: "1px solid #ccc",
      borderRadius: "4px",
      whiteSpace: "pre-wrap",
      background: "#fafafa",
      fontSize: "1.1rem",
      color: "#333",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "8px"
    },
    children: [/* @__PURE__ */ jsx$1("div", {
      style: {
        fontSize: "24px"
      }
    }), t("preview_text")]
  });
}
const jsx = jsxRuntimeExports.jsx;
class CameraPlayback extends PlaybackPlugin {
  getView(props) {
    return /* @__PURE__ */ jsx(CameraView, {
      ...props
    });
  }
  getPreview() {
    return /* @__PURE__ */ jsx(CameraPreview, {});
  }
  validExtensions() {
    return ["mp4", "webm"];
  }
  validateCaptureDescriptor(descriptor) {
    if (!descriptor) return true;
    try {
      const creators = descriptor.creators;
      return creators?.some((creator) => creator.includes("camera") || creator.includes("webcam") || creator.includes("WebcamRecorder") || creator.includes("webcamcaptureplugin") || creator.includes("interaction-lab.webcam-recorder")) ?? false;
    } catch {
      return false;
    }
  }
}
export {
  CameraPlayback as default
};
