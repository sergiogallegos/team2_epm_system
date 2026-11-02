import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { CurrentUser, Public } from '../auth/auth.decorators';
import { PageDto } from '../common/input.dto';
import { Actor } from '../common/types';
import { CreateInvitationDto } from './invitation.dto';
import {
	AcceptedInvitation,
	InvitationPreview,
	InvitationView,
	IssuedInvitation,
} from './invitation.entity';
import { InvitationsService } from './invitations.service';

/** Contracts 52–56. The service checks project roles; a token is only ever hashed and compared. */
@Controller()
export class InvitationsController {
	constructor(private readonly invitations: InvitationsService) {}

	@Post('projects/:id/invitations')
	createInvitation(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: CreateInvitationDto,
		@CurrentUser() actor: Actor,
	): Promise<IssuedInvitation> {
		return this.invitations.create(id, dto, actor);
	}

	@Get('projects/:id/invitations')
	listInvitations(
		@Param('id', ParseUUIDPipe) id: string,
		@CurrentUser() actor: Actor,
		@Query() page: PageDto,
	): Promise<InvitationView[]> {
		return this.invitations.list(id, actor, page);
	}

	@Post('projects/:id/invitations/:invitationId/regenerate')
	@HttpCode(200)
	regenerateInvitation(
		@Param('id', ParseUUIDPipe) id: string,
		@Param('invitationId', ParseUUIDPipe) invitationId: string,
		@CurrentUser() actor: Actor,
	): Promise<IssuedInvitation> {
		return this.invitations.regenerate(id, invitationId, actor);
	}

	@Post('projects/:id/invitations/:invitationId/cancel')
	@HttpCode(200)
	cancelInvitation(
		@Param('id', ParseUUIDPipe) id: string,
		@Param('invitationId', ParseUUIDPipe) invitationId: string,
		@CurrentUser() actor: Actor,
	): Promise<InvitationView> {
		return this.invitations.cancel(id, invitationId, actor);
	}

	@Public()
	@Get('invitations/:token')
	getInvitation(@Param('token') token: string): Promise<InvitationPreview> {
		return this.invitations.findByToken(token);
	}

	@Post('invitations/:token/accept')
	@HttpCode(200)
	acceptInvitation(
		@Param('token') token: string,
		@CurrentUser() actor: Actor,
	): Promise<AcceptedInvitation> {
		return this.invitations.accept(token, actor);
	}
}
