
import { useEffect, useState } from 'react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
   Tooltip,
  
} from 'recharts'
import './App.css'

function App() {
  const [analytics, setAnalytics] = useState({})
  const [eda, setEda] = useState({
    hourly: [],
    monthly: [],
    weekday: [],
    weather: []
  })
  const [filters, setFilters] = useState({
  start_date: '',
  end_date: '',
  season: '',
  weather: '',
  workingday: ''
})

const [predictionInput, setPredictionInput] = useState({
  season: 1,
  holiday: 0,
  workingday: 1,
  weather: 1,
  temp: 20,
  atemp: 24,
  humidity: 50,
  windspeed: 10,
  hour: 8,
  day: 1,
  month: 1,
  year: 2012,
  weekday: 1,
  rush_hour: 0
})

const [prediction, setPrediction] = useState(null)
const [question, setQuestion] = useState('')
const [answer, setAnswer] = useState('')
const [chatLoading, setChatLoading] = useState(false)
const [records, setRecords] = useState([])

const [heatmap, setHeatmap] = useState({
  days: [],
  hours: [],
  values: []
})


  useEffect(() => {
    fetch('https://campuscycle-production-5bc4d877.up.railway.app/analytics')
      .then(res => res.json())
      .then(data => setAnalytics(data))
      .catch(error => console.log(error))

    fetch('https://campuscycle-production-5bc4d877.up.railway.app/eda')
      .then(res => res.json())
      .then(data => setEda(data))
      .catch(error => console.log(error))

    fetch('https://campuscycle-production-5bc4d877.up.railway.app/records')
      .then(res => res.json())
      .then(data => setRecords(data))
      .catch(error => console.log(error))
    
    fetch('https://campuscycle-production-5bc4d877.up.railway.app/heatmap')
       .then(res => res.json())
    .then(data => setHeatmap(data))
  .catch(error => console.log(error))
   
  }, [])

const applyFilters = () => {
  const params = new URLSearchParams()

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '') {
      params.append(key, value)
    }
  })

  fetch(`https://campuscycle-production-5bc4d877.up.railway.app/filtered-eda?${params}`)
    .then(res => res.json())
    .then(data => {
      if (data.message) {
        alert(data.message)
        return
      }

      const peak = data.hourly.reduce((a, b) =>
        a.count > b.count ? a : b
      )

      setEda(data)
      setAnalytics({
        total_rentals: data.total_rentals,
        average_rentals: data.average_rentals,
        peak_rental_hour: peak.hour
      })
    })
    .catch(error => console.log(error))
}


const predictBike = () => {
  fetch('https://campuscycle-production-5bc4d877.up.railway.app/predict', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(predictionInput)
  })
    .then(res => res.json())
    .then(data => {
      setPrediction(data.predicted_bike_rentals)
    })
    .catch(error => console.log(error))
}

