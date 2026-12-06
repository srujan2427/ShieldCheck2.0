/**
 * SecurityReport Class
 * ====================
 * OBJECT-ORIENTED PROGRAMMING PARADIGM
 * 
 * Encapsulates report generation and management.
 * Demonstrates OOP through encapsulation and method-based interface.
 */

import { generatePasswordReport, generateURLReport, downloadReport, formatDate } from '../utils/reportUtils.js';

class SecurityReport {
  #scanData;
  #reportContent;
  #reportType;
  #isGenerated;

  constructor(scanData) {
    this.#scanData = scanData;
    this.#reportContent = '';
    this.#reportType = scanData?.type || 'unknown';
    this.#isGenerated = false;
  }

  /** Generate the report content based on scan type */
  generate() {
    if (!this.#scanData) {
      this.#reportContent = 'Error: No scan data provided.';
      this.#isGenerated = true;
      return this.#reportContent;
    }

    if (this.#reportType === 'password') {
      this.#reportContent = generatePasswordReport(this.#scanData);
    } else if (this.#reportType === 'url') {
      this.#reportContent = generateURLReport(this.#scanData);
    } else {
      this.#reportContent = 'Error: Unknown report type.';
    }

    this.#isGenerated = true;
    return this.#reportContent;
  }

  /** Download the report as a text file */
  download() {
    if (!this.#isGenerated) {
      this.generate();
    }
    const filename = `shieldcheck-${this.#reportType}-report-${this.#scanData.id || Date.now()}.txt`;
    downloadReport(this.#reportContent, filename);
  }

  /** Get the report content */
  getContent() {
    if (!this.#isGenerated) this.generate();
    return this.#reportContent;
  }

  /** Get report metadata */
  getMetadata() {
    return {
      type: this.#reportType,
      date: this.#scanData?.date ? formatDate(this.#scanData.date) : 'Unknown',
      score: this.#scanData?.score || 0,
      result: this.#scanData?.result || 'Unknown',
      id: this.#scanData?.id || 'N/A'
    };
  }
}

export default SecurityReport;

