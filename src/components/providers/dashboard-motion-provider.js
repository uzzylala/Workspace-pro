"use client";

import { MotionConfig } from "motion/react";

export default function DashboardMotionProvider({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
