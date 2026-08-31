/**
 * Identity module API - roles, users, claim-types.
 * ABP REST endpoints; use generate-proxy for full typing.
 */
import { api } from './axios'

export interface PagedResultDto<T> {
  items: T[]
  totalCount: number
}

export interface PagedAndSortedResultRequestDto {
  maxResultCount?: number
  skipCount?: number
  sorting?: string
  filter?: string
}

export interface IdentityRoleDto {
  id: string
  name: string
  isDefault?: boolean
  isPublic?: boolean
  isStatic?: boolean
  concurrencyStamp?: string
}

export interface IdentityUserDto {
  id: string
  userName: string
  email?: string
  name?: string
  surname?: string
  phoneNumber?: string
  isActive?: boolean
  isLockedOut?: boolean
  lockoutEnabled?: boolean
  lockoutEnd?: string
  emailConfirmed?: boolean
  phoneNumberConfirmed?: boolean
  twoFactorEnabled?: boolean
  creationTime?: string
  lastModificationTime?: string
  concurrencyStamp?: string
  extraProperties?: Record<string, unknown>
}

export interface CreateIdentityRoleDto {
  name: string
  isDefault?: boolean
  isPublic?: boolean
}

export interface UpdateIdentityRoleDto extends CreateIdentityRoleDto {
  concurrencyStamp?: string
}


export interface UpdateIdentityUserDto {
  userName?: string
  email?: string
  name?: string
  surname?: string
  phoneNumber?: string
  isActive?: boolean
  lockoutEnabled?: boolean
  roleNames?: string[]
  concurrencyStamp?: string
}

export interface IdentityClaimTypeDto {
  id: string
  name: string
  required?: boolean
  isStatic?: boolean
  valueType?: string
  regex?: string
  regexDescription?: string
  description?: string
  concurrencyStamp?: string
}

export interface CreateIdentityClaimTypeDto {
  name: string
  required?: boolean
  isStatic?: boolean
  valueType?: string
  regex?: string
  regexDescription?: string
  description?: string
}

export interface UpdateIdentityClaimTypeDto extends CreateIdentityClaimTypeDto {
  concurrencyStamp?: string
}

export interface IdentityClaimDto {
  claimType: string
  claimValue: string
}

export interface UserLookupSearchDto {
  filter?: string
  maxResultCount?: number
  skipCount?: number
}

export interface GetIdentityUsersInput extends PagedAndSortedResultRequestDto {
  filter?: string
  roleId?: string
  organizationUnitId?: string
  userName?: string
  phoneNumber?: string
  emailAddress?: string
  name?: string
  surname?: string
  isLockedOut?: boolean
  notActive?: boolean
  emailConfirmed?: boolean
  isExternal?: boolean
  maxCreationTime?: string
  minCreationTime?: string
  maxModificationTime?: string
  minModificationTime?: string
}

// Roles
export function getRoles(params?: PagedAndSortedResultRequestDto) {
  return api.get<PagedResultDto<IdentityRoleDto>>('/identity/roles', { params }).then((r) => r.data)
}

export function getRole(id: string) {
  return api.get<IdentityRoleDto>(`/identity/roles/${id}`).then((r) => r.data)
}

export function createRole(body: CreateIdentityRoleDto) {
  return api.post<IdentityRoleDto>('/identity/roles', body).then((r) => r.data)
}

export function updateRole(id: string, body: UpdateIdentityRoleDto) {
  return api.put<IdentityRoleDto>(`/identity/roles/${id}`, body).then((r) => r.data)
}

export function deleteRole(id: string) {
  return api.delete(`/identity/roles/${id}`)
}

export function getRoleClaims(roleId: string) {
  return api
    .get<IdentityClaimDto[]>(`/identity/roles/${roleId}/claims`)
    .then((r) => r.data)
}

export function updateRoleClaims(roleId: string, claims: IdentityClaimDto[]) {
  return api.put(`/identity/roles/${roleId}/claims`, claims)
}

