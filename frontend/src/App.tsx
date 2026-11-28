import axios from 'axios'
import { useEffect, useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts'

interface Repo {
  name: string
  stars: number
  forks: number
}

interface Commit {
  sha: string
  message: string
  author: string
}

interface Workflow {
  status: string
  conclusion: string
}

interface History {
  id: number
  collected_at: string
  stars: number
  forks: number
  commits: number
}

function App() {
  const [repo, setRepo] = useState<Repo | null>(null)
  const [commits, setCommits] = useState<Commit[]>([])
  const [workflow, setWorkflow] = useState<Workflow | null>(null)
  const [history, setHistory] = useState<History[]>([])

  useEffect(() => {
    axios
      .get('http://localhost:3001/api/github/repo')
      .then(response => {
        setRepo(response.data)
      })
    axios
      .get('http://localhost:3001/api/github/commits')
      .then(response => {
        setCommits(response.data)
      })
    axios
      .get('http://localhost:3001/api/github/actions')
      .then(response => {
        setWorkflow(response.data)
      })
      console.log(history)
  }, [history])

  const saveSnapshot = async() => {
    try {
      await axios.post('http://localhost:3001/api/github/snapshot')
      const response = await axios.get('http://localhost:3001/api/github/history')
      setHistory(response.data)
      
    }catch(error) {
      console.error(error)
    }
  } 

  if (!repo) {
    return <div>Loading...</div>
  }

  return (
    <div >
      <h1>DevOps Dashboard</h1>
      <div className= "dashboard-grid">
        <div className="card">
          <h2>Repository</h2>
          <p>Name: {repo.name}</p>
          <p>Stars: {repo.stars}</p>
          <p>Forks: {repo.forks}</p>
          <button onClick={saveSnapshot}>Save snapshot</button>
        </div>
        <div className="card">
          <h2>Latest build</h2>
          {workflow && (
            <div>
              <p>status: {workflow.status}</p>
              <p>conclusion: {workflow.conclusion}</p>
            </div>
          )}
        </div>
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <h2>Recent comments</h2>
          {commits.map(commit => (
          <div key={commit.sha}>
            <p>{commit.message}</p>
            <p>Author: {commit.author}</p>
          </div>
          ))}
        </div>       
        <LineChart
          className="chart-card"
          width="100%"
          height={500}
          data={history}
        >
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="collected_at" />

          <YAxis />

          <Tooltip />

          <Line
            type="monotone"
            dataKey="commits"
            stroke="#8884d8"
          />
        </LineChart>
      </div>
    </div>
  )
}

export default App