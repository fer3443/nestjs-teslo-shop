import { Injectable } from '@nestjs/common';
import { ProductsService } from './../products/products.service';
import { initialData } from './data/seed-data';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../auth/entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

@Injectable()
export class SeedService {
  constructor(
    private readonly productService: ProductsService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}
  async runSeed() {
    await this.deleteTable();
    const adminUser = await this.insertUsers();
    await this.insertNewProducts(adminUser);
    return 'seed executed';
  }

  private async deleteTable() {
    await this.productService.deleteAllProduct();
    //borra todos los usuarios
    const queryBuilder = this.userRepository.createQueryBuilder();
    await queryBuilder.delete().where({}).execute();
  }

  private async insertUsers() {
    const seedUsers = initialData.users;
    const users: User[] = [];

    seedUsers.forEach((user) => {
      const { password, ...rest } = user;
      users.push(
        this.userRepository.create({
          ...rest,
          password: bcrypt.hashSync(password, 10),
        }),
      );
    });

    await this.userRepository.save(users);

    return users[0];
  }

  private async insertNewProducts(adminUser: User) {
    await this.productService.deleteAllProduct();

    const products = initialData.products;
    const insertPromises: Promise<any>[] = [];

    products.forEach((product) => {
      insertPromises.push(this.productService.create(product, adminUser));
    });
    await Promise.all(insertPromises);
    return true;
  }
}
