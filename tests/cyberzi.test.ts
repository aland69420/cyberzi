import { describe, it, expect } from 'vitest';
import { EDUCATION_TOPICS } from '../src/data/educationData';
import { CYBER_LABS } from '../src/data/labsCatalog';
import { CYBERZI_CHALLENGES, SECURITY_SCORE_QUESTIONS } from '../src/data/challengesAndScoreData';
import { OP_ZERO_ROLES, OP_ZERO_QUESTIONS } from '../src/data/opZeroData';
import { buildQrSvgData } from '../src/utils/qrcode';
import { RUBRIC, evaluateParticipant } from '../server/opZeroRubric.mjs';

describe('CyberZi Curriculum, Labs & Challenges Integrity', () => {
  it('contains all 14 academy topics with 3 distinct difficulty levels and EN/AR/KU copy', () => {
    expect(EDUCATION_TOPICS).toHaveLength(14);
    for (const topic of EDUCATION_TOPICS) {
      expect(topic.title.en.length).toBeGreaterThan(3);
      expect(topic.title.ar.length).toBeGreaterThan(3);
      expect(topic.title.ku.length).toBeGreaterThan(3);
      expect(topic.levels.beginner).toBeDefined();
      expect(topic.levels.intermediate).toBeDefined();
      expect(topic.levels.advanced).toBeDefined();
    }
  });

  it('contains all 8 Cyber Labs (5 core + 3 recommended)', () => {
    expect(CYBER_LABS).toHaveLength(8);
    expect(CYBER_LABS.filter((l) => l.category === 'required')).toHaveLength(5);
  });

  it('contains 7 standalone CyberZi Challenges and 100-point Security Score rubric', () => {
    expect(CYBERZI_CHALLENGES).toHaveLength(7);
    const totalWeight = SECURITY_SCORE_QUESTIONS.reduce((acc, q) => acc + q.weight, 0);
    expect(totalWeight).toBe(100);
  });

  it('generates valid SVG QR code data for Operation Zero entry URLs', () => {
    const qr = buildQrSvgData('https://cyberzi.com/operation-zero?session=OZ-2026');
    expect(qr.total).toBeGreaterThan(25);
    expect(qr.pathD.length).toBeGreaterThan(100);
  });

  it('maintains valid cross-links between Academy topics, Labs, and Security Score recommendations', () => {
    const topicIds = new Set(EDUCATION_TOPICS.map((t) => t.id));
    const labIds = new Set(CYBER_LABS.map((l) => l.id));

    for (const topic of EDUCATION_TOPICS) {
      for (const lvl of ['beginner', 'intermediate', 'advanced'] as const) {
        const recLab = topic.levels[lvl].recommendedLabId;
        if (recLab) {
          expect(labIds.has(recLab)).toBe(true);
        }
      }
    }

    for (const q of SECURITY_SCORE_QUESTIONS) {
      expect(topicIds.has(q.recommendationId)).toBe(true);
      expect(labIds.has(q.recommendedLabId)).toBe(true);
    }
  });
});

describe('Operation Zero Case 001 Rubric & Scoring (4 Roles × 7 Questions × 5 Choices × 3 Difficulties)', () => {
  it('has 4 roles, 7 sequential questions per role (28 total), 5 choices per question, and 3 difficulty variants', () => {
    expect(OP_ZERO_ROLES).toHaveLength(4);
    let totalQ = 0;
    for (const role of OP_ZERO_ROLES) {
      const qs = OP_ZERO_QUESTIONS[role.id];
      const rubricQs = RUBRIC[role.id];
      expect(qs).toHaveLength(7);
      expect(rubricQs).toHaveLength(7);
      for (let i = 0; i < 7; i++) {
        expect(qs[i].options).toHaveLength(5);
        expect(Object.keys(rubricQs[i].tiers)).toHaveLength(5);
        expect(qs[i].variants.beginner.evidenceBrief).not.toBe(qs[i].variants.advanced.evidenceBrief);
        expect(qs[i].variants.beginner.hint).toBeDefined();
        expect(qs[i].variants.advanced.hint).toBeUndefined();
        totalQ += 1;
      }
    }
    expect(totalQ).toBe(28);
  });

  it('awards exactly 100 points across the 5 dimensions when selecting optimal choices', () => {
    const optimalAnswersByRole = {
      'threat-intel': ['C', 'B', 'D', 'A', 'E', 'B', 'C'],
      forensics: ['C', 'B', 'D', 'A', 'E', 'B', 'C'],
      soc: ['C', 'A', 'D', 'B', 'E', 'A', 'C'],
      'ops-lead': ['B', 'D', 'A', 'C', 'E', 'B', 'D'],
    } as const;

    for (const [role, answers] of Object.entries(optimalAnswersByRole)) {
      const report = evaluateParticipant({
        name: 'Test Analyst',
        role,
        difficulty: 'advanced',
        answers: [...answers],
        caseState: {},
      });
      expect(report.totalScore).toBe(100);
      expect(report.dimensions.evidence).toBe(25);
      expect(report.dimensions.decision).toBe(25);
      expect(report.dimensions.technical).toBe(20);
      expect(report.dimensions.response).toBe(20);
      expect(report.dimensions.critical).toBe(10);
      expect(report.recommendedLabs.length).toBeGreaterThan(0);
      expect(report.recommendedLessons.length).toBeGreaterThan(0);
      const validTopicIds = new Set(EDUCATION_TOPICS.map((t) => t.id));
      const validLabIds = new Set(CYBER_LABS.map((l) => l.id));
      for (const lid of report.recommendedLessons) expect(validTopicIds.has(lid)).toBe(true);
      for (const labId of report.recommendedLabs) expect(validLabIds.has(labId)).toBe(true);
    }
  });
});
