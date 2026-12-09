import { useState, useEffect, useCallback } from "react";

interface UseProctoringOptions {
  isActive: boolean;
  maxViolations?: number;
  onAutoSubmit: () => void;
  onNotify?: (type: "success" | "error" | "info", title: string, description?: string) => void;
}

export function useProctoring({
  isActive,
  maxViolations = 3,
  onAutoSubmit,
  onNotify,
}: UseProctoringOptions) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [violations, setViolations] = useState(0);
  const [lastViolationMsg, setLastViolationMsg] = useState("");
  const [violationAlertOpen, setViolationAlertOpen] = useState(false);

  const requestFullScreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      }
    } catch (err) {
      console.warn("Fullscreen request:", err);
    }
  }, []);

  const exitFullScreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch (err) {
      console.warn("Exit fullscreen notice:", err);
    }
  }, []);

  const triggerViolation = useCallback(
    (reason: string) => {
      if (!isActive) return;

      setViolations((prev) => {
        const next = prev + 1;
        setLastViolationMsg(reason);
        setViolationAlertOpen(true);

        if (next >= maxViolations) {
          if (onNotify) {
            onNotify(
              "error",
              "Exam Terminated",
              `Exam was automatically submitted due to reaching ${maxViolations} proctoring violations.`
            );
          }
          onAutoSubmit();
        } else {
          if (onNotify) {
            onNotify(
              "error",
              `Security Warning (${next}/${maxViolations})`,
              reason
            );
          }
        }
        return next;
      });
    },
    [isActive, maxViolations, onAutoSubmit, onNotify]
  );

  // Monitor visibility & focus changes
  useEffect(() => {
    if (!isActive) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        triggerViolation("Tab or window switch detected. Stay on this screen during the exam.");
      }
    };

    const handleWindowBlur = () => {
      triggerViolation("Lost window focus or switched application. Stay focused on the exam.");
    };

    const handleFullscreenChange = () => {
      const isFs = Boolean(document.fullscreenElement);
      setIsFullscreen(isFs);
      if (!isFs && isActive) {
        triggerViolation("Exited full screen mode. The exam requires locked full screen.");
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [isActive, triggerViolation]);

  const resetProctoring = useCallback(() => {
    setViolations(0);
    setLastViolationMsg("");
    setViolationAlertOpen(false);
  }, []);

  return {
    isFullscreen,
    violations,
    maxViolations,
    lastViolationMsg,
    violationAlertOpen,
    setViolationAlertOpen,
    requestFullScreen,
    exitFullScreen,
    resetProctoring,
  };
}
