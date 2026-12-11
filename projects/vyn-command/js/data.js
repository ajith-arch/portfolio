/* VYN Command — SAMPLE DATA.
 * Everything here is illustrative. VYN is a design concept: there is no fleet,
 * no telemetry and no production metric behind any number on these screens.
 */
window.VYN_DATA = {
  campus: "Riverside Campus",
  updated: "10:24 AM",

  fleet: { total: 24, onMission: 8, charging: 6, standby: 8, attention: 2 },

  /* Ranked by urgency. Every item carries the full approval anatomy:
     what happened, why, confidence + its basis, recommendation, consequence, alternative. */
  attention: [
    {
      id: "inc-491",
      severity: "crit",
      severityLabel: "Critical",
      robot: "VYN-04",
      mission: "#491",
      title: "Path blocked by maintenance barrier",
      state: { tone: "warn", icon: "pause-circle", label: "Stopped safely · Awaiting decision" },
      age: "6 min ago",
      what: "Camera and obstacle sensor report a barrier across the Student Union walkway. The robot stopped on its own.",
      confidence: 94,
      basis: "Camera and obstacle sensor agree",
      recommend: "Reroute via Student Union Walkway",
      consequence: "+180 m · +2 min ETA · −3% battery",
      alternative: "Main Quad North (+3 min) or Remote assist",
      primary: { label: "Review incident", href: "incident.html" },
      secondary: { label: "Remote assist", href: "remote-assist.html" }
    },
    {
      id: "bat-488",
      severity: "warn",
      severityLabel: "Warning",
      robot: "VYN-11",
      mission: "#488",
      title: "Battery predicted below reserve at drop-off",
      state: { tone: "warn", icon: "battery-low", label: "Delivering · At risk" },
      age: "11 min ago",
      what: "Predicted 8% at drop-off, under the 10% reserve, with 1.4 km still to go.",
      confidence: 78,
      basis: "9 similar trips; limited history on this route",
      recommend: "Transfer mission #488 to VYN-16",
      consequence: "VYN-16 is idle, 81% battery · +1 min ETA · recipient sees the new ETA",
      alternative: "Send VYN-11 to charge first (about +12 min)",
      primary: { label: "Review transfer", href: "orchestration.html" },
      secondary: null
    }
  ],

  /* Healthy robots compress to one line each. */
  healthy: [
    { robot: "VYN-07", state: "Delivering", mission: "#482 · Engineering → Marriott Library", battery: 38 },
    { robot: "VYN-02", state: "Delivering", mission: "#486 · Dining Hall → Student Union", battery: 71 },
    { robot: "VYN-15", state: "Delivering", mission: "#489 · Rec Center → Dining Hall", battery: 64 },
    { robot: "VYN-09", state: "At handoff", mission: "#485 · Library → Science Center", battery: 55 },
    { robot: "VYN-18", state: "Charging", mission: "Dock B · 41%", battery: 41 },
    { robot: "VYN-21", state: "Standby", mission: "Ready at Science Center", battery: 88 }
  ],
  healthyCount: 22,

  missions: [
    { id: "#491", robot: "VYN-04", from: "Engineering", to: "Marriott Library", status: { tone: "warn", icon: "pause-circle", label: "Stopped safely" }, eta: "On hold", battery: 62, flag: true },
    { id: "#488", robot: "VYN-11", from: "Science Center", to: "Student Union", status: { tone: "warn", icon: "battery-low", label: "At risk" }, eta: "9 min", battery: 22, flag: true },
    { id: "#482", robot: "VYN-07", from: "Engineering", to: "Marriott Library", status: { tone: "info", icon: "navigation", label: "Delivering" }, eta: "6 min", battery: 38 },
    { id: "#486", robot: "VYN-02", from: "Dining Hall", to: "Student Union", status: { tone: "info", icon: "navigation", label: "Delivering" }, eta: "4 min", battery: 71 },
    { id: "#485", robot: "VYN-09", from: "Library", to: "Science Center", status: { tone: "ok", icon: "check-circle", label: "At handoff" }, eta: "1 min", battery: 55 },
    { id: "#489", robot: "VYN-15", from: "Rec Center", to: "Dining Hall", status: { tone: "info", icon: "navigation", label: "Delivering" }, eta: "12 min", battery: 64 }
  ],
  missionTotal: 8,

  /* Map marker positions are % of the campus image. */
  markers: [
    { robot: "VYN-04", kind: "crit", x: 36, y: 55, label: "VYN-04 · Path blocked" },
    { robot: "VYN-11", kind: "warn", x: 71, y: 66, label: "VYN-11 · Low battery risk" },
    { robot: "VYN-07", kind: "ok", x: 58, y: 36, label: "VYN-07" },
    { robot: "VYN-02", kind: "idle", x: 24, y: 30 },
    { robot: "VYN-15", kind: "idle", x: 82, y: 28 },
    { robot: "VYN-09", kind: "idle", x: 47, y: 72 },
    { robot: "VYN-18", kind: "idle", x: 14, y: 70 },
    { robot: "VYN-21", kind: "idle", x: 64, y: 14 }
  ],

  health: [
    { icon: "wifi", label: "Robot connectivity", value: "24 of 24 online", tone: "ok", chip: "Normal" },
    { icon: "sparkles", label: "AI recommendations", value: "Evaluating missions", tone: "ok", chip: "Available" },
    { icon: "navigation", label: "Dispatch", value: "Automatic, low-risk only", tone: "ok", chip: "Normal" },
    { icon: "activity", label: "Telemetry feed", value: "Updated 10:24:31 AM", tone: "ok", chip: "Live" }
  ],

  automation: { count: 3, window: "last hour", detail: "2 minor congestion reroutes, 1 idle-robot charge" }
};
