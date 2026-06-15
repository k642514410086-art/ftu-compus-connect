const dns = require('node:dns');
dns.setServers(['1.1.1.1', '8.8.8.8']);

require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const { MongoClient, ObjectId } = require('mongodb');

const ALLOWED_MANUAL_ADD_CRITERIA = ['1.2','1.3','2.1','2.2','3.3','4.1','5.1','5.2'];
const ALLOWED_MANUAL_DEDUCT_CRITERIA = ['2.1','2.2','3.1','3.3','4.1'];

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../')));

const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = process.env.DB_NAME || 'campus_connect';
const COLLECTIONS = {
  categories: process.env.CATEGORIES_COLLECTION || 'conduct_categories',
  criteria: process.env.CRITERIA_COLLECTION || 'conduct_criteria',
  events: process.env.EVENTS_COLLECTION || 'events',
  profiles: process.env.PROFILES_COLLECTION || 'profiles',
  registrations: process.env.REGISTRATIONS_COLLECTION || 'event_registrations',
  score_transactions: process.env.SCORES_COLLECTION || 'score_transactions',
  forum_posts: process.env.FORUM_COLLECTION || 'forum_posts'
};

if (!MONGODB_URI) {
  console.error('Missing MONGODB_URI in environment. See .env.example');
  process.exit(1);
}

let client;
let db;
let collections = {};

function categoryColor(code) {
  return {
    '1': '#2563EB',
    '2': '#7C3AED',
    '3': '#C8102E',
    '4': '#0891B2',
    '5': '#D97706'
  }[code] || '#6B7280';
}

function numericCategoryId(code) {
  return Number(code);
}

function numericCriterionId(code) {
  const [major, minor] = String(code).split('.');
  return Number(major) * 100 + Number(minor);
}

function criterionCodeFromNumeric(id) {
  const numeric = Number(id);
  const major = Math.floor(numeric / 100);
  const minor = numeric % 100;
  return `${major}.${minor}`;
}

function mapCategory(doc) {
  return {
    id: numericCategoryId(doc.code),
    code: doc.code,
    name: doc.name,
    max_score: doc.max_score,
    color: categoryColor(doc.code)
  };
}

function mapCriterion(doc, categoryMap) {
  const categoryCode = categoryMap[doc.category_id?.toString?.()];
  return {
    id: numericCriterionId(doc.code),
    category_id: numericCategoryId(categoryCode || doc.category_id),
    code: doc.code,
    name: doc.name,
    max_score: doc.max_score,
    input_type: doc.input_type
  };
}

