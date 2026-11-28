const express = require('express')
const cors = require('cors')
const { Pool } = require('pg')

const app = express()
const pool = new Pool({
  host: 'db',
  user: 'devops',
  password: 'devops',
  database: 'dashboard',
  port: 5432
})

app.use(cors())

app.get('/api/github/repo', async (req, res) => {
  const response = await fetch(
    'https://api.github.com/repos/Koiraohjus/devops-dashboard'
  )

  const data = await response.json()

  res.json({  
    name: data.name,
    stars: data.stargazers_count,
    forks: data.forks_count
  })
})

app.get('/api/github/commits', async (req, res) => {
  const response = await fetch(
    'https://api.github.com/repos/Koiraohjus/devops-dashboard/commits'
  )

  const data = await response.json()

  const commits = data.slice(0, 5).map(commit => ({
    sha: commit.sha,
    message: commit.commit.message,
    author: commit.commit.author.name
  }))

  res.json(commits)
})

app.get('/api/github/actions', async (req, res) => {
  const response = await fetch(
    'https://api.github.com/repos/Koiraohjus/devops-dashboard/actions/runs'
  )

  const data = await response.json()

  if (data.workflow_runs.length === 0) {
    return res.json({
      status: 'no workflows',
      conclusion: 'none'
    })
  }

  const latestRun = data.workflow_runs[0]

  res.json({
    status: latestRun.status,
    conclusion: latestRun.conclusion
  })
})

pool.query(`
  CREATE TABLE IF NOT EXISTS repo_stats (
    id SERIAL PRIMARY KEY,
    stars INTEGER NOT NULL,
    forks INTEGER NOT NULL,
    commits INTEGER NOT NULL,
    collected_at TIMESTAMP DEFAULT NOW()
  )
`)
.then(() => console.log('repo_stats ready'))
.catch(err => console.error(err))

app.post('/api/github/snapshot', async (req, res) => {
  try {
    const response = await fetch(
      'https://api.github.com/repos/Koiraohjus/devops-dashboard'
    )

    const commitResponse = await fetch (
      'https://api.github.com/repos/Koiraohjus/devops-dashboard/commits'
    )

    const data = await response.json()
    const commitData= await commitResponse.json()
    const commitCount = commitData.length

    await pool.query(
      `INSERT INTO repo_stats (stars, forks, commits)
       VALUES ($1, $2, $3)`,
      [
        data.stargazers_count,
        data.forks_count,
        commitCount
      ]
    )

    res.json({
      success: true,
      stars: data.stargazers_count,
      forks: data.forks_count,
      commits: commitCount
    })
  } catch (error) {
    console.error(error)

    res.status(500).json({
      success: false,
      error: 'Snapshot save failed'
    })
  }
})

app.get('/api/github/history', async (req, res) => {
  const result = await pool.query(
    `SELECT * from repo_stats
     ORDER BY collected_at DESC`
  )
  res.json(result.rows)
})

pool.query('SELECT NOW()')
  .then(result => {
    console.log('database connected')
    console.log(result.rows[0])
  })
  .catch(err => {
    console.error('database error:', err.message)
  })

app.get('/api/db-test', async (req, res) => {
  const result = await pool.query('SELECT NOW()')
  res.json(result.rows[0])
})

const PORT = 3001

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})