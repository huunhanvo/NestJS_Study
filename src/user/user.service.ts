import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { RegisterUserDto } from './dto/registerUser.dto';
import { UpdateUserDto } from './dto/updateUser.dto';
import * as bcrypt from 'bcrypt';
import { Permission } from 'src/Helper/checkPermission.helper';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
  ) {}
  //CRUD
  // CREATE
  async createUser(requestBody: RegisterUserDto): Promise<User> {
    const newUser = this.userRepository.create(requestBody);
    return await this.userRepository.save(newUser);
  }

  // READ ALL
  async findAllUsers(): Promise<User[]> {
    return await this.userRepository.find();
  }

  // READ ONE
  async findUserById(id: number): Promise<User> {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`Không tìm thấy người dùng với id ${id}`);
    }
    return user;
  }
  findUserByEmail(email: string) {
    return this.userRepository.findOneBy({ email });
  }

  // UPDATE
  async updateUser(
    id: number,
    requestBody: UpdateUserDto,
    currentUser: User,
  ): Promise<User> {
    const user = await this.findUserById(id);
    Permission.check(id, currentUser);
    // const hashedPassword = await bcrypt.hash(requestBody.password, 10);
    // requestBody.password = hashedPassword;
    const updatedUser = { ...user, ...requestBody };
    return await this.userRepository.save(updatedUser);
  }
  // DELETE
  async deleteUserById(id: number, currentUser: User): Promise<User> {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`Không tìm thấy người dùng với id ${id}`);
    }
    Permission.check(id, currentUser);
    return await this.userRepository.remove(user);
  }
}
