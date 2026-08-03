/**
 * Dynamic SLA Urgency Calculator
 * Priority Score Formula: (HTTP Status Severity * 2) + Tier Weight + Age Multiplier
 */

function calculateUrgency(payload) {
  const { statusCode, customerTier, createdAt } = payload;
  let score = 0;

  // 1. Evaluate HTTP Status Severity
  if (statusCode >= 500) {
    score += 50; // Critical Server Error
  } else if (statusCode === 401 || statusCode === 403) {
    score += 35; // Auth Issue
  } else if (statusCode >= 400) {
    score += 20; // Client Error
  }

  // 2. Evaluate Customer Tier Impact
  const tierWeights = {
    enterprise: 40,
    pro: 20,
    free: 5
  };
  score += tierWeights[customerTier.toLowerCase()] || 5;

  // 3. Determine Urgency Level & Target SLA Window (Minutes)
  let level = 'LOW';
  let targetSLA = 120; // Default 2 hours

  if (score >= 80) {
    level = 'CRITICAL';
    targetSLA = 15; // 15 mins SLA
  } else if (score >= 50) {
    level = 'HIGH';
    targetSLA = 30; // 30 mins SLA
  } else if (score >= 30) {
    level = 'MEDIUM';
    targetSLA = 60; // 60 mins SLA
  }

  return {
    urgencyScore: score,
    urgencyLevel: level,
    slaTargetMinutes: targetSLA,
    breachTime: new Date(Date.now() + targetSLA * 60000).toISOString()
  };
}

module.exports = { calculateUrgency };