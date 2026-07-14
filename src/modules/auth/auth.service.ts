import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { Role } from '../../common/enums/role.enum';
import { JwtPayload } from '../../common/interfaces/authenticated-user.interface';
import { UserDocument } from '../users/schemas/user.schema';
import { UsersService } from '../users/users.service';
import { ReferralsService } from '../referrals/referrals.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

/** Montant credite au parrain et au filleul (F CFA). */
const REFERRAL_REWARD = 2000;

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly referralsService: ReferralsService,
  ) {}

  async register(dto: RegisterDto) {
    const saltRounds = this.config.get<number>('security.bcryptSaltRounds');
    const passwordHash = await bcrypt.hash(dto.password, saltRounds);

    // Verification du parrain avant creation.
    let referrer: UserDocument | null = null;
    if (dto.referralCode) {
      referrer = await this.usersService.findByReferralCode(dto.referralCode);
      if (!referrer) {
        throw new BadRequestException('Code de parrainage invalide.');
      }
    }

    const user = await this.usersService.create({
      fullName: dto.fullName,
      phone: dto.phone,
      passwordHash,
      role: dto.role ?? Role.CLIENT,
      referredBy: referrer?.referralCode,
    });

    // Recompense de parrainage pour les deux parties + enregistrement du filleul
    // dans la base (tenant) du parrain.
    if (referrer) {
      await Promise.all([
        this.usersService.incrementReferralCredits(referrer.id, REFERRAL_REWARD),
        this.usersService.incrementReferralCredits(user.id, REFERRAL_REWARD),
        this.referralsService
          .record(referrer.id, {
            refereeUserId: user.id,
            refereeName: user.fullName,
            refereePhone: user.phone,
            code: referrer.referralCode,
            rewardAmount: REFERRAL_REWARD,
          })
          .catch(() => undefined),
      ]);
    }

    const tokens = await this.issueTokens(user);
    return { user: user.toJSON(), ...tokens };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByPhoneWithSecret(dto.phone);
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Identifiants incorrects.');
    }
    if (!user.isActive) {
      throw new UnauthorizedException('Ce compte est desactive.');
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedException('Identifiants incorrects.');
    }

    await this.usersService.recordLogin(user.id);
    const tokens = await this.issueTokens(user);
    return { user: user.toJSON(), ...tokens };
  }

  async refresh(userId: string, refreshToken: string) {
    const user = await this.usersService.findByIdWithSecret(userId);
    if (!user || !user.refreshTokenHash) {
      throw new UnauthorizedException('Session expiree, veuillez vous reconnecter.');
    }
    const matches = await bcrypt.compare(refreshToken, user.refreshTokenHash);
    if (!matches) {
      throw new UnauthorizedException('Jeton de rafraichissement invalide.');
    }
    return this.issueTokens(user);
  }

  async logout(userId: string): Promise<void> {
    await this.usersService.setRefreshTokenHash(userId, null);
  }

  async changePassword(userId: string, dto: ChangePasswordDto): Promise<void> {
    const user = await this.usersService.findByIdWithSecret(userId);
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Compte introuvable.');
    }
    const matches = await bcrypt.compare(dto.currentPassword, user.passwordHash);
    if (!matches) {
      throw new BadRequestException('Mot de passe actuel incorrect.');
    }
    const saltRounds = this.config.get<number>('security.bcryptSaltRounds');
    user.passwordHash = await bcrypt.hash(dto.newPassword, saltRounds);
    user.refreshTokenHash = undefined; // invalide les sessions existantes
    await user.save();
  }

  /** Genere une paire access/refresh et stocke le hash du refresh token. */
  private async issueTokens(user: UserDocument) {
    const payload: JwtPayload = {
      sub: user.id,
      phone: user.phone,
      role: user.role,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.config.get<string>('jwt.accessSecret'),
        expiresIn: this.config.get<string>('jwt.accessExpiresIn'),
      }),
      this.jwtService.signAsync(payload, {
        secret: this.config.get<string>('jwt.refreshSecret'),
        expiresIn: this.config.get<string>('jwt.refreshExpiresIn'),
      }),
    ]);

    const saltRounds = this.config.get<number>('security.bcryptSaltRounds');
    const refreshTokenHash = await bcrypt.hash(refreshToken, saltRounds);
    await this.usersService.setRefreshTokenHash(user.id, refreshTokenHash);

    return { accessToken, refreshToken };
  }

  /** Valide un refresh token et renvoie l'id utilisateur (utilise par le controller). */
  async verifyRefreshToken(refreshToken: string): Promise<string> {
    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(refreshToken, {
        secret: this.config.get<string>('jwt.refreshSecret'),
      });
      return payload.sub;
    } catch {
      throw new UnauthorizedException('Jeton de rafraichissement invalide ou expire.');
    }
  }
}
