/**
 * RiskAssessment Class
 * ====================
 * OBJECT-ORIENTED PROGRAMMING PARADIGM
 * 
 * Encapsulates risk assessment logic and provides a unified
 * interface for evaluating security risks across different scan types.
 */

class RiskAssessment {
  #type;
  #score;
  #level;
  #factors;

  constructor(type, score, factors = []) {
    this.#type = type;
    this.#score = Math.max(0, Math.min(100, score));
    this.#factors = factors;
    this.#level = this.#calculateLevel();
  }

  #calculateLevel() {
    if (this.#type === 'password') {
      if (this.#score <= 15) return 'Very Weak';
      if (this.#score <= 35) return 'Weak';
      if (this.#score <= 55) return 'Moderate';
      if (this.#score <= 75) return 'Strong';
      return 'Very Strong';
    } else {
      if (this.#score <= 20) return 'Low Risk';
      if (this.#score <= 50) return 'Medium Risk';
      return 'High Risk';
    }
  }

  /** Get the risk/strength level */
  getLevel() {
    return this.#level;
  }

  /** Get the numeric score */
  getScore() {
    return this.#score;
  }

  /** Get the assessment type */
  getType() {
    return this.#type;
  }

  /** Get the risk factors */
  getFactors() {
    return [...this.#factors];
  }

  /** Get a color associated with the risk level */
  getColor() {
    if (this.#type === 'password') {
      if (this.#score <= 15) return '#ef4444';
      if (this.#score <= 35) return '#f97316';
      if (this.#score <= 55) return '#f59e0b';
      if (this.#score <= 75) return '#10b981';
      return '#06b6d4';
    } else {
      if (this.#score <= 20) return '#10b981';
      if (this.#score <= 50) return '#f59e0b';
      return '#ef4444';
    }
  }

  /** Get a summary object */
  getSummary() {
    return {
      type: this.#type,
      score: this.#score,
      level: this.#level,
      color: this.getColor(),
      factorCount: this.#factors.length
    };
  }
}

export default RiskAssessment;

