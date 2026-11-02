import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectsModule } from '../projects/projects.module';
import { UsersModule } from '../users/users.module';
import { ProjectInvitation } from './invitation.entity';
import { InvitationsController } from './invitations.controller';
import { InvitationsService } from './invitations.service';

@Module({
	imports: [UsersModule, ProjectsModule, TypeOrmModule.forFeature([ProjectInvitation])],
	controllers: [InvitationsController],
	providers: [InvitationsService],
})
export class InvitationsModule {}
