require('dotenv').config();
const { MongoClient, ObjectId } = require('mongodb');
require('dotenv').config();
const dns = require('node:dns');
dns.setServers(['1.1.1.1', '8.8.8.8']);



const uri = process.env.MONGODB_URI;
const DB_NAME = process.env.DB_NAME || 'campus_connect';

if (!uri) {
  console.error('Missing MONGODB_URI in environment. Copy .env.example -> .env and set it.');
  process.exit(1);
}

const client = new MongoClient(uri);

async function upsertManyByKey(col, key, docs) {
  const ops = docs.map(d => ({ updateOne: { filter: { [key]: d[key] }, update: { $setOnInsert: d }, upsert: true } }));
  if (ops.length) await col.bulkWrite(ops);
}

async function seed() {
  try {
    await client.connect();
    const db = client.db(DB_NAME);
    const categories = db.collection('conduct_categories');
    const criteria = db.collection('conduct_criteria');
    const events = db.collection('events');
    const profiles = db.collection('profiles');
    const registrations = db.collection('event_registrations');
    const scores = db.collection('score_transactions');
    const forumPosts = db.collection('forum_posts');

    console.log('Seeding categories...');
    const cats = [
      { code: '1', name: 'Học tập', max_score: 20 },
      { code: '2', name: 'Chấp hành nội quy', max_score: 25 },
      { code: '3', name: 'Chính trị - xã hội', max_score: 20 },
      { code: '4', name: 'Ý thức công dân', max_score: 25 },
      { code: '5', name: 'Thành tích & cán bộ', max_score: 10 }
    ];
    await upsertManyByKey(categories, 'code', cats);

    console.log('Seeding criteria...');
    const crits = [
      { category_code: '1', code: '1.1', name: 'Nghiên cứu khoa học và học thuật', max_score: 10, input_type: 'activity' },
      { category_code: '1', code: '1.2', name: 'Vượt khó học tập', max_score: 2, input_type: 'manual' },
      { category_code: '1', code: '1.3', name: 'Kết quả học tập', max_score: 10, input_type: 'manual' },
      { category_code: '2', code: '2.1', name: 'Chấp hành quy định', max_score: 10, input_type: 'manual' },
      { category_code: '2', code: '2.2', name: 'Chấp hành nội quy', max_score: 15, input_type: 'manual' },
      { category_code: '3', code: '3.1', name: 'Văn hóa - xã hội - thể thao', max_score: 10, input_type: 'activity' },
      { category_code: '3', code: '3.2', name: 'Tình nguyện', max_score: 5, input_type: 'activity' },
      { category_code: '3', code: '3.3', name: 'Phòng chống tệ nạn', max_score: 5, input_type: 'activity' },
      { category_code: '4', code: '4.1', name: 'Sinh hoạt công dân', max_score: 15, input_type: 'activity' },
      { category_code: '4', code: '4.2', name: 'Hoạt động xã hội được ghi nhận', max_score: 10, input_type: 'activity' },
      { category_code: '5', code: '5.1', name: 'Công tác cán bộ', max_score: 10, input_type: 'manual' },
      { category_code: '5', code: '5.2', name: 'Thành tích đặc biệt', max_score: 10, input_type: 'manual' }
    ];
    // Resolve category_id for criteria
    for (const c of crits) {
      const cat = await categories.findOne({ code: c.category_code });
      if (!cat) throw new Error('Category not found for ' + c.category_code);
      const doc = { category_id: cat._id, code: c.code, name: c.name, max_score: c.max_score, input_type: c.input_type };
      await criteria.updateOne({ code: c.code }, { $setOnInsert: doc }, { upsert: true });
    }

    console.log('Seeding demo profiles (admin + student)...');
    // For demo only: store password in plaintext (replace with proper auth in production)
    const admin = { email: 'admin@ftu.edu.vn', full_name: 'Admin FTU', student_id: null, role: 'admin', password: 'Admin@123456', created_at: new Date() };
    const sv1 = { email: 'sv001@ftu.edu.vn', full_name: 'Nguyễn Văn An', student_id: '2201001001', role: 'student', password: 'Student@123456', created_at: new Date() };
    const sv2 = { email: 'sv002@ftu.edu.vn', full_name: 'Trần Thị Bình', student_id: '2201001002', role: 'student', password: 'Student@123456', created_at: new Date() };

    // Upsert by email
    await profiles.updateOne({ email: admin.email }, { $setOnInsert: admin }, { upsert: true });
    await profiles.updateOne({ email: sv1.email }, { $setOnInsert: sv1 }, { upsert: true });
    await profiles.updateOne({ email: sv2.email }, { $setOnInsert: sv2 }, { upsert: true });

    // Fetch profile ids
    const adminDoc = await profiles.findOne({ email: admin.email });
    const sv1Doc = await profiles.findOne({ email: sv1.email });

    console.log('Seeding events...');
    // Find criteria ids
    const c11 = await criteria.findOne({ code: '1.1' });
    const c31 = await criteria.findOne({ code: '3.1' });
    const c32 = await criteria.findOne({ code: '3.2' });
    const c41 = await criteria.findOne({ code: '4.1' });
    const c42 = await criteria.findOne({ code: '4.2' });

    const now = new Date();
    const evs = [
      { title: 'Workshop AI trong Kinh doanh Quốc tế', description: 'Khám phá ứng dụng trí tuệ nhân tạo trong thương mại quốc tế. Diễn giả từ Google và các doanh nghiệp FDI.', location: 'Hội trường A, FTU Hà Nội', event_date: new Date(now.getTime() + 7*24*3600*1000), criterion_code: '3.1', score_awarded: 2, capacity: 150, created_by_email: admin.email },
      { title: 'Hội thảo Nghiên cứu Khoa học Sinh viên 2026', description: 'Cơ hội trình bày nghiên cứu và trao đổi với giảng viên. Cộng điểm nghiên cứu khoa học.', location: 'Phòng hội thảo B2.05', event_date: new Date(now.getTime() + 14*24*3600*1000), criterion_code: '1.1', score_awarded: 3, capacity: 50, created_by_email: admin.email },
      { title: 'Hiến máu nhân đạo đợt 2/2026', description: 'Chương trình hiến máu nhân đạo định kỳ. Mỗi lần tham gia được cộng điểm tình nguyện.', location: 'Sân trung tâm FTU', event_date: new Date(now.getTime() + 3*24*3600*1000), criterion_code: '3.2', score_awarded: 3, capacity: 200, created_by_email: admin.email },
      { title: 'Sinh hoạt công dân đầu năm học 2026-2027', description: 'Buổi sinh hoạt công dân bắt buộc cho sinh viên năm 2 và năm 3. Điểm danh có mặt.', location: 'Hội trường lớn, Tòa nhà C', event_date: new Date(now.getTime() + 2*24*3600*1000), criterion_code: '4.1', score_awarded: 5, capacity: 500, created_by_email: admin.email },
      { title: 'Cuộc thi Tìm hiểu Lịch sử Đảng', description: 'Thi trực tuyến tìm hiểu lịch sử Đảng Cộng sản Việt Nam nhân dịp kỷ niệm.', location: 'Thi trực tuyến', event_date: new Date(now.getTime() + 10*24*3600*1000), criterion_code: '4.2', score_awarded: 2, capacity: null, created_by_email: admin.email },
      { title: 'Ngày hội Văn hóa các Dân tộc Việt Nam', description: 'Tham gia biểu diễn văn hóa, nghệ thuật dân gian. Cộng điểm văn hóa - xã hội.', location: 'Khuôn viên FTU', event_date: new Date(now.getTime() + 21*24*3600*1000), criterion_code: '3.1', score_awarded: 2, capacity: 300, created_by_email: admin.email }
    ];

    // Upsert events by title
    for (const e of evs) {
      const crit = await criteria.findOne({ code: e.criterion_code });
      const creator = await profiles.findOne({ email: e.created_by_email });
      if (!crit || !creator) {
        console.warn('Missing criterion or creator for event', e.title);
        continue;
      }
      const doc = { title: e.title, description: e.description, location: e.location, event_date: e.event_date, criterion_id: crit._id, score_awarded: e.score_awarded, capacity: e.capacity, created_by: creator._id, created_at: new Date() };
      await events.updateOne({ title: e.title }, { $set: doc }, { upsert: true });
    }

    console.log('Seeding sample registration and score transactions...');
    // Register sv1 to ev3 (hiến máu) as example
    const ev_hi = await events.findOne({ title: 'Hiến máu nhân đạo đợt 2/2026' });
    if (ev_hi && sv1Doc) {
      await registrations.updateOne({ student_email: sv1Doc.email, event_id: ev_hi._id }, { $setOnInsert: { student_id: sv1Doc._id, student_email: sv1Doc.email, event_id: ev_hi._id, status: 'registered', registered_at: new Date() } }, { upsert: true });
    }

    // Add some score_transactions for sv1 (manual entries)
    const crit_103 = await criteria.findOne({ code: '1.3' });
    const crit_102 = await criteria.findOne({ code: '1.2' });
    const crit_201 = await criteria.findOne({ code: '2.1' });
    const crit_202 = await criteria.findOne({ code: '2.2' });
    const crit_401 = await criteria.findOne({ code: '4.1' });
    const crit_502 = await criteria.findOne({ code: '5.2' });

    async function upsertScore(email, criterionId, points, source_type, note) {
      const student = await profiles.findOne({ email });
      if (!student) return;
      await scores.insertOne({ student_id: student._id, student_email: student.email, criterion_id: criterionId, points, source_type, note, created_at: new Date() });
    }

    if (sv1Doc) {
      if (crit_103) await upsertScore(sv1Doc.email, crit_103._id, 8, 'manual', 'GPA 3.4 - Học kỳ 1/2025');
      if (crit_102) await upsertScore(sv1Doc.email, crit_102._id, 1, 'manual', 'Vượt khó học tập - Học bổng khó khăn');
      if (crit_201) await upsertScore(sv1Doc.email, crit_201._id, 10, 'manual', 'Chấp hành tốt quy định - Học kỳ 1/2025');
      if (crit_202) await upsertScore(sv1Doc.email, crit_202._id, 13, 'manual', 'Chấp hành nội quy - Học kỳ 1/2025');
      if (crit_401) await upsertScore(sv1Doc.email, crit_401._id, 10, 'manual', 'Tham gia sinh hoạt công dân đầu năm 2025');
      if (crit_502) await upsertScore(sv1Doc.email, crit_502._id, 5, 'achievement', 'Giải Ba cuộc thi Business Case FTU 2025');
    }

    console.log('Seeding sample forum posts...');
    const sv2Doc = await profiles.findOne({ email: 'sv002@ftu.edu.vn' });
    if (sv1Doc) {
      const post1 = { author_id: sv1Doc._id, anonymous: false, content: 'Các bạn có ai tham gia sự kiện hiến máu không?', created_at: new Date(), likes: [], comments: [] };
      await forumPosts.insertOne(post1);
    }
    if (sv2Doc) {
      const post2 = { author_id: sv2Doc._id, anonymous: true, content: 'Mình có câu hỏi về môn Tiếng Anh khóp 3', created_at: new Date(), likes: [], comments: [] };
      const insertRes = await forumPosts.insertOne(post2);
      if (sv1Doc) {
        await forumPosts.updateOne({ _id: insertRes.insertedId }, { $push: { comments: { _id: new ObjectId(), author_id: sv1Doc._id, content: 'Bạn hỏi chi tiết hơn được không?', created_at: new Date() } } });
      }
    }

    console.log('Seeding complete.');
  } catch (err) {
    console.error('Seed error:', err);
  } finally {
    await client.close();
  }
}

seed();
