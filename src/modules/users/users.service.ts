import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Role } from '../../common/enums/role.enum';
import { generateReferralCode } from '../../common/utils/code-generator';
import { UpdateProProfileDto } from './dto/update-pro-profile.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User, UserDocument } from './schemas/user.schema';

interface CreateUserData {
  fullName: string;
  phone: string;
  passwordHash?: string;
  role?: Role;
  email?: string;
  referredBy?: string;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  /** Cree un utilisateur en garantissant l'unicite du telephone et du code de parrainage. */
  async create(data: CreateUserData): Promise<UserDocument> {
    const existing = await this.userModel.exists({ phone: data.phone });
    if (existing) {
      throw new ConflictException(
        'Un compte existe deja avec ce numero de telephone.',
      );
    }

    const referralCode = await this.generateUniqueReferralCode();

    const user = await this.userModel.create({
      ...data,
      role: data.role ?? Role.CLIENT,
      referralCode,
    });
    return user;
  }

  async findById(id: string): Promise<UserDocument> {
    const user = await this.userModel.findById(id);
    if (!user) {
      throw new NotFoundException('Utilisateur introuvable.');
    }
    return user;
  }

  /** Recupere un utilisateur par telephone AVEC le hash du mot de passe (pour l'auth). */
  findByPhoneWithSecret(phone: string): Promise<UserDocument | null> {
    return this.userModel
      .findOne({ phone })
      .select('+passwordHash +refreshTokenHash')
      .exec();
  }

  findByIdWithSecret(id: string): Promise<UserDocument | null> {
    return this.userModel
      .findById(id)
      .select('+passwordHash +refreshTokenHash')
      .exec();
  }

  findByReferralCode(code: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ referralCode: code }).exec();
  }

  async update(id: string, dto: UpdateUserDto): Promise<UserDocument> {
    const user = await this.userModel.findByIdAndUpdate(id, dto, { new: true });
    if (!user) {
      throw new NotFoundException('Utilisateur introuvable.');
    }
    return user;
  }

  async updateProProfile(
    id: string,
    dto: UpdateProProfileDto,
  ): Promise<UserDocument> {
    const user = await this.findById(id);
    user.proProfile = { ...(user.proProfile ?? {}), ...dto } as any;
    await user.save();
    return user;
  }

  async setRefreshTokenHash(id: string, hash: string | null): Promise<void> {
    await this.userModel.findByIdAndUpdate(id, { refreshTokenHash: hash });
  }

  async recordLogin(id: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(id, { lastLoginAt: new Date() });
  }

  async incrementReferralCredits(id: string, amount: number): Promise<void> {
    await this.userModel.findByIdAndUpdate(id, {
      $inc: { referralCredits: amount },
    });
  }

  async deactivate(id: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(id, { isActive: false });
  }

  private async generateUniqueReferralCode(): Promise<string> {
    // Boucle courte : collision quasi impossible avec l'alphabet lisible.
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const code = generateReferralCode();
      const exists = await this.userModel.exists({ referralCode: code });
      if (!exists) {
        return code;
      }
    }
    // Repli extremement improbable.
    return generateReferralCode(`CLN${Date.now().toString().slice(-3)}`);
  }
}
