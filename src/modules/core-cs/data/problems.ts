import type { CoreCsProblem } from '../types';
import { PROBLEMS_DBMS_OOPS } from './problems_dbms_oops';
import { PROBLEMS_OS_CN } from './problems_os_cn';
import { PROBLEMS_GIT_SD } from './problems_git_sd';

export const CORE_CS_PROBLEMS: CoreCsProblem[] = [
  ...PROBLEMS_DBMS_OOPS,
  ...PROBLEMS_OS_CN,
  ...PROBLEMS_GIT_SD,
];

export const CORE_CS_PROBLEM_MAP = new Map<string, CoreCsProblem>(
  CORE_CS_PROBLEMS.map((p) => [p.problem_id, p])
);