export function moveAllUsersFromRole(roleId: string, targetRoleId?: string) {
  return api.put(`/identity/roles/${roleId}/move-all-users`, null, {
    params: targetRoleId ? { roleId: targetRoleId } : undefined,
  })
}

// Users
export function getUsers(params?: GetIdentityUsersInput) {
  return api.get<PagedResultDto<IdentityUserDto>>('/identity/users', { params }).then((r) => r.data)
}

export function getUser(id: string) {
  return api.get<IdentityUserDto>(`/identity/users/${id}`).then((r) => r.data)
}


export function updateUser(id: string, body: UpdateIdentityUserDto) {
  return api.put<IdentityUserDto>(`/identity/users/${id}`, body).then((r) => r.data)
}

export function deleteUser(id: string) {
  return api.delete(`/identity/users/${id}`)
}

export function getUserRoles(userId: string) {
  return api
    .get<{ items?: IdentityRoleDto[] }>(`/identity/users/${userId}/roles`)
    .then((r) => r.data?.items ?? r.data ?? [])
}

export function setUserRoles(userId: string, roleNames: string[]) {
  return api.put(`/identity/users/${userId}/roles`, { roleNames })
}

export function getUserClaims(userId: string) {
  return api
    .get<IdentityClaimDto[]>(`/identity/users/${userId}/claims`)
    .then((r) => r.data)
}

export function updateUserClaims(userId: string, claims: IdentityClaimDto[]) {
  return api.put(`/identity/users/${userId}/claims`, claims)
}

export function lockUser(userId: string, lockoutEnd: string) {
  return api.put(`/identity/users/${userId}/lock/${lockoutEnd}`)
}

export function unlockUser(userId: string) {
  return api.put(`/identity/users/${userId}/unlock`)
}

export function setUserPassword(userId: string, password: string) {
  return api.put(`/identity/users/${userId}/change-password`, { password })
}

export function getUserTwoFactorEnabled(userId: string) {
  return api
    .get<boolean>(`/identity/users/${userId}/two-factor-enabled`)
    .then((r) => r.data)
}

export function setUserTwoFactorEnabled(userId: string, enabled: boolean) {
  return api.put(`/identity/users/${userId}/two-factor/${enabled}`)
}

export interface UserSessionDto {
  id: string
  sessionId?: string
  device?: string
  deviceInfo?: string
  clientId?: string
  ipAddresses?: string
  signedIn?: string
  lastAccessed?: string
}

export function getUserSessions(userId: string) {
  return api
    .get<PagedResultDto<UserSessionDto>>('/identity/sessions', {
      params: { userId },
    })
    .then((r) => r.data)
}

export function revokeUserSession(_userId: string, sessionId: string) {
  return api.delete(`/identity/sessions/${sessionId}`)
}

// Claim Types
export function getClaimTypes(params?: PagedAndSortedResultRequestDto) {
  return api.get<PagedResultDto<IdentityClaimTypeDto>>('/identity/claim-types', { params }).then((r) => r.data)
}

export function getClaimType(id: string) {
  return api.get<IdentityClaimTypeDto>(`/identity/claim-types/${id}`).then((r) => r.data)
}

export function createClaimType(body: CreateIdentityClaimTypeDto) {
  return api.post<IdentityClaimTypeDto>('/identity/claim-types', body).then((r) => r.data)
}

export function updateClaimType(id: string, body: UpdateIdentityClaimTypeDto) {
  return api.put<IdentityClaimTypeDto>(`/identity/claim-types/${id}`, body).then((r) => r.data)
}

export function deleteClaimType(id: string) {
  return api.delete(`/identity/claim-types/${id}`)
}

// Organization Units (Pro)
export interface OrganizationUnitDto {
  id: string
  displayName: string
  code?: string
  parentId?: string | null
  parent?: OrganizationUnitDto | null
}

export interface OrganizationUnitWithChildrenDto extends OrganizationUnitDto {
  children?: OrganizationUnitWithChildrenDto[]
}

export function getOrganizationUnits() {
  return api
    .get<{ items: OrganizationUnitDto[] }>('/identity/organization-units/all')
    .then((r) => {
      const flat = Array.isArray(r.data) ? r.data : (r.data.items ?? [])
      return buildOuTree(flat)
    })
}

