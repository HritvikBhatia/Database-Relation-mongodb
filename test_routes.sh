#!/bin/bash

BASE_URL="http://127.0.0.1:3000/api/v1"
echo "======================================"

# Helper function
function separator() {
  echo -e "\n--------------------------------------\n"
}

# ========== STUDENT ROUTES ==========
separator
echo "1️⃣ Creating Student (valid data)"
curl -s -X POST $BASE_URL/student \
-H "Content-Type: application/json" \
-d '{"name":"Jon Snow","email":"jon@snow.com","password":"ghost"}'
echo -e "\n✅ Expected: Student created successfully"

separator
echo "2️⃣ Creating Student (missing email)"
curl -s -X POST $BASE_URL/student \
-H "Content-Type: application/json" \
-d '{"name":"No Email","password":"test"}'
echo -e "\n❌ Expected: Validation or server error"

separator
echo "3️⃣ Getting All Students"
curl -s -X GET $BASE_URL/students
echo -e "\n✅ Expected: List of students"

separator
echo "4️⃣ Getting Student by ID 1"
curl -s -X GET $BASE_URL/student/1
echo -e "\n✅ Expected: Student details"

separator
echo "5️⃣ Getting Student by invalid ID 9999"
curl -s -X GET $BASE_URL/student/9999
echo -e "\n❌ Expected: 404 Student not found"

separator
echo "6️⃣ Updating Student (name & email)"
curl -s -X PATCH $BASE_URL/student/1 \
-H "Content-Type: application/json" \
-d '{"name":"Commander Jon","email":"commander@snow.com"}'
echo -e "\n✅ Expected: Student updated"

separator
echo "7️⃣ Deleting Student (invalid ID)"
curl -s -X DELETE $BASE_URL/student/9999
echo -e "\n❌ Expected: Failed to delete or not found"

# ========== COURSE ROUTES ==========
separator
echo "8️⃣ Creating Course (valid)"
curl -s -X POST $BASE_URL/course \
-H "Content-Type: application/json" \
-d '{"name":"React Basics","description":"Intro course","startingFrom":{"date":"2025-12-25","time":"10:00"}}'
echo -e "\n✅ Expected: Course created successfully"

separator
echo "9️⃣ Creating Course (invalid past date)"
curl -s -X POST $BASE_URL/course \
-H "Content-Type: application/json" \
-d '{"name":"Old Course","description":"Past course","startingFrom":{"date":"2020-01-01","time":"10:00"}}'
echo -e "\n❌ Expected: Error - date must be in the future"

separator
echo "🔟 Getting All Courses"
curl -s -X GET $BASE_URL/courses
echo -e "\n✅ Expected: List of available courses"

separator
echo "11️⃣ Getting Course by ID 1"
curl -s -X GET $BASE_URL/courses/1
echo -e "\n✅ Expected: Course details (with students & assignments)"

separator
echo "12️⃣ Getting Course by invalid ID 9999"
curl -s -X GET $BASE_URL/courses/9999
echo -e "\n❌ Expected: Course not found"

# ========== ENROLLMENT ROUTE ==========
separator
echo "13️⃣ Enrolling Student ID 1 in Course ID 1"
curl -s -X PATCH $BASE_URL/student/1/enroll/1
echo -e "\n✅ Expected: Student enrolled successfully"

separator
echo "14️⃣ Enrolling Invalid Student ID in Course"
curl -s -X PATCH $BASE_URL/student/9999/enroll/1
echo -e "\n❌ Expected: Enrollment failed"

separator
echo "15️⃣ Getting Enrolled Courses for Student ID 1"
curl -s -X GET $BASE_URL/student/1/courses
echo -e "\n✅ Expected: List of enrolled courses"

separator
echo "16️⃣ Getting Enrolled Courses for Invalid Student"
curl -s -X GET $BASE_URL/student/9999/courses
echo -e "\n❌ Expected: Student not found"

# ========== ASSIGNMENT ROUTES ==========
separator
echo "17️⃣ Creating Assignment for Course 1 (valid)"
curl -s -X POST $BASE_URL/course/1/assignment \
-H "Content-Type: application/json" \
-d '{"name":"Final Project","description":"React CRUD App"}'
echo -e "\n✅ Expected: Assignment created"

separator
echo "18️⃣ Creating Assignment with missing name"
curl -s -X POST $BASE_URL/course/1/assignment \
-H "Content-Type: application/json" \
-d '{"description":"Missing name field"}'
echo -e "\n❌ Expected: Validation or error"

separator
echo "19️⃣ Creating Assignment for invalid Course ID 9999"
curl -s -X POST $BASE_URL/course/9999/assignment \
-H "Content-Type: application/json" \
-d '{"name":"Invalid Course","description":"Should fail"}'
echo -e "\n❌ Expected: Course not found"

separator
echo "20️⃣ Getting Assignments for Course ID 1"
curl -s -X GET $BASE_URL/course/1/assignment
echo -e "\n✅ Expected: List of assignments"

separator
echo "21️⃣ Getting Assignments for invalid Course ID"
curl -s -X GET $BASE_URL/course/9999/assignment
echo -e "\n❌ Expected: 404 or empty list"

# ========== GRADE REPORT ROUTES ==========
separator
echo "22️⃣ Creating Grade Report for Assignment ID 1"
curl -s -X POST $BASE_URL/assignment/1 \
-H "Content-Type: application/json" \
-d '{"grade":95}'
echo -e "\n✅ Expected: Grade report created successfully"

separator
echo "23️⃣ Creating Grade Report with invalid Assignment ID"
curl -s -X POST $BASE_URL/assignment/9999 \
-H "Content-Type: application/json" \
-d '{"grade":90}'
echo -e "\n❌ Expected: Assignment not found or error"

separator
echo "24️⃣ Creating Grade Report with missing grade"
curl -s -X POST $BASE_URL/assignment/1 \
-H "Content-Type: application/json" \
-d '{}'
echo -e "\n❌ Expected: Validation error"

separator
echo "25️⃣ Deleting Student ID 1"
curl -s -X DELETE $BASE_URL/student/1
echo -e "\n✅ Expected: Student deleted successfully"

separator
echo "✅ ALL ROUTES TESTED (valid + invalid cases)"
echo "======================================"
