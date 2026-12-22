import { Navigate, Route, Routes } from 'react-router'
import { AdminLayout } from '@/components/AdminLayout'
import { AppShell } from '@/components/AppShell'
import { RequireAuth } from '@/components/RequireAuth'
import { PlaceholderPage } from '@/pages/PlaceholderPage'
import { SignInPage } from '@/pages/SignInPage'
import { SeverityLevelsPage } from '@/pages/admin/SeverityLevelsPage'
import { TeamFormPage } from '@/pages/admin/TeamFormPage'
import { TeamsPage } from '@/pages/admin/TeamsPage'
import { UserFormPage } from '@/pages/admin/UserFormPage'
import { UsersPage } from '@/pages/admin/UsersPage'

/** Routes of the single-page app. Pages owned by other modules are placeholders until those modules are built. */
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/sign-in" element={<SignInPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route index element={<PlaceholderPage title="Home" module="10-dashboards-reporting" />} />
          <Route path="incidents" element={<PlaceholderPage title="Incidents" module="04-incident-management" />} />
          <Route path="incidents/:id" element={<PlaceholderPage title="Incident" module="04-incident-management" />} />
          <Route path="status" element={<PlaceholderPage title="Status" module="03-service-catalog" />} />
          <Route path="oncall" element={<PlaceholderPage title="On-call" module="06-people-oncall" />} />
          <Route path="services" element={<PlaceholderPage title="Services" module="03-service-catalog" />} />
          <Route path="my-actions" element={<PlaceholderPage title="My actions" module="08-action-tracking" />} />
          <Route path="reports" element={<PlaceholderPage title="Reports" module="10-dashboards-reporting" />} />
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/users" replace />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="users/new" element={<UserFormPage />} />
            <Route path="users/:id" element={<UserFormPage />} />
            <Route path="teams" element={<TeamsPage />} />
            <Route path="teams/new" element={<TeamFormPage />} />
            <Route path="teams/:id" element={<TeamFormPage />} />
            <Route path="severity-levels" element={<SeverityLevelsPage />} />
            <Route path="severity-levels/:level" element={<SeverityLevelsPage />} />
            <Route path="cadences-templates" element={<PlaceholderPage title="Update cadences & templates" module="07-communication" />} />
            <Route path="rotas" element={<PlaceholderPage title="On-call rotas" module="06-people-oncall" />} />
            <Route path="services" element={<PlaceholderPage title="Services" module="03-service-catalog" />} />
            <Route path="data-retention" element={<PlaceholderPage title="Data retention" module="11-data-retention" />} />
            <Route path="audit-log" element={<PlaceholderPage title="Audit log" module="01-access-administration (v1, P1)" />} />
            <Route path="*" element={<PlaceholderPage title="Page not found" />} />
          </Route>
          <Route path="*" element={<PlaceholderPage title="Page not found" />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default AppRoutes