const askAssistant = () => {
  if (!question.trim()) return

  setChatLoading(true)
  setAnswer('')

  fetch('https://campuscycle-production-5bc4d877.up.railway.app/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ question: question })
  })
    .then(res => res.json())
    .then(data => {
      setAnswer(data.answer)
    })
    .catch(error => {
      console.log(error)
      setAnswer('Unable to get a response. Please try again.')
    })
    .finally(() => setChatLoading(false))
}

  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ]

  const dayNames = [
    'Monday', 'Tuesday', 'Wednesday',
    'Thursday', 'Friday', 'Saturday', 'Sunday'
  ]

  const weatherNames = [
    'Clear', 'Mist / Cloudy', 'Light Rain', 'Heavy Rain'
  ]

  const monthlyData = eda.monthly.map(item => ({
    ...item,
    name: monthNames[item.month - 1]
  }))

  const weekdayData = eda.weekday.map(item => ({
    ...item,
    name: dayNames[item.weekday]
  }))

  const weatherData = eda.weather.map(item => ({
    ...item,
    name: weatherNames[item.weather - 1] || `Weather ${item.weather}`
  }))
  const getHeatColor = (value) => {
  if (value < 50) return '#e8f5e9'
  if (value < 150) return '#a5d6a7'
  if (value < 300) return '#4caf50'
  if (value < 450) return '#16845c'
  return '#075e43'
}

  return (
    <div className="app">

      <aside className="sidebar">
        <h2>CampusCycle</h2>
        <p className="subtitle">Smart Demand Intelligence</p>

        <nav>
          <a href="#overview">Overview</a>
          <a href="#insights">EDA & Insights</a>
          <a href="#prediction">ML Prediction</a>
          <a href="#assistant">AI Assistant</a>
          <a href="#data">Explore Data</a>
          <a href="#about">About CampusCycle</a>
        </nav>
      </aside>

      <main className="main">

        <header>
          <h1>Dashboard Overview</h1>
          <p>Understand bicycle rental demand through data analytics.</p>
        </header>

        <section id="overview">
          <h2>Project Overview</h2>

          <div className="cards">
            <div className="card">
              <p>Total Bike Rentals</p>
              <h2>{analytics.total_rentals?.toLocaleString() || 0}</h2>
            </div>

            <div className="card">
              <p>Average Rentals / Hour</p>
              <h2>{analytics.average_rentals || 0}</h2>
            </div>

            <div className="card">
              <p>Peak Rental Hour</p>
              <h2>{analytics.peak_rental_hour ?? 0}:00</h2>
            </div>
          </div>
        </section>

        <section id="insights">

<div className="filter-panel">
  <h3>Filter Rental Data</h3>

  <div className="filter-grid">
    <div>
      <label>Start Date</label>
      <input
        type="date"
        value={filters.start_date}
        onChange={e => setFilters({...filters, start_date: e.target.value})}
      />
    </div>

    <div>
      <label>End Date</label>
      <input
        type="date"
        value={filters.end_date}
        onChange={e => setFilters({...filters, end_date: e.target.value})}
      />
    </div>

    <div>
      <label>Season</label>
      <select
        value={filters.season}
        onChange={e => setFilters({...filters, season: e.target.value})}
      >
        <option value="">All Seasons</option>
        <option value="1">Spring</option>
        <option value="2">Summer</option>
        <option value="3">Fall</option>
        <option value="4">Winter</option>
      </select>
    </div>

    <div>
      <label>Weather</label>
      <select
        value={filters.weather}
        onChange={e => setFilters({...filters, weather: e.target.value})}
      >
        <option value="">All Weather</option>
        <option value="1">Clear</option>
        <option value="2">Mist / Cloudy</option>
        <option value="3">Light Rain</option>
        <option value="4">Heavy Rain</option>
      </select>
    </div>

    <div>
      <label>Working Day</label>
      <select
        value={filters.workingday}
        onChange={e => setFilters({...filters, workingday: e.target.value})}
      >
        <option value="">All Days</option>
        <option value="1">Working Day</option>
        <option value="0">Non-working Day</option>
      </select>
    </div>
  </div>

  <button className="filter-button" onClick={applyFilters}>
    Apply Filters
  </button>

  <button
    className="reset-button"
    onClick={() => {
      setFilters({
        start_date: '',
        end_date: '',
        season: '',
        weather: '',
        workingday: ''
      })
      window.location.reload()
    }}
  >
    Reset Filters
  </button>
</div>
<div className="chart-card" style={{ marginBottom: '25px', overflowX: 'auto' }}>
  <h3>Bike Rental Demand Heatmap</h3>

  <div style={{
    display: 'grid',
    gridTemplateColumns: `70px repeat(${heatmap.hours.length}, minmax(35px, 1fr))`,
    gap: '4px',
    marginTop: '20px',
    minWidth: '900px'
  }}>
    <div></div>

    {heatmap.hours.map(hour => (
      <div key={hour} style={{ textAlign: 'center', fontSize: '11px' }}>
        {hour}
      </div>
    ))}

    {heatmap.values.map((dayValues, dayIndex) => (
      <>
        <div key={`day-${dayIndex}`} style={{ fontSize: '12px', fontWeight: 'bold' }}>
          {dayNames[dayIndex]}
        </div>

        {dayValues.map((value, hourIndex) => (
          <div
            key={`${dayIndex}-${hourIndex}`}
            title={`${dayNames[dayIndex]}, ${hourIndex}:00 — ${Math.round(value)} rentals`}
            style={{
              background: getHeatColor(value),
              height: '30px',
              borderRadius: '4px'
            }}
          ></div>
        ))}
      </>
    ))}
  </div>
</div>

          <h2>Exploratory Data Analysis</h2>
          <p>Explore demand patterns across time and weather.</p>

          <div className="chart-grid">

            <div className="chart-card">
              <h3>Hourly Rental Demand</h3>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={eda.hourly}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#15966b"
                    strokeWidth={3}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card">
              <h3>Monthly Rental Demand</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#15966b" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card">
              <h3>Weekday Demand Comparison</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={weekdayData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3689a0" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card">
              <h3>Weather Impact on Rentals</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={weatherData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#e5a443" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

          </div>
        </section>

       
<section id="prediction">
  <h2>ML Prediction</h2>
  <p>Enter time and weather details to estimate bike rentals.</p>

  <div className="filter-panel">
    <h3>Demand Prediction</h3>

    <div className="filter-grid">
      {Object.entries(predictionInput).map(([key, value]) => (
        <div key={key}>
          <label>{key.replace('_', ' ').toUpperCase()}</label>
          <input
            type="number"
            value={value}
            onChange={e =>
              setPredictionInput({
                ...predictionInput,
                [key]: Number(e.target.value)
              })
            }
          />
        </div>
      ))}
    </div>

    <button className="filter-button" onClick={predictBike}>
      Predict Rentals
    </button>

    {prediction !== null && (
      <h3 style={{ marginTop: '20px', color: '#16845c' }}>
        Estimated Bike Rentals: {Math.round(prediction)}
      </h3>
    )}

    <p style={{ marginTop: '12px', fontSize: '13px' }}>
      Note: This is an ML model estimate, not a live rental count.
    </p>
  </div>
</section>

       
<section id="assistant">
  <h2>AI Assistant</h2>
  <p>Ask questions about bicycle sharing demand.</p>

  <div className="filter-panel">
    <h3>CampusCycle Assistant</h3>

    <textarea
      rows="3"
      placeholder="Ask a question about bike sharing..."
      value={question}
      onChange={e => setQuestion(e.target.value)}
    />

    <button
      className="filter-button"
      onClick={askAssistant}
      disabled={chatLoading}
      style={{ marginTop: '15px' }}
    >
      {chatLoading ? 'Generating...' : 'Ask Assistant'}
    </button>

    {answer && (
      <div style={{
        marginTop: '20px',
        padding: '15px',
        background: '#f4f7f6',
        borderRadius: '8px'
      }}>
        <h3>Answer</h3>
        <p>{answer}</p>
      </div>
    )}
  </div>
</section>

       
<section id="data">
  <h2>Explore Dataset</h2>
  <p>Detailed bicycle rental records from the dataset.</p>

  <div className="filter-panel">
    <h3>Rental Records</h3>

    <div style={{ overflowX: 'auto' }}>
      <table className="records-table">
        <thead>
          <tr>
            <th>Date & Time</th>
            <th>Season</th>
            <th>Weather</th>
            <th>Temperature</th>
            <th>Humidity</th>
            <th>Windspeed</th>
            <th>Rentals</th>
          </tr>
        </thead>

        <tbody>
          {records.map((item, index) => (
            <tr key={index}>
              <td>{item.datetime}</td>
              <td>{item.season}</td>
              <td>{item.weather}</td>
              <td>{item.temp}</td>
              <td>{item.humidity}</td>
              <td>{item.windspeed}</td>
              <td>{item.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
</section>

<section id="about">
  <h2>About CampusCycle</h2>

  <p>
    CampusCycle is a bicycle sharing demand prediction
    project developed using historical bike rental data.
    The main purpose is to understand bicycle rental
    patterns and predict future demand using machine learning.
  </p>

  <h3>Project Objectives</h3>
  <ul>
    <li>Analyze bicycle rental trends and patterns.</li>
    <li>Understand the effect of weather and time on demand.</li>
    <li>Build a machine learning model for rental prediction.</li>
    <li>Provide an AI assistant for bike sharing questions.</li>
  </ul>

  <h3>Project Workflow</h3>
  <p>
    Data Collection → Data Cleaning → Data Analysis →
    Model Training → Prediction → Dashboard Development
  </p>

  <h3>Model Performance</h3>
  <table className="records-table">
    <thead>
      <tr>
        <th>Metric</th>
        <th>Initial Model</th>
        <th>Improved Model</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>MAE</td>
        <td>141.41</td>
        <td>115.56</td>
      </tr>
      <tr>
        <td>RMSE</td>
        <td>183.98</td>
        <td>154.54</td>
      </tr>
      <tr>
        <td>R² Score</td>
        <td>0.285</td>
        <td>0.496</td>
      </tr>
    </tbody>
  </table>

  <h3>Technologies Used</h3>
  <p>
    Python, Pandas, NumPy, Matplotlib, Seaborn,
    Scikit-learn, FastAPI, React and LangChain.
  </p>
</section>



      </main>
    </div>
  )
}

export default App
