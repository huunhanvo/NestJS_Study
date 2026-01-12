import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseInterceptors,
  UseGuards,
  Request,
} from '@nestjs/common';
import { UserService } from './user.service';
import { User } from './entities/user.entity';

import { RegisterUserDto } from './dto/registerUser.dto';
import { AuthService } from 'src/user/auth.service';
import { LoginUserDto } from './dto/loginUser.dto';
import { AuthGuard } from 'src/Guards/auth.guard';
import { CurrentUser } from './decorator/currentUser.decorator';
import { RoleGuard } from 'src/Guards/role.guard';
import { UpdateUserDto } from './dto/updateUser.dto';

@Controller('user')
@UseInterceptors(ClassSerializerInterceptor)
export class UserController {
  constructor(
    private userService: UserService,
    private authService: AuthService,
  ) {}
  @Post()
  registerUser(@Body() requestBody: RegisterUserDto) {
    return this.authService.register(requestBody);
  }
  @Post('/login')
  loginUser(@Body() requestBody: LoginUserDto) {
    return this.authService.login(requestBody);
  }
  @Get()
  @UseGuards(new RoleGuard(['admin']))
  @UseGuards(AuthGuard)
  getAllUsers() {
    return this.userService.findAllUsers();
  }
  @Get('current-user')
  @UseGuards(AuthGuard)
  getCurrentUser(@CurrentUser() currentUser: User) {
    return currentUser;
  }
  @Get('/:id')
  getUserById(@Param('id', ParseIntPipe) id: number) {
    return this.userService.findUserById(id);
  }
  @Patch('/:id')
  @UseGuards(new RoleGuard(['admin', 'user']))
  @UseGuards(AuthGuard)
  updateUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() requestBody: UpdateUserDto,
    @CurrentUser() currentUser: User,
  ) {
    return this.userService.updateUser(id, requestBody, currentUser);
  }
  @Post('/:id')
  @UseGuards(new RoleGuard(['admin', 'user']))
  @UseGuards(AuthGuard)
  deleteUserById(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() currentUser: User,
  ) {
    return this.userService.deleteUserById(id, currentUser);
  }
}
