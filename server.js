const path = require('path');
const express = require('express');
const { MongoClient } = require('mongodb');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const dbName = process.env.DB_NAME || 'nature_platter';

const client = new MongoClient(mongoUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

let usersCollection;
let contactsCollection;

async function connectToDatabase() {
  try {
    await client.connect();
    const db = client.db(dbName);
    usersCollection = db.collection('users');
    contactsCollection = db.collection('contacts');

    await usersCollection.createIndex({ email: 1 }, { unique: true });
    console.log(`Connected to MongoDB: ${mongoUri}/${dbName}`);
    console.log('MongoDB Connected Successfully');
  } catch (err) {
    console.error('Could not connect to MongoDB', err);
    process.exit(1);
  }
}

app.post('/api/register', async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;

  if (!name || !email || !password || !confirmPassword) {
    return res.status(400).json({ success: false, message: 'All fields are required.' });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ success: false, message: 'Passwords do not match.' });
  }

  try {
    const existingUser = await usersCollection.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered.' });
    }

    await usersCollection.insertOne({
      name,
      email,
      password,
      created_at: new Date(),
    });

    return res.json({ success: true, message: 'Registration successful.' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Could not save user.' });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Both email and password are required.' });
  }

  try {
    const user = await usersCollection.findOne({ email });
    if (!user || user.password !== password) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const profile = {
      name: user.name,
      email: user.email,
      created_at: user.created_at,
    };

    return res.json({ success: true, message: 'Login successful.', user: profile });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Database error.' });
  }
});

app.get('/api/profile', async (req, res) => {
  const email = req.query.email;

  if (!email) {
    return res.status(400).json({ success: false, message: 'Email is required.' });
  }

  try {
    const user = await usersCollection.findOne({ email }, { projection: { password: 0 } });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.json({ success: true, user });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Database error.' });
  }
});

app.post('/api/contact', async (req, res) => {
  const { name, email, subject, message } = req.body;

  console.log('/api/contact called with:', { name, email, subject, message });

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ success: false, message: 'Please fill in all fields.' });
  }

  try {
    if (!contactsCollection) {
      // defensive: ensure collection is available
      const db = client.db(dbName);
      contactsCollection = db.collection('contacts');
    }

    const insertResult = await contactsCollection.insertOne({
      name,
      email,
      subject,
      message,
      created_at: new Date(),
    });

    console.log('Contact saved:', insertResult.insertedId);
    return res.json({ success: true, message: 'Message received. Thank you!', id: insertResult.insertedId });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Could not save message.' });
  }
});

app.get('/api/status', (_req, res) => {
  res.json({ status: 'ok' });
});

const PORT = process.env.PORT || 4000;

connectToDatabase().then(() => {
  const server = app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Try stopping the process using that port or start the app with a different port: PORT=3001 npm start`);
    } else {
      console.error('Server error:', err);
    }
    process.exit(1);
  });
});
