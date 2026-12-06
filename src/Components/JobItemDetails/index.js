import {Component} from 'react'
import Cookies from 'js-cookie'
import {ThreeDots} from 'react-loader-spinner'
import {FiExternalLink} from 'react-icons/fi'
import {BsStarFill, BsBriefcaseFill} from 'react-icons/bs'
import {MdLocationOn} from 'react-icons/md'
import Header from '../Header'
import './index.css'

class JobItemDetails extends Component {
  state = {
    jobDetails: null,
    similarJobs: [],
    apiStatus: 'LOADING',
  }

  componentDidMount() {
    this.getJobDetails()
  }

  getJobDetails = async () => {
    this.setState({apiStatus: 'LOADING'})
    const {match} = this.props
    const token = Cookies.get('jwt_token')

    try {
      const response = await fetch(
        `https://apis.ccbp.in/jobs/${match.params.id}`,
        {headers: {Authorization: `Bearer ${token}`}},
      )
      if (!response.ok) throw new Error('Job details request failed')

      const data = await response.json()
      this.setState({
        jobDetails: data.job_details,
        similarJobs: data.similar_jobs || [],
        apiStatus: 'SUCCESS',
      })
    } catch {
      this.setState({apiStatus: 'FAILURE'})
    }
  }

  renderSkill = skill => (
    <li className="skill-item" key={skill.name}>
      <img src={skill.image_url} alt={skill.name} />
      <p>{skill.name}</p>
    </li>
  )

  renderSimilarJob = job => (
    <li className="similar-job-card" key={job.id}>
      <div className="company-heading">
        <img src={job.company_logo_url} alt="similar job company logo" />
        <div>
          <h1>{job.title}</h1>
          <p>
            <BsStarFill className="star-icon" /> {job.rating}
          </p>
        </div>
      </div>

      <h2>Description</h2>
      <p className="details-description">{job.job_description}</p>

      <div className="job-meta">
        <p>
          <MdLocationOn /> {job.location}
        </p>
        <p>
          <BsBriefcaseFill /> {job.employment_type}
        </p>
      </div>
    </li>
  )

  renderSuccessView = () => {
    const {jobDetails, similarJobs} = this.state
    const job = jobDetails

    return (
      <div className="job-details-content">
        <div className="job-details-card">
          <div className="company-heading">
            <img src={job.company_logo_url} alt="job details company logo" />
            <div>
              <h1>{job.title}</h1>
              <p>
                <BsStarFill className="star-icon" /> {job.rating}
              </p>
            </div>
          </div>

          <div className="job-meta">
            <p>
              <MdLocationOn /> {job.location}
            </p>
            <p>
              <BsBriefcaseFill /> {job.employment_type}
            </p>
            <p>{job.package_per_annum}</p>
          </div>

          <hr />

          <div className="section-heading">
            <h2>Description</h2>
            <a href={job.company_website_url} target="_blank" rel="noreferrer">
              Visit <FiExternalLink />
            </a>
          </div>

          <p className="details-description">{job.job_description}</p>
          <h2>Skills</h2>
          <ul className="skills-list">
            {job.skills && job.skills.map(this.renderSkill)}
          </ul>

          {job.life_at_company && (
            <>
              <h2>Life at Company</h2>
              <div className="life-at-company">
                <p>{job.life_at_company.description}</p>
                <img
                  src={job.life_at_company.image_url}
                  alt="life at company"
                />
              </div>
            </>
          )}
        </div>

        <h1 className="similar-jobs-heading">Similar Jobs</h1>
        <ul className="similar-jobs-list">
          {similarJobs.map(this.renderSimilarJob)}
        </ul>
      </div>
    )
  }

  render() {
    const {apiStatus} = this.state
    let content

    if (apiStatus === 'LOADING') {
      content = (
        <div className="loader-container" data-testid="loader">
          <ThreeDots color="#6366f1" height={50} width={50} />
        </div>
      )
    } else if (apiStatus === 'FAILURE') {
      content = (
        <div className="failure-container">
          <img
            src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
            alt="failure view"
            className="failure-image"
          />
          <h1>Oops! Something Went Wrong</h1>
          <p>We cannot seem to find the page you are looking for</p>
          <button
            type="button"
            className="retry-button"
            onClick={this.getJobDetails}
          >
            Retry
          </button>
        </div>
      )
    } else {
      content = this.renderSuccessView()
    }

    return (
      <div className="job-details-page">
        <Header />
        <main className="job-details-main">{content}</main>
      </div>
    )
  }
}

export default JobItemDetails
