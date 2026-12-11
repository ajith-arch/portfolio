/*
  Results for the Flipkart Payments case study (Product Design Intern, Aug 2019 – Mar 2020).
  Source of truth: final resume metrics bank.
  Only figures from that bank belong here.
*/
window.FK_RESULTS = {
  verified: true,
  metrics: [
    { key: "success", group: "UPI checkout", label: "UPI payment success", before: "84%", after: "89%", change: "+5 pts", tone: "good", method: "4-week controlled rollout" },
    { key: "time", group: "UPI checkout", label: "Payment time", before: "71 s", after: "54 s", change: "17 s faster", tone: "good", method: "4-week controlled rollout" },
    { key: "dup", group: "Payment resilience", label: "Duplicate debits, per 1,000 delayed attempts", before: "18", after: "4", change: "78% fewer", tone: "good", method: "Rollout cohorts" }
  ],
  headline: ["success", "time", "dup"]
};
