
import { useEffect, useState } from 'react'
import './App.css'

const API_URL = 'http://localhost:5000/api/students'

const emptyForm = {
  name: '',
  email: '',
  department: '',
  year: ''
}

function App() {
  const [students, setStudents] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [selectedDepartment, setSelectedDepartment] = useState('All')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  // Load students from backend
  async function loadStudents() {
    try {
      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error('Unable to load students')
      }

      const data = await response.json()
      setStudents(Array.isArray(data) ? data : data.students || [])
    } catch (err) {
      setError('Cannot connect to the backend. Check the server.')
    }
  }

  useEffect(() => {
    loadStudents()
  }, [])

  // Handle input changes
  function handleChange(e) {
    const { name, value } = e.target

    setForm({
      ...form,
      [name]: value
    })
  }

  // Reset form
  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
    setMessage('')
    setError('')
  }

  // Add or update student
  async function handleSubmit(e) {
    e.preventDefault()

    setMessage('')
    setError('')

    if (form.name.trim().length < 2) {
      setError('Name must contain at least 2 characters.')
      return
    }

    if (!form.department.trim()) {
      setError('Please enter the department.')
      return
    }

    if (Number(form.year) < 1 || Number(form.year) > 5) {
      setError('Year must be between 1 and 5.')
      return
    }

    const studentData = {
      name: form.name.trim(),
      email: form.email.trim(),
      department: form.department.trim(),
      year: Number(form.year)
    }

    try {
      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(studentData)
        }
      )

      if (!response.ok) {
        throw new Error('Unable to save student. Check the details.')
      }

      setMessage(
        editingId
          ? 'Student updated successfully!'
          : 'Student registered successfully!'
      )

      setForm(emptyForm)
      setEditingId(null)

      await loadStudents()
    } catch (err) {
      setError(err.message)
    }
  }

  // Edit student
  function handleEdit(student) {
    setForm({
      name: student.name || '',
      email: student.email || '',
      department: student.department || '',
      year: String(student.year || '')
    })

    setEditingId(student.id)
    setMessage('')
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Delete student
  async function handleDelete(id) {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this student?'
    )

    if (!confirmDelete) return

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Unable to delete student')
      }

      setMessage('Student deleted successfully!')
      await loadStudents()
    } catch (err) {
      setError(err.message)
    }
  }

  // Department statistics
  const departmentStats = students.reduce((stats, student) => {
    const department = student.department || 'Not specified'

    stats[department] = (stats[department] || 0) + 1

    return stats
  }, {})

  // Year statistics
  const yearStats = [1, 2, 3, 4].map((year) => ({
    year,
    count: students.filter(
      (student) => Number(student.year) === year
    ).length
  }))

  // Search and department filter
  const filteredStudents = students.filter((student) => {
    const searchText = search.toLowerCase()

    const matchesSearch =
      (student.name || '').toLowerCase().includes(searchText) ||
      (student.email || '').toLowerCase().includes(searchText) ||
      (student.department || '').toLowerCase().includes(searchText)

    const matchesDepartment =
      selectedDepartment === 'All' ||
      student.department === selectedDepartment

    return matchesSearch && matchesDepartment
  })

  return (
    <div className="app">

      {/* Header */}
      <header className="topbar">
        <h2>Student Management System</h2>
        <span>Admin Dashboard</span>
      </header>

      <main className="container">

        {/* Welcome */}
        <section className="welcome">
          <h1>Student Dashboard</h1>
          <p>Manage student registrations and records in one place.</p>
        </section>

        {/* Total Students */}
        <section className="stats">
          <div className="stat-card">
            <h3>Total Students</h3>
            <strong>{students.length}</strong>
          </div>
        </section>

        {/* Department Statistics */}
        <section className="department-section">
          <h2>Department Statistics</h2>

          <div className="department-cards">
            {Object.entries(departmentStats).map(
              ([department, count]) => (
                <div className="department-card" key={department}>
                  <h3>{department}</h3>
                  <strong>{count}</strong>
                  <p>Students</p>
                </div>
              )
            )}
          </div>
        </section>

        {/* Year Statistics */}
        <section className="year-section">
          <h2>Year-wise Student Statistics</h2>

          <div className="year-cards">
            {yearStats.map((item) => (
              <div className="year-card" key={item.year}>
                <h3>
                  {item.year}
                  {item.year === 1
                    ? 'st'
                    : item.year === 2
                    ? 'nd'
                    : item.year === 3
                    ? 'rd'
                    : 'th'} Year
                </h3>

                <strong>{item.count}</strong>
                <p>Students</p>
              </div>
            ))}
          </div>
        </section>

        {/* Student Registration Form */}
        <section className="form-section">
          <h2>
            {editingId ? 'Update Student' : 'Register New Student'}
          </h2>

          <form onSubmit={handleSubmit}>
            <input
              name="name"
              type="text"
              placeholder="Student Name"
              value={form.name}
              onChange={handleChange}
              minLength={2}
              required
            />

            <input
              name="email"
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={handleChange}
              required
            />

            <input
              name="department"
              type="text"
              placeholder="Department"
              value={form.department}
              onChange={handleChange}
              required
            />

            <input
              name="year"
              type="number"
              min="1"
              max="5"
              placeholder="Year of Study"
              value={form.year}
              onChange={handleChange}
              required
            />

            <button type="submit">
              {editingId ? 'Update Student' : 'Add Student'}
            </button>

            <button
              type="button"
              className="cancel-btn"
              onClick={resetForm}
            >
              Reset Form
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </form>

          {message && <p className="success">{message}</p>}
          {error && <p className="error">{error}</p>}
        </section>

        {/* Student Records */}
        <section className="table-section">
          <h2>Student Records</h2>

          <input
            type="text"
            placeholder="Search by name, email or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
          >
            <option value="All">All Departments</option>

            {Object.keys(departmentStats).map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="clear-btn"
            onClick={() => {
              setSearch('')
              setSelectedDepartment('All')
            }}
          >
            Clear Filters
          </button>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Year</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td>{student.id}</td>
                      <td>{student.name}</td>
                      <td>{student.email}</td>
                      <td>{student.department}</td>
                      <td>{student.year}</td>

                      <td>
                        <button
                          type="button"
                          className="edit-btn"
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete-btn"
                          onClick={() => handleDelete(student.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6">
                      No students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

      </main>
      <footer className="footer">
  <p>© 2026 Student Management System</p>
  <p>Developed using React, Node.js, Express and MySQL</p>
</footer>
    </div>
  )
}

export default App
