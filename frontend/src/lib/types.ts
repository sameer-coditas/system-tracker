// Shapes returned by the backend API (module 01 API contract).
export type Role = 'admin' | 'responder' | 'viewer'

export type Me = { id: string; name: string; email: string; role: Role; timezone: string }

export type TeamRef = { id: string; name: string; isLead: boolean }

export type AdminUser = Me & { active: boolean; teams: TeamRef[] }

export type PersonRef = { id: string; name: string }

export type Team = {
  id: string
  name: string
  lead: PersonRef | null
  slackChannel: string | null
  emailList: string | null
  members: PersonRef[]
}

export type PagingRule = 'immediate_all_hours' | 'business_hours' | 'no_page'
export type UpdateCadence = 'every_30_min' | 'every_60_min' | 'on_status_change'
export type SeverityLevelId = 'SEV1' | 'SEV2' | 'SEV3' | 'SEV4'

export type SeverityLevel = {
  level: SeverityLevelId
  rank: number
  definition: string
  example: string
  pagingRule: PagingRule
  pagingRuleLabel: string
  updateCadence: UpdateCadence
  updateCadenceMinutes: number | null
  updateCadenceLabel: string
  postmortemRequired: boolean
}

export type AuthConfig = { passwordFallback: boolean; ssoProtocol: 'oidc' | 'saml' }
