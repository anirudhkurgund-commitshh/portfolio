"use client";

/**
 * TransitionInit.tsx
 *
 * Mounts the AnimationController and TransitionManager once on the client.
 * Place this component inside <body> in app/layout.tsx.
 * It renders nothing visible.
 */

import { useEffect } from "react";
import { AnimationController } from "@/lib/animations/AnimationController";
import { TransitionManager } from "@/lib/animations/TransitionManager";

export default function TransitionInit() {
  useEffect(() => {
    const controller = AnimationController.getInstance();
    const manager = TransitionManager.getInstance();

    controller.init();
    manager.init();

    return () => {
      manager.cleanup();
      controller.cleanup();
    };
  }, []);

  return null;
}
