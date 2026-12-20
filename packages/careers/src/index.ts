// Danh sách dùng chung cho Studio, web (và PHP ở R15 b): SPEC R15 mục 2. Một nguồn: careers.json.
import careers from '../careers.json' with { type: 'json' };

export const EMPLOYMENT_TYPES = careers.employmentTypes;
export const JOB_STATUSES = careers.statuses;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number]['value'];

export const employmentType = (value: string) => EMPLOYMENT_TYPES.find((t) => t.value === value);
export * from './apply';
