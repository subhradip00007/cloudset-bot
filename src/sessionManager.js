// ============================================================
//  SESSION MANAGER
//  Tracks active applications in memory
// ============================================================

const activeSessions = new Map();

/**
 * @param {string} userId
 * @returns {object|null}
 */
function getSession(userId) {
  return activeSessions.get(userId) || null;
}

/**
 * @param {string} userId
 * @param {object} sessionData
 */
function createSession(userId, sessionData) {
  activeSessions.set(userId, {
    ...sessionData,
    startTime: Date.now(),
    answers: {},
    currentQuestion: 0,
    lastMessageId: null,
  });
}

/**
 * @param {string} userId
 * @param {object} updates
 */
function updateSession(userId, updates) {
  const session = activeSessions.get(userId);
  if (!session) return;
  activeSessions.set(userId, { ...session, ...updates });
}

/**
 * @param {string} userId
 */
function deleteSession(userId) {
  activeSessions.delete(userId);
}

/**
 * @param {string} userId
 * @returns {boolean}
 */
function hasSession(userId) {
  return activeSessions.has(userId);
}

module.exports = { getSession, createSession, updateSession, deleteSession, hasSession };
