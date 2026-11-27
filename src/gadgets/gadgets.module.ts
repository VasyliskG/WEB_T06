import { Module } from '@nestjs/common';
import { GadgetsService } from './gadgets.service';
import { GadgetsController } from './gadgets.controller';
import { SharedModule } from '../shared/shared.module';

@Module({
  imports: [SharedModule],
  providers: [GadgetsService],
  controllers: [GadgetsController],
  exports: [GadgetsService],
})
export class GadgetsModule {}
