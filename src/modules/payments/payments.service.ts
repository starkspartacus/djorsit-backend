import { Injectable, NotFoundException } from '@nestjs/common';
import { Model } from 'mongoose';

import {
  NotificationType,
  PaymentStatus,
} from '../../common/enums/domain.enum';
import { generateReference } from '../../common/utils/code-generator';
import { TenantService } from '../../database/tenant/tenant.service';
import { InvoicesService } from '../invoices/invoices.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreatePaymentMethodDto } from './dto/create-payment-method.dto';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { Payment, PaymentDocument, PaymentSchema } from './schemas/payment.schema';
import {
  PaymentMethod,
  PaymentMethodDocument,
  PaymentMethodSchema,
} from './schemas/payment-method.schema';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly tenants: TenantService,
    private readonly invoicesService: InvoicesService,
    private readonly notifications: NotificationsService,
  ) {}

  private paymentModel(tenantId: string): Model<PaymentDocument> {
    return this.tenants.getModel<PaymentDocument>(
      tenantId,
      Payment.name,
      PaymentSchema,
    );
  }

  private methodModel(tenantId: string): Model<PaymentMethodDocument> {
    return this.tenants.getModel<PaymentMethodDocument>(
      tenantId,
      PaymentMethod.name,
      PaymentMethodSchema,
    );
  }

  // -------------------------------------------------------------- Transactions
  /**
   * Initie un paiement. Dans un contexte reel, on appellerait ici le PSP
   * (Wave / Orange Money / carte). La transaction est creee en `pending`.
   */
  async initiate(
    tenantId: string,
    dto: CreatePaymentDto,
  ): Promise<PaymentDocument> {
    return this.paymentModel(tenantId).create({
      amount: dto.amount,
      method: dto.method,
      invoiceId: dto.invoiceId,
      bookingId: dto.bookingId,
      payerPhone: dto.payerPhone,
      reference: generateReference('PAY'),
      status: PaymentStatus.PENDING,
    });
  }

  /**
   * Confirme un paiement (callback PSP simule). Met la transaction en `succeeded`
   * et marque la facture liee comme payee.
   */
  async confirm(
    tenantId: string,
    id: string,
    providerRef?: string,
  ): Promise<PaymentDocument> {
    const payment = await this.findOne(tenantId, id);
    payment.status = PaymentStatus.SUCCEEDED;
    payment.paidAt = new Date();
    payment.providerRef = providerRef;
    await payment.save();

    if (payment.invoiceId) {
      await this.invoicesService
        .markAsPaid(tenantId, payment.invoiceId, payment.id)
        .catch(() => undefined);
    }

    await this.notifications.createSafe(tenantId, {
      type: NotificationType.PAYMENT,
      title: 'Paiement confirme',
      body: `Votre paiement de ${payment.amount} F a bien ete recu.`,
      resourceId: payment.id,
    });

    return payment;
  }

  async fail(
    tenantId: string,
    id: string,
    reason?: string,
  ): Promise<PaymentDocument> {
    const payment = await this.findOne(tenantId, id);
    payment.status = PaymentStatus.FAILED;
    payment.failureReason = reason;
    await payment.save();
    return payment;
  }

  findAll(tenantId: string): Promise<PaymentDocument[]> {
    return this.paymentModel(tenantId).find().sort('-createdAt').exec();
  }

  async findOne(tenantId: string, id: string): Promise<PaymentDocument> {
    const payment = await this.paymentModel(tenantId).findById(id);
    if (!payment) {
      throw new NotFoundException('Paiement introuvable.');
    }
    return payment;
  }

  // ---------------------------------------------------------- Moyens de paiement
  async addMethod(
    tenantId: string,
    dto: CreatePaymentMethodDto,
  ): Promise<PaymentMethodDocument> {
    const model = this.methodModel(tenantId);
    if (dto.isDefault) {
      await model.updateMany({ isDefault: true }, { isDefault: false });
    }
    const count = await model.countDocuments();
    return model.create({ ...dto, isDefault: dto.isDefault ?? count === 0 });
  }

  listMethods(tenantId: string): Promise<PaymentMethodDocument[]> {
    return this.methodModel(tenantId).find().sort({ isDefault: -1 }).exec();
  }

  async removeMethod(tenantId: string, id: string): Promise<void> {
    const result = await this.methodModel(tenantId).findByIdAndDelete(id);
    if (!result) {
      throw new NotFoundException('Moyen de paiement introuvable.');
    }
  }
}
