import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from 'src/user/user.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private userService: UserService,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    try {
      //1. Lấy token từ header
      const token = request.headers.authorization.split(' ')[1];
      if (!token) {
        throw new ForbiddenException('Không có token truy cập');
      }
      //2. Kiểm tra token
      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET,
      });
      //3. tìm user tương ứng với token
      const user = await this.userService.findUserByEmail(payload.email);
      if (!user) {
        throw new BadRequestException(
          'Người dùng không hợp lệ token, vui lòng đăng nhập lại để lấy token mới',
        );
      }
      //4) Nếu có user thì cho phép truy cập, ngược lại từ chối
      request.currentUser = user;
    } catch (error) {
      console.error('JWT verify error:', error);
      throw new ForbiddenException('Token không hợp lệ');
    }
    return true;
  }
}
