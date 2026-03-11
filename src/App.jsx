import './App.css'

import { useEffect, useMemo, useState } from 'react'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

function App() {
  const [students, setStudents] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({ name: '', email: '', age: '' })
  const [errors, setErrors] = useState({})
  const [editingId, setEditingId] = useState(null)
  const [apiError, setApiError] = useState('')

  const fetchStudents = async () => {
    try {
      setApiError('')
      setIsLoading(true)
      const res = await fetch(`${API_BASE_URL}/students`)
      if (!res.ok) {
        throw new Error('Failed to load students')
      }
      const data = await res.json()
      setStudents(data)
    } catch (err) {
      console.error(err)
      setApiError('Could not load students from the server.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchStudents()
  }, [])

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return students
    return students.filter((s) => {
      return (
        s.name.toLowerCase().includes(term) ||
        s.email.toLowerCase().includes(term) ||
        String(s.age).includes(term)
      )
    })
  }, [students, search])

  const resetForm = () => {
    setForm({ name: '', email: '', age: '' })
    setErrors({})
    setEditingId(null)
  }

  const validate = () => {
    const nextErrors = {}

    if (!form.name.trim()) {
      nextErrors.name = 'Name is required'
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Email is required'
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      nextErrors.email = 'Email is not valid'
    }
    if (!form.age) {
      nextErrors.age = 'Age is required'
    } else {
      const ageNum = Number(form.age)
      if (!Number.isInteger(ageNum) || ageNum <= 0) {
        nextErrors.age = 'Age must be a positive whole number'
      }
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    const ageNum = Number(form.age)
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      age: ageNum,
    }

    const run = async () => {
      try {
        setApiError('')
        if (editingId == null) {
          const res = await fetch(`${API_BASE_URL}/students`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
          if (!res.ok) throw new Error('Failed to create student')
        } else {
          const res = await fetch(`${API_BASE_URL}/students/${editingId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
          if (!res.ok) throw new Error('Failed to update student')
        }
        await fetchStudents()
        resetForm()
      } catch (err) {
        console.error(err)
        setApiError('Could not save student. Please try again.')
      }
    }

    void run()
  }

  const handleEdit = (student) => {
    setEditingId(student.id)
    setForm({
      name: student.name,
      email: student.email,
      age: String(student.age),
    })
    setErrors({})
  }

  const handleDelete = (id) => {
    const student = students.find((s) => s.id === id)
    const confirmed = window.confirm(
      `Are you sure you want to delete "${student?.name ?? 'this student'}"?`,
    )
    if (!confirmed) return

    const run = async () => {
      try {
        setApiError('')
        const res = await fetch(`${API_BASE_URL}/students/${id}`, {
          method: 'DELETE',
        })
        if (!res.ok) throw new Error('Failed to delete student')
        await fetchStudents()
        if (editingId === id) {
          resetForm()
        }
      } catch (err) {
        console.error(err)
        setApiError('Could not delete student. Please try again.')
      }
    }

    void run()
  }

  const exportToExcel = (rows, filename) => {
    if (!rows.length) {
      alert('There is no data to export.')
      return
    }
    const dataForSheet = rows.map(({ id, ...rest }) => rest)
    const worksheet = XLSX.utils.json_to_sheet(dataForSheet)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Students')
    const wbout = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
    const blob = new Blob([wbout], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })
    saveAs(blob, filename)
  }

  const handleExportAll = () => {
    exportToExcel(students, 'students-all.xlsx')
  }

  const handleExportFiltered = () => {
    exportToExcel(
      filteredStudents,
      search.trim() ? 'students-filtered.xlsx' : 'students-all.xlsx',
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Students Table</h1>
       
      </header>

      <main className="layout">
        <section className="panel panel-form">
          <h2 className="panel-title">
            {editingId == null ? 'Add Student' : 'Edit Student'}
          </h2>
          <form className="form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="name">Name</label>
              <input
                id="name"
                type="text"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="Enter full name"
              />
              {errors.name && <p className="error-text">{errors.name}</p>}
            </div>

            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((f) => ({ ...f, email: e.target.value }))
                }
                placeholder="e.g. student@example.com"
              />
              {errors.email && <p className="error-text">{errors.email}</p>}
            </div>

            <div className="field">
              <label htmlFor="age">Age</label>
              <input
                id="age"
                type="number"
                min="1"
                step="1"
                value={form.age}
                onChange={(e) =>
                  setForm((f) => ({ ...f, age: e.target.value }))
                }
                placeholder="e.g. 21"
              />
              {errors.age && <p className="error-text">{errors.age}</p>}
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {editingId == null ? 'Add Student' : 'Save Changes'}
              </button>
              {editingId != null && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="panel panel-table">
          <div className="panel-header">
            <h2 className="panel-title">Student List</h2>
            <div className="panel-controls">
              <input
                type="text"
                className="search-input"
                placeholder="Search name, email, or age"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <div className="export-buttons">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={handleExportFiltered}
                  disabled={isLoading || !students.length}
                >
                  Download Filtered
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={handleExportAll}
                  disabled={isLoading || !students.length}
                >
                  Download All
                </button>
              </div>
            </div>
          </div>

          {apiError && <p className="error-text">{apiError}</p>}

          {isLoading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p>Loading students...</p>
            </div>
          ) : filteredStudents.length === 0 ? (
            <p className="empty-state">
              No students found. Try clearing the search or add a new student.
            </p>
          ) : (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Age</th>
                    <th className="col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td>{student.name}</td>
                      <td>{student.email}</td>
                      <td>{student.age}</td>
                      <td className="col-actions">
                        <button
                          type="button"
                          className="btn-link"
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn-link btn-link-danger"
                          onClick={() => handleDelete(student.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