function formatDateLocal(value) {
  if (!value) return null;
  const d = new Date(value);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function mapEvent(doc, criterionMap) {
  const criterionCode = criterionMap[doc.criterion_id?.toString()];
  const criterionId = criterionCode ? numericCriterionId(criterionCode) : null;
  return {
    id: doc._id.toString(),
    title: doc.title,
    description: doc.description || '',
    location: doc.location || '',
    event_date: doc.event_date ? formatDateLocal(doc.event_date) : null,    registration_deadline: doc.registration_deadline ? formatDateLocal(doc.registration_deadline) : null,    criterion_id: criterionId,
    score_awarded: doc.score_awarded || 0,
    capacity: doc.capacity == null ? null : doc.capacity,
    created_by: doc.created_by || 'admin'
  };
}

function mapProfile(doc) {
  return {
    id: doc._id.toString(),
    full_name: doc.full_name,
    student_id: doc.student_id || null,
    email: doc.email,
    role: doc.role,
    created_at: doc.created_at ? new Date(doc.created_at).toISOString().slice(0, 10) : null
  };
}

function mapRegistration(doc) {
  return {
    id: doc._id.toString(),
    student_id: doc.student_id?.toString() || null,
    student_email: doc.student_email || null,
    event_id: doc.event_id?.toString() || null,
    status: doc.status,
    registered_at: doc.registered_at ? new Date(doc.registered_at).toISOString() : null,
    checked_in_at: doc.checked_in_at ? new Date(doc.checked_in_at).toISOString() : null
  };
}

function mapScoreTransaction(doc, criterionMap) {
  const criterionCode = criterionMap[doc.criterion_id?.toString()];
  return {
    id: doc._id.toString(),
    student_id: doc.student_id?.toString() || null,
    criterion_id: criterionCode ? numericCriterionId(criterionCode) : null,
    points: doc.points,
    source_type: doc.source_type,
    source_id: doc.source_id?.toString?.() || null,
    note: doc.note || '',
    created_at: doc.created_at ? new Date(doc.created_at).toISOString() : null
  };
}

async function buildCategoryMap() {
  const categories = await collections.categories.find({}).toArray();
  const categoryMap = {};
  categories.forEach(cat => { categoryMap[cat._id.toString()] = cat.code; });
  return categoryMap;
}

async function buildCriterionMap() {
  const criteria = await collections.criteria.find({}).toArray();
  const criterionMap = {};
  criteria.forEach(c => { criterionMap[c._id.toString()] = c.code; });
  return criterionMap;
}

async function resolveProfileByEmail(email) {
  const normalizedEmail = String(email).toLowerCase().trim();
  return collections.profiles.findOne({ email: normalizedEmail });
}

async function resolveProfileById(id) {
  if (!id) return null;
  try {
    return collections.profiles.findOne({ _id: new ObjectId(id) });
  } catch (err) {
    return null;
  }
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  return header.split(';').map(cookie => cookie.trim()).filter(Boolean).reduce((acc, cookie) => {
    const [name, ...value] = cookie.split('=');
    acc[name] = decodeURIComponent(value.join('='));
    return acc;
  }, {});
}

function setSessionCookie(res, userId) {
  const maxAge = 60 * 60 * 24 * 7; // 7 days
  res.setHeader('Set-Cookie', `campus_connect_session=${encodeURIComponent(userId)}; Path=/; Max-Age=${maxAge}; SameSite=Lax`);
}

function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', `campus_connect_session=; Path=/; Max-Age=0; SameSite=Lax`);
}

async function resolveProfileByStudentId(studentId) {
  return collections.profiles.findOne({ student_id: String(studentId) });
}

async function resolveEventObjectId(eventId) {
  if (eventId == null) return null;
  // Try ObjectId lookup
  try {
    if (ObjectId.isValid(eventId)) {
      const byId = await collections.events.findOne({ _id: new ObjectId(eventId) });
      if (byId) return byId;
    }
  } catch (e) {
    // ignore and continue
  }
  // Try string lookup (in case eventId is stored as string)
  try {
    return await collections.events.findOne({ _id: eventId });
  } catch (e) {
    // ignore
  }
  return null;
}

async function resolveRegistrationObjectId(id) {
  if (id == null) return null;
  try {
    if (ObjectId.isValid(id)) {
      const byId = await collections.registrations.findOne({ _id: new ObjectId(id) });
      if (byId) return byId;
    }
  } catch (e) {
    // ignore and continue
  }
  try {
    return await collections.registrations.findOne({ _id: id });
  } catch (e) {
    // ignore
  }
  return null;
}

async function connect() {
  client = new MongoClient(MONGODB_URI);
  await client.connect();
  db = client.db(DB_NAME);
  collections.categories = db.collection(COLLECTIONS.categories);
  collections.criteria = db.collection(COLLECTIONS.criteria);
  collections.events = db.collection(COLLECTIONS.events);
  collections.profiles = db.collection(COLLECTIONS.profiles);
  collections.registrations = db.collection(COLLECTIONS.registrations);
  collections.score_transactions = db.collection(COLLECTIONS.score_transactions);
  collections.forum_posts = db.collection(COLLECTIONS.forum_posts);
  console.log('Connected to MongoDB:', DB_NAME);
}

