import { IsEmail } from 'class-validator';
import { UserRole } from '../entities/user.entity';

export class UpdateUserDto {
  firstName?: string;
  lastName?: string;
  @IsEmail()
  email?: string;
  password?: string;
  role?: UserRole;
}
