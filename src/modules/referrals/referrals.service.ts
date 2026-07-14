import { Injectable } from '@nestjs/common';

import { ReferralStatus } from '../../common/enums/domain.enum';
import { TenantModelService } from '../../database/tenant/tenant-model.service';
import { TenantService } from '../../database/tenant/tenant.service';
import { UsersService } from '../users/users.service';
import {
  Referral,
  ReferralDocument,
  ReferralSchema,
} from './schemas/referral.schema';

interface RecordReferralData {
  refereeUserId: string;
  refereeName?: string;
  refereePhone?: string;
  code: string;
  rewardAmount: number;
}

@Injectable()
export class ReferralsService extends TenantModelService<ReferralDocument> {
  constructor(
    tenants: TenantService,
    private readonly usersService: UsersService,
  ) {
    super(tenants, Referral.name, ReferralSchema);
  }

  /** Enregistre un filleul dans la base du parrain (appele a l'inscription). */
  record(
    referrerTenantId: string,
    data: RecordReferralData,
  ): Promise<ReferralDocument> {
    return this.model(referrerTenantId).create({
      refereeUserId: data.refereeUserId,
      refereeName: data.refereeName,
      refereePhone: data.refereePhone,
      code: data.code,
      rewardAmount: data.rewardAmount,
      status: ReferralStatus.COMPLETED,
      rewardedAt: new Date(),
    });
  }

  findAll(tenantId: string): Promise<ReferralDocument[]> {
    return this.model(tenantId).find().sort('-createdAt').exec();
  }

  /** Tableau de bord parrainage : code, credits, liste et totaux. */
  async getDashboard(userId: string) {
    const [user, referrals] = await Promise.all([
      this.usersService.findById(userId),
      this.findAll(userId),
    ]);

    const totalEarned = referrals.reduce((sum, r) => sum + r.rewardAmount, 0);

    return {
      referralCode: user.referralCode,
      credits: user.referralCredits,
      totalReferrals: referrals.length,
      totalEarned,
      referrals,
    };
  }
}
