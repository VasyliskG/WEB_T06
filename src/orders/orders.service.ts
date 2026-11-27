import { BadRequestException, Inject, Injectable, Logger, NotFoundException, OnModuleInit } from '@nestjs/common';
import { GadgetsService } from '../gadgets/gadgets.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderEntity } from './order.entity';
import { FEE_CALCULATOR } from '../shared/config/fee-calculator.provider';
import type { FeeCalculator } from '../shared/config/fee-calculator.provider';
import { STORE_CONFIG } from '../shared/config/app-config.provider';
import type { StoreConfig } from '../shared/config/app-config.provider';

@Injectable()
export class OrdersService implements OnModuleInit {
  private readonly logger = new Logger(OrdersService.name);
  private readonly orders: OrderEntity[] = [];

  constructor(
    private readonly gadgetsService: GadgetsService,
    @Inject(FEE_CALCULATOR) private readonly feeCalculator: FeeCalculator,
    @Inject(STORE_CONFIG) private readonly storeConfig: StoreConfig,
  ) {}

  onModuleInit(): void {
    this.logger.log('Сервіс замовлень успішно підключено до білінгу та каталогу.');
  }

  findAll(): OrderEntity[] {
    return this.orders;
  }

  createOrder(dto: CreateOrderDto): OrderEntity {

    const product = this.gadgetsService.findOne(dto.productId);
    if (!product) {
      throw new NotFoundException(`Товар із id "${dto.productId}" не знайдено`);
    }
    if (dto.quantity > product.stock) {
      throw new BadRequestException(`Недостатньо товару на складі. Доступно: ${product.stock}`);
    }

    const subtotal = product.price * dto.quantity;
    const taxAmount = this.feeCalculator.calculateTax(subtotal);
    const order: OrderEntity = {
      orderId: `ord-${Date.now()}`,
      productId: product.id,
      productTitle: product.title,
      productSlug: product.slug,
      unitPrice: product.price,
      quantity: dto.quantity,
      subtotal,
      taxAmount,
      total: subtotal + taxAmount,
      currency: this.storeConfig.defaultCurrency,
      status: 'confirmed',
      customerEmail: dto.customerEmail,
    };
    this.orders.push(order);
    return order;
  }
}
