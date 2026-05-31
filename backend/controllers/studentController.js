const Student = require('../models/Student');

// ─── CREATE ───────────────────────────────────────────────────────────────────
// POST /api/students
exports.createStudent = async (req, res) => {
  try {
    const student = new Student(req.body);
    const saved = await student.save();
    res.status(201).json({ success: true, data: saved });
  } catch (err) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue)[0];
      return res.status(400).json({
        success: false,
        message: `A student with that ${field} already exists.`,
      });
    }
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─── READ ALL ─────────────────────────────────────────────────────────────────
// GET /api/students
exports.getAllStudents = async (req, res) => {
  try {
    const { search, department, year, sortBy = 'createdAt', order = 'desc' } = req.query;

    const filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { rollNumber: { $regex: search, $options: 'i' } },
      ];
    }
    if (department) filter.department = department;
    if (year) filter.year = Number(year);

    const sortOrder = order === 'asc' ? 1 : -1;
    const students = await Student.find(filter).sort({ [sortBy]: sortOrder });

    res.json({ success: true, count: students.length, data: students });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── READ ONE ─────────────────────────────────────────────────────────────────
// GET /api/students/:id
exports.getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    res.json({ success: true, data: student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── UPDATE ───────────────────────────────────────────────────────────────────
// PUT /api/students/:id
exports.updateStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    res.json({ success: true, data: student });
  } catch (err) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue)[0];
      return res.status(400).json({
        success: false,
        message: `A student with that ${field} already exists.`,
      });
    }
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─── DELETE ───────────────────────────────────────────────────────────────────
// DELETE /api/students/:id
exports.deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    res.json({ success: true, message: `Student "${student.name}" deleted successfully.` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── STATS ────────────────────────────────────────────────────────────────────
// GET /api/students/stats
exports.getStats = async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const activeStudents = await Student.countDocuments({ isActive: true });
    const avgGpa = await Student.aggregate([
      { $group: { _id: null, avg: { $avg: '$gpa' } } },
    ]);
    const byDepartment = await Student.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({
      success: true,
      data: {
        totalStudents,
        activeStudents,
        avgGpa: avgGpa[0]?.avg?.toFixed(2) || 0,
        byDepartment,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
