import axios from 'axios'
import toast from 'react-hot-toast'

const http = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
})

http.interceptors.response.use(
  res => res,
  err => {
    const data = err.response?.data
    return Promise.reject({
      message: data?.message || 'Something went wrong',
      errors:  data?.errors  || {},
      status:  err.response?.status
    })
  }
)

// ── Class ───────────────────────────────────────────────
export const classAPI = {
  getAll:    ()         => http.get('/classes'),
  getById:   (id)       => http.get(`/classes/${id}`),
  getByName: (n)        => http.get(`/classes/name/${n}`),
  create:    (d)        => http.post('/classes', d),
  update:    (id, d)    => http.put(`/classes/${id}`, d),
  remove:    (id)       => http.delete(`/classes/${id}`)
}

// ── Student ─────────────────────────────────────────────
export const studentAPI = {
  getAll:         ()       => http.get('/students'),
  getById:        (id)     => http.get(`/students/${id}`),
  getByRollNo:    (r)      => http.get(`/students/rollno/${r}`),
  getByClassName: (c)      => http.get(`/students/class/${c}`),
  getByClassId:   (id)     => http.get(`/students/class/id/${id}`),
  search:         (n)      => http.get(`/students/search?name=${n}`),
  create:         (d)      => http.post('/students', d),
  update:         (id, d)  => http.put(`/students/${id}`, d),
  remove:         (id)     => http.delete(`/students/${id}`)
}

export const departmentAPI = {
  getAll:    ()        => http.get('/departments'),
  getById:   (id)      => http.get(`/departments/${id}`),
  getByCode: (c)       => http.get(`/departments/code/${c}`),
  create:    (d)       => http.post('/departments', d),
  update:    (id, d)   => http.put(`/departments/${id}`, d),
  remove:    (id)      => http.delete(`/departments/${id}`)
}

// ── Subject ─────────────────────────────────────────────
export const subjectAPI = {
  getAll:         ()       => http.get('/subjects'),
  getById:        (id)     => http.get(`/subjects/${id}`),
  getByCode:      (c)      => http.get(`/subjects/code/${c}`),
  getByClassId:   (id)     => http.get(`/subjects/class/${id}`),
  getByClassName: (c)      => http.get(`/subjects/classname/${c}`),
  create:         (d)      => http.post('/subjects', d),
  update:         (id, d)  => http.put(`/subjects/${id}`, d),
  remove:         (id)     => http.delete(`/subjects/${id}`)
}

// ── Fees ────────────────────────────────────────────────
export const feesAPI = {
  getAll:         ()       => http.get('/fees'),
  getById:        (id)     => http.get(`/fees/${id}`),
  getByStudentId: (id)     => http.get(`/fees/student/${id}`),
  getByRollNo:    (r)      => http.get(`/fees/rollno/${r}`),
  getByStatus:    (s)      => http.get(`/fees/status/${s}`),
  getByClassName: (c)      => http.get(`/fees/class/${c}`),
  create:         (d)      => http.post('/fees', d),
  update:         (id, d)  => http.put(`/fees/${id}`, d),
  remove:         (id)     => http.delete(`/fees/${id}`)
}

// ── Parking ─────────────────────────────────────────────
export const parkingAPI = {
  getAll:         ()       => http.get('/parking'),
  getById:        (id)     => http.get(`/parking/${id}`),
  getByStudentId: (id)     => http.get(`/parking/student/${id}`),
  getByRollNo:    (r)      => http.get(`/parking/rollno/${r}`),
  getByVehicle:   (t)      => http.get(`/parking/vehicle/${t}`),
  create:         (d)      => http.post('/parking', d),
  update:         (id, d)  => http.put(`/parking/${id}`, d),
  remove:         (id)     => http.delete(`/parking/${id}`)
}

// ── Exam ────────────────────────────────────────────────
export const examAPI = {
  getAll:         ()       => http.get('/exams'),
  getById:        (id)     => http.get(`/exams/${id}`),
  getByClassId:   (id)     => http.get(`/exams/class/${id}`),
  getByClassName: (c)      => http.get(`/exams/classname/${c}`),
  getByYear:      (y)      => http.get(`/exams/year/${y}`),
  create:         (d)      => http.post('/exams', d),
  update:         (id, d)  => http.put(`/exams/${id}`, d),
  remove:         (id)     => http.delete(`/exams/${id}`)
}

// ── Exam Result ─────────────────────────────────────────
export const resultAPI = {
  getAll:              ()         => http.get('/exam-results'),
  getById:             (id)       => http.get(`/exam-results/${id}`),
  getByStudentId:      (id)       => http.get(`/exam-results/student/${id}`),
  getByRollNo:         (r)        => http.get(`/exam-results/rollno/${r}`),
  getByExamId:         (id)       => http.get(`/exam-results/exam/${id}`),
  getByStudentAndExam: (sid, eid) => http.get(`/exam-results/student/${sid}/exam/${eid}`),
  getByStudentAndYear: (sid, y)   => http.get(`/exam-results/student/${sid}/year/${y}`),
  getAvg:              (id)       => http.get(`/exam-results/student/${id}/average`),
  create:              (d)        => http.post('/exam-results', d),
  update:              (id, d)    => http.put(`/exam-results/${id}`, d),
  remove:              (id)       => http.delete(`/exam-results/${id}`)
}