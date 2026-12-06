/**
 * The Construction Sequence stages (BUILD-PROMPT §7.2). Each major section of
 * a page is one stage of a building project; the Build Meter runs from 0 %
 * (site survey) to 100 % (handover).
 */
export const STAGES = [
  { id: 'survey', percent: 0 },
  { id: 'foundation', percent: 15 },
  { id: 'structure', percent: 35 },
  { id: 'envelope', percent: 55 },
  { id: 'systems', percent: 70 },
  { id: 'finishes', percent: 85 },
  { id: 'handover', percent: 100 },
] as const;

export type StageId = (typeof STAGES)[number]['id'];

export function isStageId(value: unknown): value is StageId {
  return STAGES.some((s) => s.id === value);
}

/** Stage number as shown on stage tags: survey = 00, foundation = 01 … handover = 06. */
export function stageNumber(id: StageId): string {
  return String(STAGES.findIndex((s) => s.id === id)).padStart(2, '0');
}

export function stagePercent(id: StageId): number {
  return STAGES.find((s) => s.id === id)!.percent;
}

/** Percentages are shown in mono with three digits: `035 %` (§7.3). */
export function formatMeterPercent(percent: number): string {
  const clamped = Math.min(100, Math.max(0, Math.round(percent)));
  return `${String(clamped).padStart(3, '0')} %`;
}

/** One stage anchor on a page, in document order. Drives the Build Meter. */
export interface PageStage {
  /** id of the section element (the meter links to `#anchor`). */
  anchor: string;
  stage: StageId;
  /** Defaults to the stage's percentage; inner pages may use fewer stages. */
  percent?: number;
}
