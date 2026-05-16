/**
 * 🌱 Database Seed Script
 * Populates the database with sample data for showcasing TaskFlow.
 *
 * Run: node seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Project = require('./models/Project');
const Task = require('./models/Task');
const Activity = require('./models/Activity');
const Notification = require('./models/Notification');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Project.deleteMany({}),
      Task.deleteMany({}),
      Activity.deleteMany({}),
      Notification.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');

    // =============================================
    // 1. CREATE 6 USERS (1 Admin + 5 Members)
    // =============================================
    const hashedPassword = await bcrypt.hash('Password123', 12);

    const usersData = [
      { name: 'Priyanshu Kumar', email: 'priyanshu@taskflow.com', password: hashedPassword, role: 'admin' },
      { name: 'Rahul Sharma', email: 'rahul@taskflow.com', password: hashedPassword, role: 'member' },
      { name: 'Sneha Patel', email: 'sneha@taskflow.com', password: hashedPassword, role: 'member' },
      { name: 'Arjun Mehta', email: 'arjun@taskflow.com', password: hashedPassword, role: 'member' },
      { name: 'Priya Singh', email: 'priya@taskflow.com', password: hashedPassword, role: 'member' },
      { name: 'Vikram Reddy', email: 'vikram@taskflow.com', password: hashedPassword, role: 'member' },
    ];

    const users = await User.insertMany(usersData);
    const [admin, rahul, sneha, arjun, priya, vikram] = users;
    console.log(`👥 Created ${users.length} users`);

    // =============================================
    // 2. CREATE 5 PROJECTS
    // =============================================
    const projectsData = [
      {
        title: 'E-Commerce Platform',
        description: 'Build a full-stack e-commerce platform with product catalog, cart, payment gateway, and order management system.',
        createdBy: admin._id,
        members: [admin._id, rahul._id, sneha._id, arjun._id],
        deadline: new Date('2026-07-15'),
        status: 'active',
      },
      {
        title: 'Mobile Banking App',
        description: 'React Native mobile application for digital banking with biometric auth, fund transfers, and bill payments.',
        createdBy: admin._id,
        members: [admin._id, priya._id, vikram._id],
        deadline: new Date('2026-08-30'),
        status: 'active',
      },
      {
        title: 'HR Management System',
        description: 'Employee management portal with attendance tracking, leave management, payroll processing, and performance reviews.',
        createdBy: admin._id,
        members: [admin._id, sneha._id, arjun._id, priya._id],
        deadline: new Date('2026-06-30'),
        status: 'active',
      },
      {
        title: 'AI Chatbot Integration',
        description: 'Develop and integrate an AI-powered customer support chatbot using OpenAI APIs with multi-language support.',
        createdBy: admin._id,
        members: [admin._id, rahul._id, vikram._id],
        deadline: new Date('2026-09-15'),
        status: 'active',
      },
      {
        title: 'Company Website Redesign',
        description: 'Complete redesign of the corporate website with modern UI, SEO optimization, blog section, and contact forms.',
        createdBy: admin._id,
        members: [admin._id, sneha._id, rahul._id, priya._id, vikram._id],
        deadline: new Date('2026-05-30'),
        status: 'active',
      },
    ];

    const projects = await Project.insertMany(projectsData);
    const [ecommerce, banking, hrms, chatbot, website] = projects;
    console.log(`📁 Created ${projects.length} projects`);

    // =============================================
    // 3. CREATE 30 TASKS (6 per project)
    // =============================================
    const today = new Date();
    const daysFromNow = (d) => new Date(today.getTime() + d * 86400000);
    const daysAgo = (d) => new Date(today.getTime() - d * 86400000);

    // Some fake attachments
    const sampleAttachments = [
      { filename: 'mockup-v1.png', originalName: 'mockup-v1.png', path: 'uploads/mockup-v1.png', size: 1024500 },
      { filename: 'api-specs.pdf', originalName: 'api-specs.pdf', path: 'uploads/api-specs.pdf', size: 2048000 },
    ];

    const tasksData = [
      // --- E-Commerce Platform (6 tasks) ---
      { title: 'Design product listing page', description: 'Create responsive product grid with filters, sorting, and pagination.', assignedTo: rahul._id, project: ecommerce._id, createdBy: admin._id, dueDate: daysFromNow(10), priority: 'high', status: 'in-progress', timeSpent: 5400, timerRunning: true, timerStartedAt: new Date(), attachments: [sampleAttachments[0]] },
      { title: 'Implement shopping cart API', description: 'Build REST endpoints for add/remove/update cart items with session management.', assignedTo: arjun._id, project: ecommerce._id, createdBy: admin._id, dueDate: daysFromNow(15), priority: 'urgent', status: 'pending', timeSpent: 0 },
      { title: 'Set up Stripe payment gateway', description: 'Integrate Stripe checkout for secure card payments and webhook handling.', assignedTo: sneha._id, project: ecommerce._id, createdBy: admin._id, dueDate: daysFromNow(20), priority: 'high', status: 'pending', timeSpent: 1200 },
      { title: 'Build order tracking system', description: 'Order status page with real-time tracking, email notifications, and order history.', assignedTo: rahul._id, project: ecommerce._id, createdBy: admin._id, dueDate: daysFromNow(25), priority: 'medium', status: 'pending', timeSpent: 0 },
      { title: 'Create admin inventory dashboard', description: 'Dashboard for managing product inventory, stock alerts, and bulk import/export.', assignedTo: arjun._id, project: ecommerce._id, createdBy: admin._id, dueDate: daysFromNow(30), priority: 'medium', status: 'pending', timeSpent: 0 },
      { title: 'Write unit tests for checkout flow', description: 'Jest + React Testing Library tests covering cart, checkout, and payment flows.', assignedTo: sneha._id, project: ecommerce._id, createdBy: admin._id, dueDate: daysAgo(2), priority: 'low', status: 'completed', timeSpent: 7200, attachments: [sampleAttachments[1]] },

      // --- Mobile Banking App (6 tasks) ---
      { title: 'Design login with biometric auth', description: 'Implement Face ID / fingerprint authentication screen with fallback PIN.', assignedTo: priya._id, project: banking._id, createdBy: admin._id, dueDate: daysFromNow(7), priority: 'urgent', status: 'in-progress', timeSpent: 3600 },
      { title: 'Build fund transfer module', description: 'NEFT/IMPS/UPI transfer screens with beneficiary management and OTP verification.', assignedTo: vikram._id, project: banking._id, createdBy: admin._id, dueDate: daysFromNow(14), priority: 'high', status: 'pending', timeSpent: 0 },
      { title: 'Implement transaction history', description: 'Scrollable transaction list with search, date filters, and downloadable statements.', assignedTo: priya._id, project: banking._id, createdBy: admin._id, dueDate: daysFromNow(12), priority: 'medium', status: 'pending', timeSpent: 450 },
      { title: 'Create bill payment integration', description: 'Integration with utility providers for electricity, water, gas, and telecom bill payments.', assignedTo: vikram._id, project: banking._id, createdBy: admin._id, dueDate: daysFromNow(21), priority: 'medium', status: 'pending', timeSpent: 0 },
      { title: 'Set up push notifications', description: 'Firebase Cloud Messaging for transaction alerts, payment reminders, and offers.', assignedTo: priya._id, project: banking._id, createdBy: admin._id, dueDate: daysAgo(3), priority: 'high', status: 'completed', timeSpent: 18000 },
      { title: 'Security audit and penetration testing', description: 'Conduct OWASP security assessment, fix vulnerabilities, and document security measures.', assignedTo: vikram._id, project: banking._id, createdBy: admin._id, dueDate: daysFromNow(28), priority: 'urgent', status: 'pending', timeSpent: 0 },

      // --- HR Management System (6 tasks) ---
      { title: 'Build employee onboarding flow', description: 'Multi-step form for new employee registration with document upload and verification.', assignedTo: sneha._id, project: hrms._id, createdBy: admin._id, dueDate: daysFromNow(5), priority: 'high', status: 'in-progress', timeSpent: 12400 },
      { title: 'Create attendance tracking module', description: 'Clock-in/out system with GPS verification, overtime calculation, and monthly reports.', assignedTo: arjun._id, project: hrms._id, createdBy: admin._id, dueDate: daysFromNow(10), priority: 'high', status: 'in-progress', timeSpent: 8600, timerRunning: true, timerStartedAt: new Date() },
      { title: 'Implement leave management system', description: 'Leave application, approval workflow, balance tracking, and holiday calendar.', assignedTo: priya._id, project: hrms._id, createdBy: admin._id, dueDate: daysAgo(1), priority: 'urgent', status: 'pending', timeSpent: 0 },
      { title: 'Design payroll processing engine', description: 'Salary computation with tax deductions, allowances, bonuses, and pay slip generation.', assignedTo: sneha._id, project: hrms._id, createdBy: admin._id, dueDate: daysFromNow(18), priority: 'medium', status: 'pending', timeSpent: 0 },
      { title: 'Build performance review module', description: '360-degree feedback system with KPI tracking, self-assessment, and manager reviews.', assignedTo: arjun._id, project: hrms._id, createdBy: admin._id, dueDate: daysFromNow(25), priority: 'low', status: 'pending', timeSpent: 0 },
      { title: 'Create employee directory search', description: 'Searchable directory with department filters, org chart, and contact information.', assignedTo: priya._id, project: hrms._id, createdBy: admin._id, dueDate: daysAgo(5), priority: 'low', status: 'completed', timeSpent: 4200 },

      // --- AI Chatbot Integration (6 tasks) ---
      { title: 'Set up OpenAI API integration', description: 'Configure GPT-4 API with token management, rate limiting, and error handling.', assignedTo: rahul._id, project: chatbot._id, createdBy: admin._id, dueDate: daysAgo(4), priority: 'urgent', status: 'completed', timeSpent: 14400, attachments: [sampleAttachments[1]] },
      { title: 'Build conversation management system', description: 'Chat history storage, session management, and context window optimization.', assignedTo: vikram._id, project: chatbot._id, createdBy: admin._id, dueDate: daysFromNow(8), priority: 'high', status: 'in-progress', timeSpent: 3000 },
      { title: 'Create training data pipeline', description: 'ETL pipeline for ingesting FAQ docs, product manuals, and support tickets as training data.', assignedTo: rahul._id, project: chatbot._id, createdBy: admin._id, dueDate: daysFromNow(15), priority: 'high', status: 'pending', timeSpent: 0 },
      { title: 'Implement multi-language support', description: 'Auto-detect user language and respond in Hindi, English, Tamil, and 5 other languages.', assignedTo: vikram._id, project: chatbot._id, createdBy: admin._id, dueDate: daysFromNow(22), priority: 'medium', status: 'pending', timeSpent: 0 },
      { title: 'Build analytics dashboard for chatbot', description: 'Track resolution rate, avg response time, user satisfaction, and escalation metrics.', assignedTo: rahul._id, project: chatbot._id, createdBy: admin._id, dueDate: daysFromNow(30), priority: 'medium', status: 'pending', timeSpent: 0 },
      { title: 'Deploy chatbot widget to production', description: 'Embeddable JS widget with customizable theme, position, and auto-greeting messages.', assignedTo: vikram._id, project: chatbot._id, createdBy: admin._id, dueDate: daysFromNow(35), priority: 'low', status: 'pending', timeSpent: 0 },

      // --- Company Website Redesign (6 tasks) ---
      { title: 'Create wireframes and mockups', description: 'Figma mockups for homepage, about, services, blog, and contact pages.', assignedTo: sneha._id, project: website._id, createdBy: admin._id, dueDate: daysAgo(7), priority: 'high', status: 'completed', timeSpent: 28800, attachments: [sampleAttachments[0]] },
      { title: 'Implement responsive homepage', description: 'Hero section, feature highlights, testimonials, CTA sections with smooth animations.', assignedTo: rahul._id, project: website._id, createdBy: admin._id, dueDate: daysAgo(1), priority: 'urgent', status: 'in-progress', timeSpent: 9600 },
      { title: 'Build blog CMS integration', description: 'Headless CMS integration for blog posts with categories, tags, and SEO metadata.', assignedTo: priya._id, project: website._id, createdBy: admin._id, dueDate: daysFromNow(5), priority: 'high', status: 'pending', timeSpent: 0 },
      { title: 'Set up SEO and meta tags', description: 'Implement structured data, Open Graph tags, sitemap, robots.txt, and schema markup.', assignedTo: vikram._id, project: website._id, createdBy: admin._id, dueDate: daysFromNow(8), priority: 'medium', status: 'pending', timeSpent: 0 },
      { title: 'Configure CI/CD deployment pipeline', description: 'GitHub Actions workflow for auto-deploy to Vercel/Netlify with preview environments.', assignedTo: rahul._id, project: website._id, createdBy: admin._id, dueDate: daysFromNow(3), priority: 'medium', status: 'pending', timeSpent: 0 },
      { title: 'Perform Lighthouse performance audit', description: 'Optimize Core Web Vitals, image compression, lazy loading, and bundle size reduction.', assignedTo: sneha._id, project: website._id, createdBy: admin._id, dueDate: daysFromNow(12), priority: 'low', status: 'pending', timeSpent: 0 },
    ];

    const tasks = await Task.insertMany(tasksData);
    console.log(`✅ Created ${tasks.length} tasks`);

    // =============================================
    // 4. CREATE ACTIVITIES (10 entries)
    // =============================================
    const activitiesData = [
      { user: admin._id, project: ecommerce._id, action: 'project_created', description: 'Created project "E-Commerce Platform"' },
      { user: admin._id, project: banking._id, action: 'project_created', description: 'Created project "Mobile Banking App"' },
      { user: admin._id, project: hrms._id, action: 'project_created', description: 'Created project "HR Management System"' },
      { user: admin._id, project: chatbot._id, action: 'project_created', description: 'Created project "AI Chatbot Integration"' },
      { user: admin._id, project: website._id, action: 'project_created', description: 'Created project "Company Website Redesign"' },
      { user: admin._id, project: ecommerce._id, action: 'member_added', description: 'Added Rahul Sharma to "E-Commerce Platform"' },
      { user: admin._id, project: ecommerce._id, task: tasks[0]._id, action: 'task_created', description: 'Created task "Design product listing page"' },
      { user: admin._id, project: ecommerce._id, task: tasks[5]._id, action: 'task_status_changed', description: 'Moved "Write unit tests for checkout flow" to completed' },
      { user: admin._id, project: website._id, task: tasks[24]._id, action: 'task_status_changed', description: 'Moved "Create wireframes and mockups" to completed' },
      { user: admin._id, project: chatbot._id, task: tasks[18]._id, action: 'task_assigned', description: 'Assigned "Set up OpenAI API integration" to Rahul Sharma' },
    ];

    await Activity.insertMany(activitiesData);
    console.log(`📝 Created ${activitiesData.length} activity logs`);

    // =============================================
    // 5. CREATE NOTIFICATIONS (8 entries)
    // =============================================
    const notificationsData = [
      { user: rahul._id, message: 'You\'ve been assigned a new task: "Design product listing page"', type: 'task_assigned', relatedTask: tasks[0]._id, relatedProject: ecommerce._id },
      { user: sneha._id, message: 'You\'ve been assigned a new task: "Set up Stripe payment gateway"', type: 'task_assigned', relatedTask: tasks[2]._id, relatedProject: ecommerce._id },
      { user: arjun._id, message: 'You\'ve been assigned a new task: "Implement shopping cart API"', type: 'task_assigned', relatedTask: tasks[1]._id, relatedProject: ecommerce._id },
      { user: priya._id, message: 'You\'ve been assigned a new task: "Design login with biometric auth"', type: 'task_assigned', relatedTask: tasks[6]._id, relatedProject: banking._id },
      { user: vikram._id, message: 'You\'ve been assigned a new task: "Build fund transfer module"', type: 'task_assigned', relatedTask: tasks[7]._id, relatedProject: banking._id },
      { user: sneha._id, message: 'You\'ve been assigned a new task: "Build employee onboarding flow"', type: 'task_assigned', relatedTask: tasks[12]._id, relatedProject: hrms._id },
      { user: rahul._id, message: 'Deadline approaching for "Implement responsive homepage" — due tomorrow!', type: 'deadline_near', relatedTask: tasks[25]._id, relatedProject: website._id },
      { user: priya._id, message: 'Task "Implement leave management system" is now overdue!', type: 'deadline_near', relatedTask: tasks[14]._id, relatedProject: hrms._id },
    ];

    await Notification.insertMany(notificationsData);
    console.log(`🔔 Created ${notificationsData.length} notifications`);

    // =============================================
    // SUMMARY
    // =============================================
    console.log('\n🎉 ═══════════════════════════════════════');
    console.log('   DATABASE SEEDED SUCCESSFULLY!');
    console.log('═══════════════════════════════════════════');
    console.log(`  👥 Users:         ${users.length} (1 admin + 5 members)`);
    console.log(`  📁 Projects:      ${projects.length}`);
    console.log(`  ✅ Tasks:         ${tasks.length} (6 per project)`);
    console.log(`  📝 Activities:    ${activitiesData.length}`);
    console.log(`  🔔 Notifications: ${notificationsData.length}`);
    console.log('═══════════════════════════════════════════');
    console.log('\n🔑 LOGIN CREDENTIALS (same password for all):');
    console.log('   Password: Password123\n');
    console.log('   👑 Admin:  priyanshu@taskflow.com');
    console.log('   👤 Member: rahul@taskflow.com');
    console.log('   👤 Member: sneha@taskflow.com');
    console.log('   👤 Member: arjun@taskflow.com');
    console.log('   👤 Member: priya@taskflow.com');
    console.log('   👤 Member: vikram@taskflow.com');
    console.log('\n🌐 Open http://localhost:5173 to explore!\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
};

seed();
