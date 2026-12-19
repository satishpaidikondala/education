import { handlePatchDsaDraft } from '@/lib/dsa/progress-api';

export async function PATCH(request: Request) {
  return handlePatchDsaDraft(request);
}
