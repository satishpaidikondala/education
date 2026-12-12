import {
  verifySqlSubmission,
  type SqlDataset,
  type SqlDialect,
} from '../lib/core-cs/sql-engine';

export interface SqlWorkerRequest {
  requestId: string;
  studentSql: string;
  referenceSql: string;
  sampleDataset: SqlDataset;
  edgeCaseDataset: SqlDataset;
  dialect: SqlDialect;
}

self.onmessage = (event: MessageEvent<SqlWorkerRequest>) => {
  const { requestId, ...payload } = event.data;
  const result = verifySqlSubmission(payload);
  self.postMessage({ requestId, result });
};
