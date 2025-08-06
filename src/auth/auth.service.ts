import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User } from './entities/user.entity';
import { LoginUserDto, CreateUserDto } from './dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}
  async create(createUserDto: CreateUserDto) {
    try {
      const { password:passwordToHash, ...userData } = createUserDto;

      const user = this.userRepository.create({
        ...userData,
        password: bcrypt.hashSync(passwordToHash, 10),
      });

      await this.userRepository.save(user);

      const { password, ...restUser } = user;

      return {
        ...restUser,
        token: this.getJwtToken({ id: user.id }),
      };
    } catch (error) {
      this.handleDBErrors(error);
    }
  }

  async login(loginUserDto: LoginUserDto) {
    const { password, email } = loginUserDto;
    const user = await this.userRepository.findOne({
      where: { email },
      select: { email: true, password: true, id: true },
    });

    if (!user) {
      throw new UnauthorizedException('Credentials are not valid');
    }

    if (!bcrypt.compareSync(password, user.password)) {
      throw new UnauthorizedException('Credentials are not valid');
    }
    return {
      ...user,
      token: this.getJwtToken({ id: user.id }),
    };
  }

  // async checkAuthStatus(token:string){
  //   const {id} = this.verifyToken(token);
  //   if(!id){
  //     throw new NotFoundException('id not found')
  //   }
  //   const user = await this.userRepository.findOne({
  //     where: {id},
  //     select: { email:true, password:true, fullName:true, id:true}
  //   })

  //   if(!user){
  //     throw new UnauthorizedException('Credential are not valid')
  //   }
  //   return {
  //     ...user,
  //     token: this.getJwtToken({id: user.id})
  //   }
  // }

  checkAuthStatus(user: User) {
    return {
      ...user,
      token: this.getJwtToken({ id: user.id }),
    };
  }

  private getJwtToken(payload: JwtPayload) {
    const token = this.jwtService.sign(payload);
    return token;
  }

  // private verifyToken(token: string) {
  //   const data = this.jwtService.verify(token);
  //   return data;
  // }

  private handleDBErrors(error: any): never {
    if (error.code === '23505') {
      throw new BadRequestException(error.detail);
    }
    console.log(error);
    throw new InternalServerErrorException('Please check server logs');
  }
}
