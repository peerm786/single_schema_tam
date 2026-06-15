import { ConflictException, Injectable, Scope } from '@nestjs/common';
import { comparePasswords, hashPassword } from './utility/utility';
import {
  BadRequestException,
  CustomException,
  NotAcceptableException,
  UnauthorizedException,
} from 'src/customException';
import { v4 as uuidv4 } from 'uuid';
import { JwtService } from '@nestjs/jwt';
import { IncomingHttpHeaders } from 'http';
import { Readable } from 'stream';
import FormData from 'form-data';
import axios, { AxiosError } from 'axios';
import { CreateUserDataDto } from './dto/create-user-data.dto';
import { TenantContextService } from 'prisma/tenant-context.service';
import { TenantPrismaService } from 'prisma/prisma.service';
import { AppAgDetailsService } from 'src/app-ag-details/app-ag-details.service';


@Injectable({ scope: Scope.REQUEST })
export class UsersService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService,
    private readonly appAgDetailsService: AppAgDetailsService,
  ) { }


  getPrismaClient() {
    // Tenant-scoped client: every query is automatically filtered by
    // trs_tenant_id (see prisma/tenant.extension.ts).
    return this.tenantPrismaService.forTenant(this.tenantContextService.getTenantId());
  }

  async getUserList() {
    try {
      const userList = await this.getPrismaClient().user.findMany({
        orderBy: {
          user_id: 'asc',
        },
        include: {
          role: true
        }

      });
      return (userList ?? []).map((user) => ({ ...user, password: undefined, roleName: user.role?.role ?? null, role: undefined }));
    } catch (error) {
      throw error;
    }
  }


  async createUser(data: CreateUserDataDto) {
    try {

      const { roleId, password, ...record } = data;

      return await this.getPrismaClient().user.create({
        data: {
          ...record,
          password: hashPassword(password),

          role: {
            connect: { role_id: roleId },
          },
        },
      });
    } catch (error: any) {
      if (error.code === "P2002") {
        throw new ConflictException("User already exists");
      }

      throw error;
    }
    ``
  }

  async userLogin(loginDetails) {
    try {
      const { username, password } = loginDetails;
      if (!username || !password) {
        throw new BadRequestException('Check all credentials given correctly');
      }
      const tenant = this.tenantContextService.getTenant();
      const db = this.getPrismaClient();

      const user = await db.user.findFirst({
        where: {
          OR: [
            { email: username },
            { loginId: username },
          ],
        },
      });

      if (!user) {
        throw new UnauthorizedException('Invalid username');
      }

      // 2️⃣ Compare password
      const isPasswordValid = comparePasswords(password, user.password);

      if (!isPasswordValid) {
        throw new NotAcceptableException(
          'Password does not match, Please try again',
        );
      }

      const sid = uuidv4(); // Generate a unique session ID
      const tenantDetails = await this.appAgDetailsService.getTenantProfile(tenant);
      const clientCode = tenant.toLowerCase().startsWith('ct') ? tenant : tenantDetails.clientCode;

      const token = await this.jwtService.signAsync(
        {
          loginId: user.loginId,
          client: clientCode,
          sid,
          role: user.roleId!.toString(),
          id: user.user_id.toString(),
        },
        {
          secret: process.env.ACCESS_TOKEN_SECRET,
          expiresIn: process.env.ACCESS_TOKEN_EXPIRE_TIME as any,
        },
      );

      let refreshToken = await this.jwtService.signAsync(
        {
          loginId: user.loginId,
          role: user.roleId!.toString(),
          id: user.user_id.toString(),
        },
        {
          secret: process.env.REFRESH_TOKEN_SECRET,
          expiresIn: process.env.REFRESH_TOKEN_EXPIRE_TIME as any,
        },
      );

      await db.session.create({
        data: {
          accessToken: token,
          refreshToken: refreshToken,
          sid: sid,
          createdOn: new Date().toISOString(),
        },
      });
      return {
        token,
        authorized: true,
        email: user.email,
      };
    } catch (error) {
      throw error;
    }
  }

  async introspect(headers: IncomingHttpHeaders) {
    try {
      const timeNow = Math.ceil(new Date().getTime() / 1000);
      const { authorization } = headers;

      if (!authorization || typeof authorization !== 'string') {
        throw new UnauthorizedException(`Token not found`);
      }

      const token = authorization.split(' ')[1];
      if (!token) {
        throw new UnauthorizedException(`Token not found`);
      }

      let payload;
      try {
        payload = await this.jwtService.verifyAsync(token, {
          secret: process.env.ACCESS_TOKEN_SECRET,
        });
      } catch (error) {
        payload = await this.jwtService.decode(token);
      }

      if (!payload || !payload.sid) {
        throw new UnauthorizedException(`Invalid access token`);
      }

      const session = await this.getPrismaClient().session.findUnique({
        where: { sid: payload.sid },
      });

      if (!session) {
        throw new UnauthorizedException('Invalid access token');
      }

      let refreshTokenPayload;
      try {
        refreshTokenPayload = await this.jwtService.verifyAsync(
          session.refreshToken,
          {
            secret: process.env.REFRESH_TOKEN_SECRET,
          },
        );
      } catch (error) {
        throw new UnauthorizedException('Invalid access token');
      }
      const isRfereshTokenExpired = refreshTokenPayload.exp < timeNow;
      if (isRfereshTokenExpired) {
        throw new UnauthorizedException('Invalid access token');
      }

      const isAccessTokenExpired = payload.exp < timeNow;

      const tenant = this.tenantContextService.getTenant();
      const tenantDetails = await this.appAgDetailsService.getTenantProfile(tenant);
      const clientCode = tenant.toLowerCase().startsWith('ct') ? tenant : tenantDetails.clientCode;

      if (isAccessTokenExpired) {
        const updatedToken = await this.jwtService.signAsync(
          {
            loginId: payload.loginId,
            role: payload.role,
            client: clientCode,
            sid: payload.sid,
          },
          {
            secret: process.env.ACCESS_TOKEN_SECRET,
            expiresIn: process.env.ACCESS_TOKEN_EXPIRE_TIME as any,
          },
        );
        await this.getPrismaClient().session.update({
          where: {
            sid: payload.sid, // must be unique field
          },
          data: {
            accessToken: updatedToken,
            updatedOn: new Date().toISOString(), // use Date object
          },
        });

        return { authenticated: true, updatedToken };
      } else {
        await this.getPrismaClient().session.update({
          where: {
            sid: payload.sid, // must be unique field
          },
          data: {
            accessToken: token,
            updatedOn: new Date().toISOString(), // use Date object
          },
        });
        return { authenticated: true };
      }
    } catch (error) {
      throw error;
    }
  }

  async getByIdUser(token) {
    try {
      if (token) {
        let tokenDecode = this.jwtService.decode(token, { json: true });
        if (tokenDecode.id) {
          let tId = tokenDecode.id;
          let getUserData = await this.getPrismaClient().user.findUnique({
            where: { user_id: tId },
            select: {
              user_id: true,   //id: true, need to modify this as id
              loginId: true,
              firstName: true,
              lastName: true,
              email: true,
              role: true,
              mobile: true,
              profile: true,
            },
          });
          if (getUserData) return getUserData;
        }
      }
    } catch (error) {
      throw error;
    }
  }

  async updateUser(token: string, data: any) {
    try {
      if (token) {
        let tokenDecode = this.jwtService.decode(token, { json: true });
        if (tokenDecode.id) {
          let tId = tokenDecode.id;


          const {
            user_id,
            created_at,
            updated_at,
            role,
            ...safeData
          } = data;

          let updateUserData = await this.getPrismaClient().user.update({
            where: { user_id: tId },
            data: safeData,
          });
          return updateUserData;
        }
      }
    } catch (error) {
      console.error("updateUser error:", error);
      throw error;
    }
  }

  async updateUserById(id: string, data: any) {
    try {
      if (id) {
        let updateUserData = await this.getPrismaClient().user.update({
          where: { user_id: Number(id) },
          data,
        });
        return updateUserData;
      }
    } catch (error) {
      throw error;
    }
  }

  async deleteusers(userIdList: number[]) {
    try {
      let deleteUsers = await this.getPrismaClient().user.deleteMany({
        where: {
          user_id: {
            in: userIdList,
          },
        },
      });
      return deleteUsers;
    } catch (error) {
      throw error;
    }
  }

  async resetPassword(token: string, data: any) {
    try {
      if (token) {
        let tokenDecode = this.jwtService.decode(token, { json: true });
        if (tokenDecode.id) {
          const { oldPassword, newPassword, confirmPassword } = data;
          let tId = tokenDecode.id;
          if (newPassword !== confirmPassword) {
            throw new Error('New password and confirm password not match');
          }

          const user = await this.getPrismaClient().user.findFirst({
            where: {
              user_id: tId,
            },
          });
          if (!user) {
            throw new Error('User not found');
          }

          const isMatch = comparePasswords(oldPassword, user.password);

          if (!isMatch) {
            throw new Error('Old password is incorrect');
          }

          const hashedPassword = hashPassword(newPassword);
          await this.getPrismaClient().user.update({
            where: { user_id: tId },
            data: {
              password: hashedPassword,
            },
          });

          return {
            message: 'Password reset successfully',
          };
        }
      }
    } catch (error) {
      throw new CustomException(
        error.message || 'Error occur in reset password',
        500,
      );
    }
  }

  async removeUser(id: number) {
    return this.getPrismaClient().user.delete({
      where: { user_id: id },
    });
  }

  async findAllUser() {
    return this.getPrismaClient().user.findMany();
  }

  async uploadImage(
    fileBuffer: Buffer,
    originalFilename: string,
    bucketFoldername?: string,
    folderPath?: string,
    filename?: string,
  ): Promise<string> {
    try {
      const filecdnhost = process.env.FILECDN_HOST;
      const filecdnusername = process.env.FILECDN_USERNAME;
      const filecdnpassword = process.env.FILECDN_PASSWORD;
      const fileName = filename || originalFilename;
      const bucket = bucketFoldername || 'torus'; // e.g., 'torus'
      const subFolder = folderPath || ''; // e.g., 'images'

      // const pathParts = [bucket, subFolder, fileName].filter(Boolean); // ✅ empty filter
      // return pathParts.join("/");
      const uploadUrl = subFolder
        ? `${filecdnhost}/buckets/${bucket}/${subFolder}/${fileName}`
        : `${filecdnhost}/buckets/${bucket}/${fileName}`;
      // const actualBuffer = fileBuffer;

      const form = new FormData();
      form.append('file', Readable.from(fileBuffer), fileName);

      const res = await axios.post(
        uploadUrl,
        form,
        {
          headers: form.getHeaders(),
          auth: {
            username: filecdnusername!,
            password: filecdnpassword!,
          },
          validateStatus: (status) => status < 500,
        },
      );

      if (res.status == 201) {
        return `${bucket}/${subFolder}/${fileName}`;
      } else {
        throw new ConflictException(
          res.data.message || 'Error Occured while uploading file',
        );
      }
    } catch (error) {
      if (error instanceof AxiosError) {
        const message =
          error.response?.data?.error ||
          error.response?.data?.message ||
          error.message;

        throw new ConflictException(message);
      }

      throw new ConflictException('Error occurred while uploading file');
    }
  }

  async getUserAccess(token: string) {
    if (!token) {
      throw new CustomException("Token missing", 401);
    }

    const decoded: any = this.jwtService.decode(token);

    const roleId = decoded?.role;

    if (!roleId) {
      throw new CustomException("Invalid token", 401);
    }

    const role = await this.getPrismaClient().role.findUnique({
      where: { role_id: roleId },
    });

    if (!role) {
      throw new CustomException("Role not found", 404);
    }

    return role;
  }
}
