import { SetMetadata } from '@nestjs/common';

import { RESPONSE_MESSAGE_KEY } from '../interceptors/transform.interceptor';

/** Personnalise le message de la reponse standardisee. */
export const ResponseMessage = (message: string) =>
  SetMetadata(RESPONSE_MESSAGE_KEY, message);
