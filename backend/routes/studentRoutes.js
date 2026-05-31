const express = require('express');
const router = express.Router();
const {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  getStats,
} = require('../controllers/studentController');

// Stats route (before :id to avoid conflict)
router.get('/stats', getStats);

// CRUD routes
router.route('/')
  .get(getAllStudents)     // GET  /api/students
  .post(createStudent);   // POST /api/students

router.route('/:id')
  .get(getStudentById)    // GET    /api/students/:id
  .put(updateStudent)     // PUT    /api/students/:id
  .delete(deleteStudent); // DELETE /api/students/:id

module.exports = router;