connect().catch(err => { console.error(err); process.exit(1); });

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.get('/api/bootstrap', async (req, res) => {
  try {
    const categories = await collections.categories.find({}).sort({ code: 1 }).toArray();
    const categoryMap = {};
    categories.forEach(cat => { categoryMap[cat._id.toString()] = cat.code; });
    const criteria = await collections.criteria.find({}).sort({ code: 1 }).toArray();
    const criterionMap = {};
    criteria.forEach(c => { criterionMap[c._id.toString()] = c.code; });
    const events = await collections.events.find({}).sort({ event_date: 1 }).toArray();

    res.json({
      conduct_categories: categories.map(mapCategory),
      conduct_criteria: criteria.map(c => mapCriterion(c, categoryMap)),
      events: events.map(evt => mapEvent(evt, criterionMap))
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to build bootstrap payload' });
  }
});

app.get('/api/events', async (req, res) => {
  try {
    const criterionMap = await buildCriterionMap();
    const list = await collections.events.find({}).sort({ event_date: 1 }).toArray();
    res.json(list.map(evt => mapEvent(evt, criterionMap)));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

app.get('/api/registrations', async (req, res) => {
  try {
    const filter = {};
    if (req.query.student_id) {
      try {
        if (ObjectId.isValid(req.query.student_id)) {
          filter.student_id = new ObjectId(req.query.student_id);
        } else {
          filter.student_id = req.query.student_id;
        }
      } catch (e) {
        filter.student_id = req.query.student_id;
      }
    }
    if (req.query.event_id) {
      try {
        if (ObjectId.isValid(req.query.event_id)) {
          filter.event_id = new ObjectId(req.query.event_id);
        } else {
          filter.event_id = req.query.event_id;
        }
      } catch (e) {
        filter.event_id = req.query.event_id;
      }
    }
    const list = await collections.registrations.find(filter).toArray();
    res.json(list.map(mapRegistration));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch registrations' });
  }
});

app.post('/api/registrations', async (req, res) => {
  try {
    const { student_id, event_id } = req.body;
    if (!student_id || !event_id) return res.status(400).json({ error: 'Missing student_id or event_id' });
    const event = await resolveEventObjectId(event_id);
    if (!event) return res.status(400).json({ error: 'Event not found' });
    
    let student = null;
    try {
      if (ObjectId.isValid(student_id)) {
        student = await collections.profiles.findOne({ _id: new ObjectId(student_id), role: 'student' });
      }
    } catch (e) { }
    if (!student) {
      try {
        student = await collections.profiles.findOne({ _id: student_id, role: 'student' });
      } catch (e) { }
    }
    if (!student) return res.status(400).json({ error: 'Student profile not found' });

    const existing = await collections.registrations.findOne({ student_id: student._id, event_id: event._id, status: { $ne: 'cancelled' } });
    if (existing) return res.status(400).json({ error: 'Already registered for this event' });

    if (event.registration_deadline && new Date() > new Date(event.registration_deadline)) {
      return res.status(400).json({ error: 'Đã quá hạn đăng ký cho hoạt động này' });
    }

    if (event.capacity != null) {
      const count = await collections.registrations.countDocuments({ event_id: event._id, status: { $ne: 'cancelled' } });
      if (count >= event.capacity) return res.status(400).json({ error: 'Event capacity reached' });
    }

    const doc = {
      student_id: student._id,
      student_email: student.email,
      event_id: event._id,
      status: 'registered',
      registered_at: new Date().toISOString(),
      checked_in_at: null
    };
    const result = await collections.registrations.insertOne(doc);
    res.json({ insertedId: result.insertedId.toString() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create registration' });
  }
});

app.put('/api/registrations/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['registered', 'cancelled', 'checked_in'];
    if (!allowed.includes(status)) return res.status(400).json({ error: 'Invalid registration status' });

    const registration = await resolveRegistrationObjectId(req.params.id);
    if (!registration) return res.status(404).json({ error: 'Registration not found' });

    const event = await resolveEventObjectId(registration.event_id.toString());
    if (!event) return res.status(400).json({ error: 'Related event not found' });

    const updates = { status };
    if (status === 'checked_in') {
      const now = new Date();
      const eventDate = new Date(event.event_date);
      if (eventDate > now) {
        return res.status(400).json({ error: 'Chưa đến thời gian check-in. Điểm chỉ được cộng khi hoạt động đã bắt đầu.' });
      }
      updates.checked_in_at = now.toISOString();
      if (registration.status !== 'checked_in') {
        await collections.score_transactions.insertOne({
          student_id: registration.student_id,
          student_email: registration.student_email,
          criterion_id: event.criterion_id,
          points: event.score_awarded || 0,
          source_type: 'event',
          source_id: event._id,
          note: `Check-in: ${event.title}`,
          created_at: now.toISOString()
        });
      }
    }

    await collections.registrations.updateOne({ _id: registration._id }, { $set: updates });
    const updated = await resolveRegistrationObjectId(req.params.id);
    res.json(mapRegistration(updated));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update registration' });
  }
});

app.get('/api/score_transactions', async (req, res) => {
  try {
    const filter = {};
    if (req.query.student_id) {
      try {
        if (ObjectId.isValid(req.query.student_id)) {
          filter.student_id = new ObjectId(req.query.student_id);
        } else {
          filter.student_id = req.query.student_id;
        }
      } catch (e) {
        filter.student_id = req.query.student_id;
      }
    }
    if (req.query.source_id) {
      try {
        if (ObjectId.isValid(req.query.source_id)) {
          filter.source_id = new ObjectId(req.query.source_id);
        } else {
          filter.source_id = req.query.source_id;
        }
      } catch (e) {
        filter.source_id = req.query.source_id;
      }
    }
    const transactions = await collections.score_transactions.find(filter).sort({ created_at: -1 }).toArray();
    const criterionMap = await buildCriterionMap();
    res.json(transactions.map(tx => mapScoreTransaction(tx, criterionMap)));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch score transactions' });
  }
});

app.post('/api/score_transactions', async (req, res) => {
  try {
    const { student_id, criterion_id, points, source_type, source_id, note } = req.body;
    if (!student_id || !criterion_id || points == null) return res.status(400).json({ error: 'Missing student_id, criterion_id, or points' });
    
    let student = null;
    try {
      if (ObjectId.isValid(student_id)) {
        student = await collections.profiles.findOne({ _id: new ObjectId(student_id), role: 'student' });
      }
    } catch (e) { }
    if (!student) {
      try {
        student = await collections.profiles.findOne({ _id: student_id, role: 'student' });
      } catch (e) { }
    }
    if (!student) return res.status(400).json({ error: 'Student profile not found' });
    
    const criterion = await resolveCriterionObjectId(criterion_id);
    if (!criterion) return res.status(400).json({ error: 'Criterion not found' });

    const numericPoints = Number(points);
    if (Number.isNaN(numericPoints)) return res.status(400).json({ error: 'Points must be a number' });
    if (numericPoints === 0) return res.status(400).json({ error: 'Points cannot be zero' });
    if (numericPoints > 0 && !ALLOWED_MANUAL_ADD_CRITERIA.includes(criterion.code)) return res.status(400).json({ error: 'Positive manual points not allowed for this criterion' });
    if (numericPoints < 0 && !ALLOWED_MANUAL_DEDUCT_CRITERIA.includes(criterion.code)) return res.status(400).json({ error: 'Point deduction not allowed for this criterion' });
    if (numericPoints < 0 && !note) return res.status(400).json({ error: 'Note is required for point deductions' });
    if (Math.abs(numericPoints) > Number(criterion.max_score)) return res.status(400).json({ error: 'Points exceed the criterion maximum' });

    let sourceIdVal = null;
    if (source_id) {
      try {
        if (ObjectId.isValid(source_id)) {
          sourceIdVal = new ObjectId(source_id);
        } else {
          sourceIdVal = source_id;
        }
      } catch (e) {
        sourceIdVal = source_id;
      }
    }

    const doc = {
      student_id: student._id,
      student_email: student.email,
      criterion_id: criterion._id,
      points: numericPoints,
      source_type: source_type || 'manual',
      source_id: sourceIdVal,
      note: note || '',
      created_at: new Date().toISOString()
    };
    const result = await collections.score_transactions.insertOne(doc);
    res.json({ insertedId: result.insertedId.toString() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create score transaction' });
  }
});

app.get('/api/profiles', async (req, res) => {
  try {
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.email) filter.email = String(req.query.email).toLowerCase();
    if (req.query.student_id) filter.student_id = String(req.query.student_id);
    const profiles = await collections.profiles.find(filter).toArray();
    res.json(profiles.map(mapProfile));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch profiles' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { full_name, student_id, email, password } = req.body;
    if (!full_name || !student_id || !email || !password) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const normalizedEmail = String(email).toLowerCase().trim();
    const existsEmail = await collections.profiles.findOne({ email: normalizedEmail });
    if (existsEmail) return res.status(400).json({ error: 'Email already registered' });
    const existsStudent = await collections.profiles.findOne({ student_id: String(student_id) });
    if (existsStudent) return res.status(400).json({ error: 'Student ID already registered' });

    const doc = {
      full_name: String(full_name),
      student_id: String(student_id),
      email: normalizedEmail,
      password: String(password),
      role: 'student',
      created_at: new Date().toISOString()
    };
    const result = await collections.profiles.insertOne(doc);
    const created = await collections.profiles.findOne({ _id: result.insertedId });
    setSessionCookie(res, created._id.toString());
    res.json(mapProfile(created));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to register profile' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Missing email or password' });
    const profile = await resolveProfileByEmail(email);
    if (!profile || profile.password !== password) return res.status(401).json({ error: 'Invalid credentials' });
    setSessionCookie(res, profile._id.toString());
    res.json(mapProfile(profile));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to authenticate' });
  }
});

app.post('/api/auth/logout', (req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.get('/api/auth/me', async (req, res) => {
  try {
    const cookies = parseCookies(req);
    const sessionId = cookies.campus_connect_session;
    if (!sessionId) return res.status(401).json({ error: 'Not authenticated' });
    const profile = await resolveProfileById(sessionId);
    if (!profile) {
      clearSessionCookie(res);
      return res.status(401).json({ error: 'Not authenticated' });
    }
    res.json(mapProfile(profile));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to verify session' });
  }
});

async function resolveCriterionObjectId(criterionId) {
  if (criterionId == null) return null;
  // Try ObjectId lookup when a raw _id string is provided
  try {
    if (ObjectId.isValid(criterionId)) {
      const byId = await collections.criteria.findOne({ _id: new ObjectId(criterionId) });
      if (byId) return byId;
    }
  } catch (e) {
    // ignore and continue
  }
  // Try numeric -> code conversion (e.g., 101 -> '1.1')
  const numeric = Number(criterionId);
  if (!Number.isNaN(numeric)) {
    const code = criterionCodeFromNumeric(numeric);
    const byCode = await collections.criteria.findOne({ code });
    if (byCode) return byCode;
  }
  // Try direct code string (e.g., '1.1')
  try {
    const asStr = String(criterionId);
    if (asStr.includes('.')) {
      const byCode2 = await collections.criteria.findOne({ code: asStr });
      if (byCode2) return byCode2;
    }
  } catch (e) {
    // ignore
  }
  return null;
}

async function resolveAdminProfileId() {
  return collections.profiles.findOne({ role: 'admin' }) || collections.profiles.findOne({ email: 'admin@ftu.edu.vn' });
}

app.post('/api/events', async (req, res) => {
  try {
    const payload = req.body;
    if (!payload.title || !payload.event_date || !payload.criterion_id || !payload.registration_deadline) {
      return res.status(400).json({ error: 'Missing required fields: title, event_date, criterion_id, registration_deadline' });
    }
    const criterion = await resolveCriterionObjectId(payload.criterion_id);
    if (!criterion) {
      return res.status(400).json({ error: 'Criterion not found for criterion_id ' + payload.criterion_id });
    }

    const eventDate = new Date(payload.event_date);
    const deadline = new Date(payload.registration_deadline);
    if (isNaN(eventDate) || isNaN(deadline)) {
      return res.status(400).json({ error: 'Invalid date format' });
    }
    if (deadline > eventDate) {
      return res.status(400).json({ error: 'Registration deadline must be before event date' });
    }

    const adminProfile = await resolveAdminProfileId();

    const doc = {
      title: payload.title,
      description: payload.description || '',
      location: payload.location || '',
      event_date: eventDate.toISOString(),
      registration_deadline: deadline.toISOString(),
      criterion_id: criterion._id,
      score_awarded: Number(payload.score_awarded) || 0,
      capacity: payload.capacity == null || payload.capacity === '' ? null : Number(payload.capacity),
      created_by: adminProfile?._id || 'admin',
      created_at: new Date().toISOString()
    };

    const result = await collections.events.insertOne(doc);
    res.json({ insertedId: result.insertedId.toString() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

app.put('/api/events/:id', async (req, res) => {
  try {
    const id = req.params.id;
    console.log('PUT /api/events', id, req.body);
    const payload = { ...req.body };
    if (payload.criterion_id) {
      const criterion = await resolveCriterionObjectId(payload.criterion_id);
      console.log('Resolved criterion for update:', payload.criterion_id, '->', criterion && criterion.code);
      if (!criterion) return res.status(400).json({ error: 'Criterion not found for criterion_id ' + payload.criterion_id });
      payload.criterion_id = criterion._id;
    }
    if (payload.event_date) {
      const ed = new Date(payload.event_date);
      if (isNaN(ed)) return res.status(400).json({ error: 'Invalid event_date' });
      payload.event_date = ed.toISOString();
    }
    if (payload.registration_deadline) {
      const rd = new Date(payload.registration_deadline);
      if (isNaN(rd)) return res.status(400).json({ error: 'Invalid registration_deadline' });
      payload.registration_deadline = rd.toISOString();
    }
    if (payload.event_date && payload.registration_deadline) {
      const eventDate = new Date(payload.event_date);
      const deadline = new Date(payload.registration_deadline);
      if (deadline > eventDate) {
        console.warn('Invalid dates in update:', { id, event_date: payload.event_date, registration_deadline: payload.registration_deadline });
        return res.status(400).json({ error: 'Registration deadline must be before event date', event_date: eventDate.toISOString(), registration_deadline: deadline.toISOString() });
      }
    }
    if (payload.capacity === '') payload.capacity = null;
    const result = await collections.events.updateOne({ _id: new ObjectId(id) }, { $set: payload });
    res.json({ matched: result.matchedCount, modified: result.modifiedCount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update event' });
  }
});

app.delete('/api/events/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const eventId = new ObjectId(id);
    const event = await collections.events.findOne({ _id: eventId });
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const eventResult = await collections.events.deleteOne({ _id: eventId });
    const registrationResult = await collections.registrations.deleteMany({
      $or: [
        { event_id: eventId },
        { event_id: id }
      ]
    });
    const scoreResult = await collections.score_transactions.deleteMany({
      $or: [
        { source_id: eventId },
        { source_id: id }
      ]
    });

    res.json({
      deleted: eventResult.deletedCount,
      registrationsDeleted: registrationResult.deletedCount,
      scoreTransactionsDeleted: scoreResult.deletedCount
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

function mapForumPost(doc) {
  return {
    id: doc._id.toString(),
    author_id: doc.author_id?.toString() || null,
    anonymous: doc.anonymous || false,
    content: doc.content || '',
    created_at: doc.created_at ? new Date(doc.created_at).toISOString() : null,
    likes: (doc.likes || []).map(id => id.toString?.() || id),
    comments: (doc.comments || []).map(c => ({
      id: c._id?.toString?.() || c.id,
      author_id: c.author_id?.toString?.() || c.author_id,
      content: c.content || '',
      created_at: c.created_at ? new Date(c.created_at).toISOString() : null
    }))
  };
}

app.get('/api/forum_posts', async (req, res) => {
  try {
    const posts = await collections.forum_posts.find({}).sort({ created_at: -1 }).toArray();
    res.json(posts.map(mapForumPost));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch forum posts' });
  }
});

app.post('/api/forum_posts', async (req, res) => {
  try {
    const { author_id, anonymous, content } = req.body;
    if (!author_id || !content) return res.status(400).json({ error: 'Missing author_id or content' });
    const doc = {
      author_id: new ObjectId(author_id),
      anonymous: !!anonymous,
      content: String(content),
      created_at: new Date().toISOString(),
      likes: [],
      comments: []
    };
    const result = await collections.forum_posts.insertOne(doc);
    res.json({ insertedId: result.insertedId.toString() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create forum post' });
  }
});

app.put('/api/forum_posts/:id/like', async (req, res) => {
  try {
    const { user_id } = req.body;
    if (!user_id) return res.status(400).json({ error: 'Missing user_id' });
    const post = await collections.forum_posts.findOne({ _id: new ObjectId(req.params.id) });
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const likeIds = (post.likes || []).map(id => id.toString?.() || String(id));
    const hasLiked = likeIds.includes(user_id);
    if (hasLiked) {
      post.likes = post.likes.filter(id => (id.toString?.() || String(id)) !== user_id);
    } else {
      post.likes = [...(post.likes || []), new ObjectId(user_id)];
    }
    await collections.forum_posts.updateOne({ _id: post._id }, { $set: { likes: post.likes } });
    const updated = await collections.forum_posts.findOne({ _id: post._id });
    res.json(mapForumPost(updated));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to toggle like' });
  }
});

app.post('/api/forum_posts/:id/comments', async (req, res) => {
  try {
    const { author_id, content } = req.body;
    if (!author_id || !content) return res.status(400).json({ error: 'Missing author_id or content' });
    const post = await collections.forum_posts.findOne({ _id: new ObjectId(req.params.id) });
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const comment = {
      _id: new ObjectId(),
      author_id: new ObjectId(author_id),
      content: String(content),
      created_at: new Date().toISOString()
    };
    post.comments = [...(post.comments || []), comment];
    await collections.forum_posts.updateOne({ _id: post._id }, { $set: { comments: post.comments } });
    const updated = await collections.forum_posts.findOne({ _id: post._id });
    res.json(mapForumPost(updated));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add comment' });
  }
});

app.put('/api/forum_posts/:postId/comments/:commentId', async (req, res) => {
  try {
    const { author_id, content } = req.body;
    if (!author_id || !content) return res.status(400).json({ error: 'Missing author_id or content' });
    const post = await collections.forum_posts.findOne({ _id: new ObjectId(req.params.postId) });
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const comment = (post.comments || []).find(c => c._id?.toString() === req.params.commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });
    if (comment.author_id?.toString() !== author_id) return res.status(403).json({ error: 'Not authorized to edit this comment' });
    comment.content = String(content);
    await collections.forum_posts.updateOne(
      { _id: post._id, 'comments._id': comment._id },
      { $set: { 'comments.$.content': comment.content } }
    );
    const updated = await collections.forum_posts.findOne({ _id: post._id });
    res.json(mapForumPost(updated));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update comment' });
  }
});

app.delete('/api/forum_posts/:postId/comments/:commentId', async (req, res) => {
  try {
    const { author_id } = req.body;
    if (!author_id) return res.status(400).json({ error: 'Missing author_id' });
    const post = await collections.forum_posts.findOne({ _id: new ObjectId(req.params.postId) });
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const comment = (post.comments || []).find(c => c._id?.toString() === req.params.commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });
    if (comment.author_id?.toString() !== author_id) return res.status(403).json({ error: 'Not authorized to delete this comment' });
    await collections.forum_posts.updateOne(
      { _id: post._id },
      { $pull: { comments: { _id: comment._id } } }
    );
    const updated = await collections.forum_posts.findOne({ _id: post._id });
    res.json(mapForumPost(updated));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete comment' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
