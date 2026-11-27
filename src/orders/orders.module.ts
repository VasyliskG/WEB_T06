import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { GadgetsModule } from '../gadgets/gadgets.module';
import { SharedModule } from '../shared/shared.module';

@Module({
  imports: [GadgetsModule, SharedModule],
  providers: [OrdersService],
  controllers: [OrdersController],
})
export class OrdersModule {}
