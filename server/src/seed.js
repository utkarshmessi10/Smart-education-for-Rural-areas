import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function seed() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await prisma.analyticsEvent.deleteMany();
  await prisma.aIMessage.deleteMany();
  await prisma.aIConversation.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.resourceProgress.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash('password123', 10);

  // Create users
  const admin = await prisma.user.create({
    data: { email: 'admin@school.edu', name: 'Admin User', password, role: 'ADMIN' },
  });
  const teacher1 = await prisma.user.create({
    data: { email: 'teacher@school.edu', name: 'Priya Sharma', password, role: 'TEACHER' },
  });
  const teacher2 = await prisma.user.create({
    data: { email: 'teacher2@school.edu', name: 'Rajesh Kumar', password, role: 'TEACHER' },
  });
  const student1 = await prisma.user.create({
    data: { email: 'student@school.edu', name: 'Amit Patel', password, role: 'STUDENT' },
  });
  const student2 = await prisma.user.create({
    data: { email: 'student2@school.edu', name: 'Sunita Devi', password, role: 'STUDENT' },
  });
  const student3 = await prisma.user.create({
    data: { email: 'student3@school.edu', name: 'Ravi Verma', password, role: 'STUDENT' },
  });

  console.log('✅ Users created');

  // Create resources
  const resources = await Promise.all([
    prisma.resource.create({
      data: {
        title: 'Introduction to Basic Mathematics',
        description: 'Learn addition, subtraction, multiplication, and division with real-life examples from daily village life.',
        type: 'NOTES',
        category: 'Mathematics',
        fileUrl: '/uploads/math-basics.txt',
        fileSize: 2048,
        uploadedBy: teacher1.id,
      },
    }),
    prisma.resource.create({
      data: {
        title: 'Science: Plants Around Us',
        description: 'Understanding plant life, photosynthesis, and agriculture basics relevant to farming communities.',
        type: 'VIDEO',
        category: 'Science',
        fileUrl: 'placeholder-video-url', // Frontend will intercept and redirect to YouTube
        fileSize: 0,
        uploadedBy: teacher1.id,
      },
    }),
    prisma.resource.create({
      data: {
        title: 'English Basics: Everyday Vocabulary',
        description: 'Common English words and sentences used in daily life. Includes Hindi translations.',
        type: 'NOTES',
        category: 'English',
        fileUrl: '/uploads/english-vocab.txt',
        fileSize: 1024,
        uploadedBy: teacher2.id,
      },
    }),
    prisma.resource.create({
      data: {
        title: 'Mathematics Quiz: Fractions',
        description: 'Test your understanding of fractions with this interactive quiz.',
        type: 'QUIZ',
        category: 'Mathematics',
        fileUrl: '/uploads/fractions-quiz.txt',
        fileSize: 512,
        uploadedBy: teacher1.id,
      },
    }),
    prisma.resource.create({
      data: {
        title: 'History of India: Freedom Movement',
        description: 'Learn about India\'s struggle for independence with stories and examples.',
        type: 'PDF',
        category: 'Social Studies',
        fileUrl: '/uploads/freedom-movement.txt',
        fileSize: 3072,
        uploadedBy: teacher2.id,
      },
    }),
    prisma.resource.create({
      data: {
        title: 'Water Cycle Explained',
        description: 'How rain works - from evaporation to precipitation. Relates to monsoon farming.',
        type: 'VIDEO',
        category: 'Science',
        fileUrl: 'placeholder-video-url',
        fileSize: 0,
        uploadedBy: teacher1.id,
      },
    }),
  ]);

  console.log('✅ Resources created');

  // Create progress for students
  await prisma.resourceProgress.createMany({
    data: [
      { userId: student1.id, resourceId: resources[0].id, progress: 100, completed: true, downloaded: true },
      { userId: student1.id, resourceId: resources[1].id, progress: 60, completed: false, downloaded: true },
      { userId: student1.id, resourceId: resources[2].id, progress: 30, completed: false, downloaded: false },
      { userId: student2.id, resourceId: resources[0].id, progress: 80, completed: false, downloaded: true },
      { userId: student2.id, resourceId: resources[3].id, progress: 100, completed: true, downloaded: true },
      { userId: student3.id, resourceId: resources[1].id, progress: 45, completed: false, downloaded: true },
      { userId: student3.id, resourceId: resources[4].id, progress: 100, completed: true, downloaded: true },
    ],
  });

  console.log('✅ Resource progress created');

  // Create announcements
  await prisma.announcement.createMany({
    data: [
      { title: 'Welcome to the New Semester!', content: 'Dear students, welcome back! New learning materials have been uploaded. Check the resources section.', authorId: teacher1.id },
      { title: 'Science Quiz This Friday', content: 'There will be a science quiz on plants and water cycle this Friday. Please prepare accordingly.', authorId: teacher1.id },
      { title: 'System Maintenance Notice', content: 'The platform will be updated this Sunday. Offline materials will still work.', authorId: admin.id },
    ],
  });

  console.log('✅ Announcements created');

  // Create analytics events
  const eventTypes = ['login', 'resource_view', 'ai_query', 'resource_complete'];
  const students = [student1, student2, student3];
  const events = [];
  for (let i = 0; i < 30; i++) {
    const student = students[Math.floor(Math.random() * students.length)];
    const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    const daysAgo = Math.floor(Math.random() * 7);
    events.push({
      userId: student.id,
      type,
      createdAt: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000),
    });
  }
  await prisma.analyticsEvent.createMany({ data: events });

  console.log('✅ Analytics events created');
  console.log('\n📋 Login credentials (password: password123):');
  console.log('   Admin:   admin@school.edu');
  console.log('   Teacher: teacher@school.edu');
  console.log('   Student: student@school.edu');
  console.log('\n🎉 Seeding complete!');
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
