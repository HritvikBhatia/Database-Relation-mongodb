import { Router } from "express";
import prisma from "..";

export const StudentRoutes = Router();

// Create a new student
StudentRoutes.post("/student", async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const student = await prisma.student.create({
      data: { name, email, password },
    });

    res.status(200).json({
      message: "Student created successfully",
      student,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to create student" });
  }
});

// Get all students
StudentRoutes.get("/students", async (req, res) => {
  try {
    const student = await prisma.student.findMany({
      select: { id: true, name: true, email: true },
    });

    res.status(200).json({
      message: "List of students",
      student,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch students" });
  }
});

// Get a student by ID
StudentRoutes.get("/student/:id", async (req, res) => {
  const id = Number(req.params.id);
  try {
    const student = await prisma.student.findUnique({
      where: { id },
      select: { id: true, name: true, email: true },
    });

    if (!student) return res.status(404).json({ message: "Student not found" });

    res.status(200).json({
      message: "Student details",
      student,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch student" });
  }
});

// Update student
StudentRoutes.patch("/student/:id", async (req, res) => {
  const { name, email } = req.body;
  const updateData: any = {};
  if (name) updateData.name = name;
  if (email) updateData.email = email;
  const studentId = Number(req.params.id);

  try {
    const student = await prisma.student.update({
      where: { id: studentId },
      data: updateData,
    });

    res.status(200).json({
      message: "Student updated successfully",
      student,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update student" });
  }
});

// Delete student
StudentRoutes.delete("/student/:id", async (req, res) => {
  const studentId = Number(req.params.id);

  try {
    const student = await prisma.student.delete({
      where: { id: studentId },
    });

    res.status(200).json({
      message: "Student deleted successfully",
      student,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete student" });
  }
});

// Create a new course
StudentRoutes.post("/course", async (req, res) => {
  const { name, description, startingFrom } = req.body;

  const updateData: any = {};
  if (name) updateData.name = name;
  if (description) updateData.description = description;

  if (startingFrom) {
    const startDate = new Date(`${startingFrom.date}T${startingFrom.time}:00Z`);
    const now = new Date();

    if (startDate <= now) {
      return res.status(400).json({
        message: "Course start date must be in the future",
      });
    }

    updateData.startingFrom = startDate;
  }

  try {
    const courses = await prisma.course.create({
      data: updateData,
    });

    res.status(200).json({
      message: "Course created successfully",
      courses,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to create course" });
  }
});

// Get all courses
StudentRoutes.get("/courses", async (req, res) => {
  try {
    const courses = await prisma.course.findMany({
      select: {
        id: true,
        name: true,
        description: true,
        startingFrom: true,
      },
    });

    res.status(200).json({
      message: "Available courses",
      courses,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch courses" });
  }
});

// Get specific course details with students and assignments
StudentRoutes.get("/courses/:id", async (req, res) => {
  const courseId = Number(req.params.id);

  try {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        students: true,
        assignments: true,
      },
    });

    if (!course) return res.status(404).json({ message: "Course not found" });

    res.status(200).json({
      message: `Course details: ${course.name}`,
      course,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch course details" });
  }
});

// Enroll a student in a course
StudentRoutes.patch("/student/:id/enroll/:courseId", async (req, res) => {
  const studentId = Number(req.params.id);
  const courseId = Number(req.params.courseId);

  try {
    const student = await prisma.student.update({
      where: { id: studentId },
      data: {
        courses: {
          connect: { id: courseId },
        },
      },
      include: { courses: true },
    });

    res.status(200).json({
      message: "Student enrolled successfully",
      student,
    });
  } catch (error) {
    res.status(400).json({ message: "Failed to enroll in course" });
  }
});

// Get all courses a student is enrolled in
StudentRoutes.get("/student/:id/courses", async (req, res) => {
  const studentId = Number(req.params.id);

  try {
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: { courses: true },
    });

    if (!student) return res.status(404).json({ message: "Student not found" });

    res.status(200).json({
      message: "Enrolled courses",
      courses: student.courses,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch enrolled courses" });
  }
});

// Create an assignment for a course
StudentRoutes.post("/course/:id/assignment", async (req, res) => {
  const { name, description } = req.body;
  const courseId = Number(req.params.id);

  try {
    const assignment = await prisma.assignment.create({
      data: {
        name,
        description,
        courseId,
      },
    });

    res.status(200).json({
      message: `Assignment created: ${assignment.name}`,
      assignment,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to create assignment" });
  }
});

// Get assignments for a course
StudentRoutes.get("/course/:id/assignment", async (req, res) => {
  const courseId = Number(req.params.id);
  try {
    const assignment = await prisma.assignment.findMany({
      where: { courseId },
    });

    if (assignment.length === 0)
      return res.status(404).json({ message: "No assignments found" });

    res.status(200).json({
      message: `Assignments for course ${courseId}`,
      assignment,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch assignments" });
  }
});

// Create grade report for an assignment
StudentRoutes.post("/assignment/:id", async (req, res) => {
  const assignmentId = Number(req.params.id);
  const { grade } = req.body;

  try {
    const assignment = await prisma.gradeReport.create({
      data: {
        grade,
        assignmentId,
      },
    });

    res.status(200).json({
      message: "Grade report created successfully",
      assignment,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to create grade report" });
  }
});
