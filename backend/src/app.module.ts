import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseOptions } from '../db/database.config';
import { PolicyService } from './common/policy.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProjectsModule } from './projects/projects.module';
import { TasksModule } from './tasks/tasks.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { InvitationsModule } from './invitations/invitations.module';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { AdminGuard } from './auth/admin.guard';

@Global()
@Module({ providers: [PolicyService], exports: [PolicyService] })
class PolicyModule {}

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true }),
		PolicyModule,
		TypeOrmModule.forRootAsync({ inject: [ConfigService], useFactory: databaseOptions }),
		AuthModule,
		UsersModule,
		ProjectsModule,
		TasksModule,
		DashboardModule,
		InvitationsModule,
	],
	providers: [
		{ provide: APP_GUARD, useClass: JwtAuthGuard },
		{ provide: APP_GUARD, useClass: AdminGuard },
	],
})
export class AppModule {}
