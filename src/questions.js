// ============================================================
//  CLOUDREST MOD APPLICATION — QUESTIONS CONFIG
//  Types: "buttons" | "numbered" | "text"
// ============================================================

const QUESTIONS = [
  // ── SECTION 1: Basic Info ─────────────────────────────────
  {
    id: "continent",
    section: "📍 Basic Information",
    type: "buttons",
    question: "What continent are you located in?\n*(This helps us determine who we need more of from certain places.)*",
    options: ["Asia", "Africa", "North America", "South America", "Europe", "Oceania", "Other"],
  },
  {
    id: "age",
    section: "📍 Basic Information",
    type: "buttons",
    question: "How old are you?",
    options: ["16–17", "18–20", "21–24", "25+"],
  },
  {
    id: "days_in_server",
    section: "📍 Basic Information",
    type: "buttons",
    question: "For how many days have you been in the server?",
    options: ["1–5", "6–9", "10–15", "15–20", "20+"],
  },
  {
    id: "timezone",
    section: "📍 Basic Information",
    type: "numbered",
    question: "What timezone are you currently in?",
    options: [
      "UTC +14", "UTC +12", "UTC +8", "UTC +5:30",
      "UTC +1", "UTC +0", "UTC -4", "UTC -5",
      "UTC -6", "UTC -7", "UTC -8", "UTC -10", "Other",
    ],
  },
  {
    id: "english_fluent",
    section: "📍 Basic Information",
    type: "buttons",
    question: "Are you fluent in English?",
    options: ["Yes", "No", "Currently Learning"],
  },
  {
    id: "languages",
    section: "📍 Basic Information",
    type: "text",
    question: "What languages do you speak fluently?",
  },

  // ── SECTION 2: Experience ─────────────────────────────────
  {
    id: "past_experience",
    section: "📚 Experience",
    type: "text",
    question: 'Do you have any past moderation experience?\n*If not, put "N/A". If yes, state your position and the server.*',
  },
  {
    id: "past_role_purpose",
    section: "📚 Experience",
    type: "text",
    question: 'Explain the purpose of your position in your previous server, only if you were a moderator / administrator.\n*If you do not have any, put "N/A".*',
  },
  {
    id: "why_cloudrest",
    section: "📚 Experience",
    type: "text",
    question: "Why do you want to be a moderator for **Cloudrest**?",
  },
  {
    id: "why_you",
    section: "📚 Experience",
    type: "text",
    question: "Why should we choose you over other applicants?",
  },
  {
    id: "improvements",
    section: "📚 Experience",
    type: "text",
    question: "What do you think could be improved about our server, and what do you think you could do to help those by being a moderator?",
  },

  // ── SECTION 3: Scenarios ──────────────────────────────────
  {
    id: "scenario_spammer",
    section: "🎭 Scenarios",
    type: "text",
    question:
      "After taking action on someone spamming emojis in the chat, the spammer DMs you calling you a useless, annoying mod and spamming swears at you. They are still in the server.\n\n**What do you do? List your steps from the beginning to the end with full sentences.**",
  },
  {
    id: "scenario_abusive_mod",
    section: "🎭 Scenarios",
    type: "text",
    question:
      "Someone passes their moderator application and is trained. A day after, they start showing signs of abusing their power (spamming and timing out people for no reason). You are only a moderator, not an administrator.\n\n**What do you do? List your steps from the beginning to the end with full sentences.**",
  },
  {
    id: "scenario_raid",
    section: "🎭 Scenarios",
    type: "text",
    question:
      "If we were to get raided, what would you do?\n\n**List your steps from the beginning to the end with full sentences.**",
  },
  {
    id: "scenario_bad_admin",
    section: "🎭 Scenarios",
    type: "text",
    question:
      "You see an administrator making fun of new members and punishing lower-ranked moderators for no reason.\n\n**What do you do? List your steps from the beginning to the end with full sentences.**",
  },

  // ── SECTION 4: Acknowledgements ───────────────────────────
  {
    id: "ack_denied",
    section: "✅ Acknowledgements",
    type: "buttons",
    question: "Do you understand that your application may be denied at any point in time?",
    options: ["Yes", "No"],
  },
  {
    id: "ack_wait_time",
    section: "✅ Acknowledgements",
    type: "buttons",
    question: "Do you understand that it may take up to **120 hours (5 days)** for your application to be read?",
    options: ["Yes", "No"],
  },
  {
    id: "ack_consequences",
    section: "✅ Acknowledgements",
    type: "buttons",
    question: "Do you understand that at any point in your moderation career, you may be **demoted, suspended, or banned** for reasons by higher ranks?",
    options: ["Yes", "No"],
  },
  {
    id: "any_questions",
    section: "✅ Acknowledgements",
    type: "text",
    question: 'Do you have any questions for us?\n*If not, type "N/A".*',
  },
];

module.exports = { QUESTIONS };
