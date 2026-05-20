// 1. server.js Server Creation

const http = require('http');


const server = http.createServer((req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain');
  res.end('Hello! Your Node.js server is running.');
});


const port = 3000;
server.listen(port, () => {
  console.log(`Server running at http://localhost:3000`);
});

 
//2. Create Express Routes.(GET) 
//server.js

const express = require('express');
const app = express();
const PORT = 5000;

// Home route
app.get('/', (req, res) => {
  res.send('Home Page');
});

// Contact route
app.get('/contact', (req, res) => {
  res.send('Contact Page');
});

// Services route
app.get('/services', (req, res) => {
  res.send('Services Page');
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});


//3. Test API Methods Using Postman (GET/POST/PUT/DELET) 
// server.js

const express = require('express');
const app = express();
const PORT = 5000;

// Middleware to parse JSON
app.use(express.json());

// Dummy JSON data
let students = [
  { id: 1, name: 'Mayeen Uddin', age: 25 },
  { id: 2, name: 'Hasan', age: 25 },
  { id: 3, name: 'Nasir Uddin', age: 21 }
];

// GET - Fetch all students  
app.get('/students', (req, res) => {
  res.json({ message: 'All students fetched successfully', data: students });
});

// POST - Add a new student
app.post('/students', (req, res) => {
  const newStudent = {
    id: students.length + 1,  
    ...req.body
  };
  students.push(newStudent);
  res.status(201).json({ message: 'New student added successfully', data: newStudent });
});

// PUT - Update a student 
app.put('/students/:id', (req, res) => {
  const studentId = parseInt(req.params.id); 
  const updatedData = req.body;

  let student = students.find(s => s.id === studentId);
  if (student) {
    Object.assign(student, updatedData);
    res.json({ message: 'Student updated successfully', data: student });
  } else {
    res.status(404).json({ message: 'Student not found' });
  }
});

// DELETE - Delete a student 
app.delete('/students/:id', (req, res) => {
  const studentId = parseInt(req.params.id);
  const initialLength = students.length;
  students = students.filter(s => s.id !== studentId);

  if (students.length < initialLength) {
    res.json({ message: `Student with ID ${studentId} deleted successfully` });
  } else {
    res.status(404).json({ message: 'Student not found' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
