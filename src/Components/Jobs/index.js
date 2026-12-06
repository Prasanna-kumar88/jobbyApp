import {Component} from 'react'
import {Link} from 'react-router-dom'
import Cookies from 'js-cookie'
import {ThreeDots} from 'react-loader-spinner'
import {BsSearch} from 'react-icons/bs'
import Header from '../Header'
import './index.css'

const ProfileSection = ({profile, status, onRetry}) => {
  if (status === 'FAILURE') {
    return (
      <div className="profile-failure">
        <button type="button" onClick={onRetry} className="retry-button">
          Retry
        </button>
      </div>
    )
  }

  if (status === 'LOADING') {
    return (
      <div className="loader-container" data-testid="loader">
        <ThreeDots color="#6366f1" height={50} width={50} />
      </div>
    )
  }

  if (!profile) return null

  return (
    <div className="profile-card">
      <img src={profile.profile_image_url} alt="profile" />
      <h1>{profile.name}</h1>
      <p>{profile.short_bio}</p>
    </div>
  )
}

const JobCard = ({job}) => (
  <li className="job-card">
    <Link to={`/jobs/${job.id}`} className="job-card-link">
      <div className="company-heading">
        <img src={job.company_logo_url} alt="company logo" />
        <div>
          <h1>{job.title}</h1>
          <p className="job-rating">★ {job.rating}</p>
        </div>
      </div>

      <div className="job-meta">
        <p>⌖ {job.location}</p>
        <p>{job.employment_type}</p>
        <p>{job.package_per_annum}</p>
      </div>

      <hr />
      <h2>Description</h2>
      <p className="job-description">{job.job_description}</p>
    </Link>
  </li>
)

class Jobs extends Component {
  state = {
    profile: null,
    profileStatus: 'LOADING',
    jobs: [],
    jobsStatus: 'LOADING',
    searchInput: '',
    selectedEmploymentTypes: [],
    selectedSalaryRange: '',
  }

  componentDidMount() {
    this.getProfile()
    this.getJobs()
  }

  getProfile = async () => {
    this.setState({profileStatus: 'LOADING'})
    const token = Cookies.get('jwt_token')

    try {
      const response = await fetch('https://apis.ccbp.in/profile', {
        headers: {Authorization: `Bearer ${token}`},
      })
      if (!response.ok) throw new Error('Profile request failed')

      const data = await response.json()
      this.setState({
        profile: data.profile_details,
        profileStatus: 'SUCCESS',
      })
    } catch {
      this.setState({profileStatus: 'FAILURE'})
    }
  }

  getJobs = async () => {
    this.setState({jobsStatus: 'LOADING'})

    const {
      searchInput,
      selectedEmploymentTypes,
      selectedSalaryRange,
    } = this.state

    const token = Cookies.get('jwt_token')
    const employmentType = selectedEmploymentTypes.join(',')
    const apiUrl = `https://apis.ccbp.in/jobs?employment_type=${employmentType}&minimum_package=${selectedSalaryRange}&search=${encodeURIComponent(
      searchInput,
    )}`

    try {
      const response = await fetch(apiUrl, {
        headers: {Authorization: `Bearer ${token}`},
      })
      if (!response.ok) throw new Error('Jobs request failed')

      const data = await response.json()
      this.setState({jobs: data.jobs, jobsStatus: 'SUCCESS'})
    } catch {
      this.setState({jobsStatus: 'FAILURE'})
    }
  }

  onSearchChange = event => {
    this.setState({searchInput: event.target.value})
  }

  onSearch = event => {
    if (event) event.preventDefault()
    this.getJobs()
  }

  onEmploymentTypeChange = event => {
    const {value, checked} = event.target

    this.setState(previousState => {
      const {selectedEmploymentTypes} = previousState
      return {
        selectedEmploymentTypes: checked
          ? [...selectedEmploymentTypes, value]
          : selectedEmploymentTypes.filter(each => each !== value),
      }
    }, this.getJobs)
  }

  onSalaryRangeChange = event => {
    this.setState({selectedSalaryRange: event.target.value}, this.getJobs)
  }

  renderJobsView = () => {
    const {jobs, jobsStatus} = this.state

    if (jobsStatus === 'LOADING') {
      return (
        <div className="loader-container" data-testid="loader">
          <ThreeDots color="#6366f1" height={50} width={50} />
        </div>
      )
    }

    if (jobsStatus === 'FAILURE') {
      return (
        <div className="failure-container">
          <img
            src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
            alt="failure view"
            className="failure-image"
          />
          <h1>Oops! Something Went Wrong</h1>
          <p>We cannot seem to find the page you are looking for</p>
          <button type="button" className="retry-button" onClick={this.getJobs}>
            Retry
          </button>
        </div>
      )
    }

    if (jobs.length === 0) {
      return (
        <div className="no-jobs-container">
          <img
            src="https://assets.ccbp.in/frontend/react-js/no-jobs-img.png"
            alt="no jobs"
            className="no-jobs-image"
          />
          <h1>No Jobs Found</h1>
          <p>We could not find any jobs. Try other filters.</p>
        </div>
      )
    }

    return (
      <ul className="jobs-list">
        {jobs.map(job => (
          <JobCard key={job.id} job={job} />
        ))}
      </ul>
    )
  }

  render() {
    const {
      profile,
      profileStatus,
      searchInput,
      selectedEmploymentTypes,
      selectedSalaryRange,
    } = this.state

    const {employmentTypesList, salaryRangesList} = this.props

    return (
      <div className="jobs-page">
        <Header />
        <div className="jobs-layout">
          <aside className="filters-column">
            <ProfileSection
              profile={profile}
              status={profileStatus}
              onRetry={this.getProfile}
            />

            <hr />
            <h1>Type of Employment</h1>
            <ul className="filter-list">
              {employmentTypesList.map(option => (
                <li key={option.employmentTypeId}>
                  <label>
                    <input
                      type="checkbox"
                      value={option.employmentTypeId}
                      checked={selectedEmploymentTypes.includes(
                        option.employmentTypeId,
                      )}
                      onChange={this.onEmploymentTypeChange}
                    />
                    {option.label}
                  </label>
                </li>
              ))}
            </ul>

            <hr />
            <h1>Salary Range</h1>
            <ul className="filter-list">
              {salaryRangesList.map(option => (
                <li key={option.salaryRangeId}>
                  <label>
                    <input
                      type="radio"
                      name="salary"
                      value={option.salaryRangeId}
                      checked={selectedSalaryRange === option.salaryRangeId}
                      onChange={this.onSalaryRangeChange}
                    />
                    {option.label}
                  </label>
                </li>
              ))}
            </ul>
          </aside>

          <main className="jobs-column">
            <form className="search-form" onSubmit={this.onSearch}>
              <input
                type="search"
                value={searchInput}
                onChange={this.onSearchChange}
                placeholder="Search"
                aria-label="Search"
              />
              <button
                type="button"
                data-testid="searchButton"
                aria-label="Search jobs"
                onClick={this.onSearch}
              >
                <BsSearch />
              </button>
            </form>
            {this.renderJobsView()}
          </main>
        </div>
      </div>
    )
  }
}

export default Jobs