function buildOuTree(flat: OrganizationUnitDto[]): OrganizationUnitWithChildrenDto[] {
  const map = new Map<string, OrganizationUnitWithChildrenDto>()
  for (const ou of flat) {
    map.set(ou.id, { ...ou, children: [] })
  }
  const roots: OrganizationUnitWithChildrenDto[] = []
  for (const ou of map.values()) {
    if (ou.parentId && map.has(ou.parentId)) {
      map.get(ou.parentId)!.children!.push(ou)
    } else {
      roots.push(ou)
    }
  }
  return roots
}

export function createOrganizationUnit(body: { displayName: string; parentId?: string }) {
  return api
    .post<OrganizationUnitDto>('/identity/organization-units', body)
    .then((r) => r.data)
}

export function updateOrganizationUnit(id: string, body: { displayName: string }) {
  return api
    .put<OrganizationUnitDto>(`/identity/organization-units/${id}`, body)
    .then((r) => r.data)
}

export function deleteOrganizationUnit(id: string) {
  return api.delete(`/identity/organization-units/${id}`)
}

export function moveOrganizationUnit(id: string, newParentId?: string | null) {
  return api.put(`/identity/organization-units/${id}/move`, { id, newParentId: newParentId ?? null })
}

export function getOrganizationUnitMembers(
  id: string,
  params?: PagedAndSortedResultRequestDto
) {
  return api
    .get<PagedResultDto<IdentityUserDto>>(`/identity/organization-units/${id}/members`, { params })
    .then((r) => r.data)
}

export function addOrganizationUnitMembers(id: string, userIds: string[]) {
  return api.put(`/identity/organization-units/${id}/members`, { userIds })
}

export function removeOrganizationUnitMember(id: string, memberId: string) {
  return api.delete(`/identity/organization-units/${id}/members/${memberId}`)
}

export function getOrganizationUnitRoles(
  id: string,
  params?: PagedAndSortedResultRequestDto
) {
  return api
    .get<PagedResultDto<IdentityRoleDto>>(`/identity/organization-units/${id}/roles`, { params })
    .then((r) => r.data)
}

export function addOrganizationUnitRoles(id: string, roleIds: string[]) {
  return api.put(`/identity/organization-units/${id}/roles`, { roleIds })
}

export function removeOrganizationUnitRole(id: string, roleId: string) {
  return api.delete(`/identity/organization-units/${id}/roles/${roleId}`)
}

export function moveAllUsersFromOrganizationUnit(id: string) {
  return api.put(`/identity/organization-units/${id}/move-all-users`)
}

export function getAvailableUsersForOrganizationUnit(
  id: string,
  params?: PagedAndSortedResultRequestDto
) {
  return api
    .get<PagedResultDto<IdentityUserDto>>(
      '/identity/organization-units/available-users',
      { params: { ...params, id } }
    )
    .then((r) => r.data)
}

export function getAvailableRolesForOrganizationUnit(
  id: string,
  params?: PagedAndSortedResultRequestDto
) {
  return api
    .get<PagedResultDto<IdentityRoleDto>>(
      '/identity/organization-units/available-roles',
      { params: { ...params, id } }
    )
    .then((r) => r.data)
}

// Security Logs (Pro)
export interface IdentitySecurityLogDto {
  id: string
  applicationName?: string
  identity?: string
  action?: string
  userId?: string
  userName?: string
  tenantId?: string
  tenantName?: string
  clientId?: string
  correlationId?: string
  clientIpAddress?: string
  creationTime?: string
}

export interface GetSecurityLogsInput extends PagedAndSortedResultRequestDto {
  startTime?: string
  endTime?: string
  applicationName?: string
  identity?: string
  action?: string
  userName?: string
  clientId?: string
  correlationId?: string
  clientIpAddress?: string
}

export function getSecurityLogs(params?: GetSecurityLogsInput) {
  return api
    .get<PagedResultDto<IdentitySecurityLogDto>>('/identity/security-logs', { params })
    .then((r) => r.data)
}
