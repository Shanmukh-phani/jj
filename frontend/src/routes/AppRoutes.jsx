import { Route, Routes } from 'react-router-dom'
import AdminAuthProvider from '../components/admin/AdminAuthProvider.jsx'
import AdminLayout from '../components/admin/AdminLayout.jsx'
import GuestAdminRoute from '../components/admin/GuestAdminRoute.jsx'
import ProtectedAdminRoute from '../components/admin/ProtectedAdminRoute.jsx'
import SiteLayout from '../components/layout/SiteLayout.jsx'
import AboutPage from '../pages/AboutPage.jsx'
import AdminDashboardPage from '../pages/admin/AdminDashboardPage.jsx'
import AdminLoginPage from '../pages/admin/AdminLoginPage.jsx'
import CategoriesAdminPage from '../pages/admin/CategoriesAdminPage.jsx'
import ChangePasswordPage from '../pages/admin/ChangePasswordPage.jsx'
import DesignsAdminPage from '../pages/admin/DesignsAdminPage.jsx'
import EnquiriesAdminPage from '../pages/admin/EnquiriesAdminPage.jsx'
import ProjectEditorPage from '../pages/admin/ProjectEditorPage.jsx'
import ProjectsAdminPage from '../pages/admin/ProjectsAdminPage.jsx'
import ServicesAdminPage from '../pages/admin/ServicesAdminPage.jsx'
import SettingsAdminPage from '../pages/admin/SettingsAdminPage.jsx'
import TestimonialsAdminPage from '../pages/admin/TestimonialsAdminPage.jsx'
import CollectionPage from '../pages/CollectionPage.jsx'
import CollectionsPage from '../pages/CollectionsPage.jsx'
import ContactPage from '../pages/ContactPage.jsx'
import DesignDetailPage from '../pages/DesignDetailPage.jsx'
import GalleryPage from '../pages/GalleryPage.jsx'
import HomePage from '../pages/HomePage.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'
import ProjectDetailPage from '../pages/ProjectDetailPage.jsx'
import ProjectsPage from '../pages/ProjectsPage.jsx'
import ServicesPage from '../pages/ServicesPage.jsx'
import VideosPage from '../pages/VideosPage.jsx'
import GalleryAdminPage from '../pages/admin/GalleryAdminPage.jsx'
import VideosAdminPage from '../pages/admin/VideosAdminPage.jsx'
import AiVisualizerAdminPage from '../pages/admin/AiVisualizerAdminPage.jsx'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="collections" element={<CollectionsPage />} />
        <Route path="collections/:collection" element={<CollectionPage />} />
        <Route path="designs/:slug" element={<DesignDetailPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="projects/:slug" element={<ProjectDetailPage />} />
        <Route path="gallery" element={<GalleryPage />} />
        <Route path="videos" element={<VideosPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route element={<AdminAuthProvider />}>
        <Route path="admin/login" element={<GuestAdminRoute />}>
          <Route index element={<AdminLoginPage />} />
        </Route>

        <Route path="admin" element={<ProtectedAdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="projects" element={<ProjectsAdminPage />} />
            <Route path="projects/new" element={<ProjectEditorPage />} />
            <Route path="projects/:id/edit" element={<ProjectEditorPage />} />
            <Route path="categories" element={<CategoriesAdminPage />} />
            <Route path="services" element={<ServicesAdminPage />} />
            <Route path="testimonials" element={<TestimonialsAdminPage />} />
            <Route path="gallery" element={<GalleryAdminPage />} />
            <Route path="designs" element={<DesignsAdminPage />} />
            <Route path="videos" element={<VideosAdminPage />} />
            <Route path="ai-visualizer" element={<AiVisualizerAdminPage />} />
            <Route path="enquiries" element={<EnquiriesAdminPage />} />
            <Route path="settings" element={<SettingsAdminPage />} />
            <Route path="change-password" element={<ChangePasswordPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
