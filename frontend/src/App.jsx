import { useState, useEffect } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || '/api'

export default function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState('medium')
  const [loading, setLoading] = useState(false)

  const fetchTasks = async () => {
    try {
      const res = await axios.get(`${API}/tasks`)
      setTasks(res.data)
    } catch (err) {
      console.error('Fetch error:', err)
    }
  }

  useEffect(() => {
    fetchTasks()
    const interval = setInterval(fetchTasks, 5000) // poll every 5s = "live updates"
    return () => clearInterval(interval)
  }, [])

  const addTask = async (e) => {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)
    try {
      await axios.post(`${API}/tasks`, { title, priority })
      setTitle('')
      fetchTasks()
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  const toggleTask = async (id) => {
    await axios.patch(`${API}/tasks/${id}`)
    fetchTasks()
  }

  const deleteTask = async (id) => {
    await axios.delete(`${API}/tasks/${id}`)
    fetchTasks()
  }

  const priorityColor = { low: '#22c55e', medium: '#f59e0b', high: '#ef4444' }

  return (
    <div className="app">
      <header>
        <h1>📋 Smart Task Manager</h1>
        <p>DevOps Mid Lab Project — Live Updates Every 5s</p>
      </header>

      <form onSubmit={addTask} className="form">
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Enter task title..."
          className="input"
        />
        <select value={priority} onChange={e => setPriority(e.target.value)} className="select">
          <option value="low">Low Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="high">High Priority</option>
        </select>
        <button type="submit" disabled={loading} className="btn-add">
          {loading ? 'Adding...' : 'Add Task'}
        </button>
      </form>

      <div className="tasks">
        {tasks.length === 0 && <p className="empty">No tasks yet. Add one above!</p>}
        {tasks.map(task => (
          <div key={task._id} className={`task-card ${task.completed ? 'done' : ''}`}>
            <div className="task-left">
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => toggleTask(task._id)}
              />
              <div>
                <p className="task-title">{task.title}</p>
                <span className="badge" style={{ background: priorityColor[task.priority] }}>
                  {task.priority}
                </span>
              </div>
            </div>
            <button onClick={() => deleteTask(task._id)} className="btn-del">✕</button>
          </div>
        ))}
      </div>
    </div>
  )
}