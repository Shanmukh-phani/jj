import { Category } from '../models/Category.js';
import { Enquiry } from '../models/Enquiry.js';
import { Project } from '../models/Project.js';
import { Service } from '../models/Service.js';
import { Testimonial } from '../models/Testimonial.js';

function toActivityItem(type, doc, title) {
  return {
    id: `${type}-${doc._id}`,
    type,
    title,
    status: doc.isPublished === undefined ? doc.status : doc.isPublished ? 'published' : 'draft',
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export async function getDashboardOverview() {
  const [
    totalProjects,
    publishedProjects,
    totalEnquiries,
    totalCategories,
    totalTestimonials,
    totalServices,
    enquiryStatusRows,
    recentProjects,
    latestEnquiries,
    recentCategories,
    recentServices,
    recentTestimonials,
  ] = await Promise.all([
    Project.countDocuments(),
    Project.countDocuments({ isPublished: true }),
    Enquiry.countDocuments(),
    Category.countDocuments(),
    Testimonial.countDocuments(),
    Service.countDocuments(),
    Enquiry.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Project.find()
      .sort({ updatedAt: -1 })
      .limit(5)
      .populate('category', 'name slug')
      .select('title slug location year isPublished featured coverImage category createdAt updatedAt')
      .lean(),
    Enquiry.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email phone propertyType location status createdAt updatedAt')
      .lean(),
    Category.find().sort({ updatedAt: -1 }).limit(5).select('name isPublished createdAt updatedAt').lean(),
    Service.find().sort({ updatedAt: -1 }).limit(5).select('title isPublished createdAt updatedAt').lean(),
    Testimonial.find().sort({ updatedAt: -1 }).limit(5).select('name isPublished createdAt updatedAt').lean(),
  ]);

  const enquiryStatus = {
    new: 0,
    contacted: 0,
    'in-progress': 0,
    completed: 0,
  };

  for (const row of enquiryStatusRows) {
    const key = row._id === 'closed' ? 'completed' : row._id;
    if (key && enquiryStatus[key] !== undefined) {
      enquiryStatus[key] += row.count;
    }
  }

  const recentActivity = [
    ...recentProjects.map((doc) => toActivityItem('project', doc, doc.title)),
    ...latestEnquiries.map((doc) => toActivityItem('enquiry', doc, `${doc.name} enquiry`)),
    ...recentCategories.map((doc) => toActivityItem('category', doc, doc.name)),
    ...recentServices.map((doc) => toActivityItem('service', doc, doc.title)),
    ...recentTestimonials.map((doc) => toActivityItem('testimonial', doc, doc.name)),
  ]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 8);

  return {
    stats: {
      totalProjects,
      publishedProjects,
      totalEnquiries,
      totalCategories,
      totalTestimonials,
      totalServices,
    },
    enquiryStatus,
    recentProjects,
    latestEnquiries,
    recentActivity,
  };
}
