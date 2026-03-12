import { Button } from "@/components/ui/button";
import {
  Camera,
  CameraOff,
  Mic,
  MicOff,
  PhoneOff,
  Signal,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

interface VideoCallPageProps {
  userName: string;
  onEndCall: () => void;
}

type CallStatus = "connecting" | "in-call" | "error";

export default function VideoCallPage({
  userName,
  onEndCall,
}: VideoCallPageProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [callStatus, setCallStatus] = useState<CallStatus>("connecting");
  const [callDuration, setCallDuration] = useState(0);
  const [cameraError, setCameraError] = useState(false);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCallStatus("in-call");
    } catch {
      setCameraError(true);
      setCallStatus("error");
      setIsCameraOff(true);
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) {
          track.stop();
        }
      }
    };
  }, [startCamera]);

  // Call duration timer
  useEffect(() => {
    if (callStatus !== "in-call") return;
    const interval = setInterval(() => {
      setCallDuration((d) => d + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [callStatus]);

  function toggleMute() {
    if (!streamRef.current) return;
    const audioTracks = streamRef.current.getAudioTracks();
    for (const track of audioTracks) {
      track.enabled = isMuted;
    }
    setIsMuted((m) => !m);
  }

  function toggleCamera() {
    if (!streamRef.current) return;
    const videoTracks = streamRef.current.getVideoTracks();
    for (const track of videoTracks) {
      track.enabled = isCameraOff;
    }
    setIsCameraOff((c) => !c);
  }

  function handleEndCall() {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
    }
    onEndCall();
  }

  function formatDuration(secs: number) {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }

  return (
    <motion.div
      className="fixed inset-0 bg-black flex flex-col"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-black to-slate-900" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-[oklch(0.72_0.16_195/0.06)] blur-3xl pointer-events-none" />

      {/* Top bar */}
      <motion.div
        className="relative z-10 flex items-center justify-between px-6 pt-8 pb-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[oklch(0.72_0.16_195/0.2)] border border-[oklch(0.72_0.16_195/0.3)] flex items-center justify-center">
              <User className="w-4 h-4 text-[oklch(0.72_0.16_195)]" />
            </div>
            <span className="text-white font-display font-semibold text-lg">
              {userName}
            </span>
          </div>
          <AnimatePresence mode="wait">
            {callStatus === "connecting" && (
              <motion.div
                key="connecting"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-1.5 pl-10"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                <span className="text-amber-400 text-xs font-medium">
                  Connecting…
                </span>
              </motion.div>
            )}
            {callStatus === "in-call" && (
              <motion.div
                key="in-call"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-1.5 pl-10"
              >
                <Signal className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400 text-xs font-medium">
                  In call · {formatDuration(callDuration)}
                </span>
              </motion.div>
            )}
            {callStatus === "error" && (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-1.5 pl-10"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                <span className="text-red-400 text-xs font-medium">
                  Camera unavailable
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Video area */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4">
        <div className="relative w-full max-w-xl aspect-video rounded-3xl overflow-hidden border border-white/10 shadow-2xl shadow-black/80">
          {/* Camera feed */}
          <AnimatePresence>
            {!isCameraOff && !cameraError && (
              <motion.video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover scale-x-[-1]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              />
            )}
          </AnimatePresence>

          {/* Camera off overlay */}
          <AnimatePresence>
            {(isCameraOff || cameraError) && (
              <motion.div
                className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 gap-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="w-20 h-20 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
                  <CameraOff className="w-8 h-8 text-slate-400" />
                </div>
                <p className="text-slate-400 text-sm font-body">
                  {cameraError ? "Camera access denied" : "Camera is off"}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Connecting shimmer */}
          <AnimatePresence>
            {callStatus === "connecting" && !cameraError && (
              <motion.div
                className="absolute inset-0 bg-slate-900 flex items-center justify-center"
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="flex flex-col items-center gap-3">
                  <div className="w-12 h-12 rounded-full border-2 border-[oklch(0.72_0.16_195/0.4)] border-t-[oklch(0.72_0.16_195)] animate-spin" />
                  <p className="text-slate-400 text-sm">Starting camera…</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom toolbar */}
      <motion.div
        className="relative z-10 flex items-center justify-center gap-4 pb-12 pt-6"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {/* Mute button */}
        <button
          type="button"
          onClick={toggleMute}
          data-ocid="videocall.toggle"
          aria-label={isMuted ? "Unmute" : "Mute"}
          className="group w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200 border"
          style={{
            background: isMuted
              ? "oklch(0.63 0.22 25 / 0.15)"
              : "oklch(0.25 0.02 248 / 0.8)",
            borderColor: isMuted
              ? "oklch(0.63 0.22 25 / 0.5)"
              : "oklch(0.40 0.03 248 / 0.6)",
          }}
        >
          {isMuted ? (
            <MicOff className="w-5 h-5 text-red-400" />
          ) : (
            <Mic className="w-5 h-5 text-white/80 group-hover:text-white" />
          )}
        </button>

        {/* End call button */}
        <button
          type="button"
          onClick={handleEndCall}
          data-ocid="videocall.delete_button"
          aria-label="End call"
          className="w-16 h-16 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg shadow-red-900/50 hover:scale-105 active:scale-95"
          style={{ background: "oklch(0.55 0.22 25)" }}
        >
          <PhoneOff className="w-6 h-6 text-white" />
        </button>

        {/* Camera button */}
        <button
          type="button"
          onClick={toggleCamera}
          data-ocid="videocall.toggle"
          aria-label={isCameraOff ? "Turn camera on" : "Turn camera off"}
          disabled={cameraError}
          className="group w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200 border disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            background: isCameraOff
              ? "oklch(0.63 0.22 25 / 0.15)"
              : "oklch(0.25 0.02 248 / 0.8)",
            borderColor: isCameraOff
              ? "oklch(0.63 0.22 25 / 0.5)"
              : "oklch(0.40 0.03 248 / 0.6)",
          }}
        >
          {isCameraOff ? (
            <CameraOff className="w-5 h-5 text-red-400" />
          ) : (
            <Camera className="w-5 h-5 text-white/80 group-hover:text-white" />
          )}
        </button>
      </motion.div>
    </motion.div>
  );
}
