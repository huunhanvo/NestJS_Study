import { BadRequestException, Injectable, Request } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { RegisterUserDto } from './dto/registerUser.dto';
import { UserService } from './user.service';
import { LoginUserDto } from './dto/loginUser.dto';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private userService: UserService,
  ) {}
  async register(requestBody: RegisterUserDto) {
    //check email tồn tại
    const userByEmail = await this.userService.findUserByEmail(
      requestBody.email,
    );
    if (userByEmail) {
      throw new BadRequestException('Email đã tồn tại');
    }
    //mã hóa mật khẩu
    const hashedPassword = await bcrypt.hash(requestBody.password, 10);
    requestBody.password = hashedPassword;
    //lưu người dùng vào db
    const saveUser = await this.userService.createUser(requestBody);
    //trả về token
    const payload = {
      id: saveUser.id,
      firstName: saveUser.fistName,
      lastName: saveUser.lastName,
      email: saveUser.email,
      role: saveUser.role,
    };
    const access_token = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_SECRET,
    });
    return {
      msg: 'Đăng ký thành công',
      access_token,
    };
  }
  async login(requestBody: LoginUserDto) {
    //kiểm tra email tồn tại
    const userByEmail = await this.userService.findUserByEmail(
      requestBody.email,
    );
    if (!userByEmail) {
      throw new BadRequestException('Email không đúng');
    }
    //kiểm tra mật khẩu
    const isPasswordValid = await bcrypt.compare(
      requestBody.password,
      userByEmail.password,
    );
    if (!isPasswordValid) {
      throw new BadRequestException('Mật khẩu không đúng');
    }
    //trả về token
    const payload = {
      id: userByEmail.id,
      firstName: userByEmail.fistName,
      lastName: userByEmail.lastName,
      email: userByEmail.email,
      role: userByEmail.role,
    };
    const access_token = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_SECRET,
    });
    return {
      msg: 'Đăng nhập thành công',
      access_token,
    };
  }
  getCurrentUser(@Request() req) {
    return req.currentUser;
  }
}
