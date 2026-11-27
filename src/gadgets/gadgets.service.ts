import { Injectable, Logger, NotFoundException, OnModuleInit } from '@nestjs/common';
import { GadgetEntity } from './gadget.entity';
import { CreateGadgetDto } from './dto/create-gadget.dto';
import { UpdateGadgetDto } from './dto/update-gadget.dto';
import { SlugService } from '../shared/slug/slug.service';
import { RequestIdService } from '../shared/request-id/request-id.service';

@Injectable()
export class GadgetsService implements OnModuleInit {
  private readonly logger = new Logger(GadgetsService.name);
  private readonly gadgets: GadgetEntity[] = [];

  constructor(
    private readonly slugService: SlugService,
    private readonly requestIdService: RequestIdService,
  ) {}

  onModuleInit(): void {
    this.create(
      { title: 'Pro Laptop 16', price: 45000, warrantyMonths: 24, cpu: 'Intel Core i7-13700H', ramGb: 16, stock: 8, description: 'Ноутбук для роботи та навчання' },
      'gadget-1',
    );
    this.create(
      { title: 'Smartphone Nova X', price: 18500, warrantyMonths: 12, cpu: 'Snapdragon 8 Gen 2', ramGb: 8, stock: 12, description: 'Сучасний смартфон' },
      'gadget-2',
    );
    this.logger.log('Ініціалізація модуля завершена. Завантажено початкові тестові дані.');
  }

  findAll(limit?: number): GadgetEntity[] {
    return limit === undefined ? this.gadgets : this.gadgets.slice(0, limit);
  }

  findOne(id: string): GadgetEntity | undefined {
    return this.gadgets.find((gadget) => gadget.id === id);
  }

  getById(id: string): GadgetEntity {
    const gadget = this.findOne(id);
    if (!gadget) {
      throw new NotFoundException(`Гаджет із id "${id}" не знайдено`);
    }
    return gadget;
  }

  create(dto: CreateGadgetDto, id?: string): GadgetEntity {
    const gadget: GadgetEntity = {
      id: id ?? `gadget-${Date.now()}`,
      title: dto.title,
      slug: this.slugService.generateSlug(dto.title),
      price: dto.price,
      warrantyMonths: dto.warrantyMonths,
      cpu: dto.cpu,
      ramGb: dto.ramGb,
      stock: dto.stock,
      description: dto.description,
    };
    this.gadgets.push(gadget);
    return gadget;
  }

  update(id: string, dto: UpdateGadgetDto): GadgetEntity {
    const gadget = this.getById(id);
    const changes = Object.fromEntries(
      Object.entries(dto).filter(([, value]) => value !== undefined),
    );
    Object.assign(gadget, changes);
    if (dto.title !== undefined) {
      gadget.slug = this.slugService.generateSlug(dto.title);
    }
    return gadget;
  }
}
