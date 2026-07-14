import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';
import { isValidObjectId } from 'mongoose';

/** Valide qu'un parametre est un ObjectId MongoDB valide. */
@Injectable()
export class ParseObjectIdPipe implements PipeTransform<string, string> {
  transform(value: string, metadata: ArgumentMetadata): string {
    if (!isValidObjectId(value)) {
      throw new BadRequestException(
        `La valeur "${value}" fournie pour "${metadata.data}" n'est pas un identifiant valide.`,
      );
    }
    return value;
  }
}
