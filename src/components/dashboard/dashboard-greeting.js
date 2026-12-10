"use client";

import { useEffect, useState } from "react";

function getGreeting(hour, name) {
  if (hour < 12) {
    return `Good morning, ${name}`;
  }

  if (hour < 17) {
    return `Good afternoon, ${name}`;
  }

  if (hour < 21) {
    return `Good evening, ${name}`;
  }

  return `Welcome back, ${name}`;
}

export default function DashboardGreeting({ name = "" }) {
  const [currentDate, setCurrentDate] = useState("");
  const [greeting, setGreeting] = useState(`Welcome back, ${name}!`);

  useEffect(() => {
    function updateGreeting() {
      const now = new Date();

      setCurrentDate(
        new Intl.DateTimeFormat("en-GB", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        }).format(now),
      );

      setGreeting(getGreeting(now.getHours(), name));
    }

    updateGreeting();
  }, [name]);

  return (
    <div>
      <p className="text-sm text-slate-500">
        {currentDate}
      </p>

      <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
        {greeting}
      </h1>

      <p className="mt-2 text-sm text-slate-500">
        Here's what's happening in your workspace today.
      </p>
    </div>
  );
}
