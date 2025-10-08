import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import {BsFillStarFill, BsBriefcaseFill} from 'react-icons/bs'
import {MdLocationOn} from 'react-icons/md'
import {Link} from 'react-router-dom'

import Header from '../Header'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class JobItemDetails extends Component {
  state = {
    jobDetails: {},
    similarJobs: [],
    apiStatus: apiStatusConstants.initial,
  }

  componentDidMount() {
    this.getJobDetails()
  }

  getJobDetails = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})
    const {match} = this.props
    const {params} = match
    const {id} = params
    const jwtToken = Cookies.get('jwt_token')
    const url = `https://apis.ccbp.in/jobs/${id}`
    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
      method: 'GET',
    }

    const response = await fetch(url, options)
    if (response.ok) {
      const data = await response.json()

      // Format job details as per API structure
      const formattedJobDetails = {
        id: data.job_details.id,
        title: data.job_details.title,
        companyLogoUrl: data.job_details.company_logo_url,
        companyWebsiteUrl: data.job_details.company_website_url,
        employmentType: data.job_details.employment_type,
        jobDescription: data.job_details.job_description,
        location: data.job_details.location,
        packagePerAnnum: data.job_details.package_per_annum,
        rating: data.job_details.rating,
        skills: data.job_details.skills.map(skill => ({
          name: skill.name,
          imageUrl: skill.image_url,
        })),
        lifeAtCompany: {
          description: data.job_details.life_at_company.description,
          imageUrl: data.job_details.life_at_company.image_url,
        },
      }

      const formattedSimilarJobs = data.similar_jobs.map(job => ({
        id: job.id,
        title: job.title,
        companyLogoUrl: job.company_logo_url,
        employmentType: job.employment_type,
        jobDescription: job.job_description,
        location: job.location,
        rating: job.rating,
        packagePerAnnum: job.package_per_annum,
      }))

      this.setState({
        jobDetails: formattedJobDetails,
        similarJobs: formattedSimilarJobs,
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  renderLoadingView = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#ffffff" height={50} width={50} />
    </div>
  )

  renderFailureView = () => (
    <div className="failure-view-container">
      <img
        src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        alt="failure view"
        className="failure-image"
      />
      <h1 className="failure-heading">Oops! Something Went Wrong</h1>
      <p className="failure-description">
        We cannot seem to find the jobs you are looking for.
      </p>
      <button type="button" className="retry-button" onClick={this.getJobDetails}>
        Retry
      </button>
    </div>
  )

  renderSkillsList = () => {
    const {jobDetails} = this.state
    return (
      <>
        <h2 className="skills-heading">Skills</h2>
        <ul className="skills-list">
          {jobDetails.skills.map(skill => (
            <li key={skill.name} className="skill-item">
              <img src={skill.imageUrl} alt={skill.name} className="skill-icon" />
              <p className="skill-name">{skill.name}</p>
            </li>
          ))}
        </ul>
      </>
    )
  }

  renderSimilarJobsList = () => {
    const {similarJobs} = this.state
    return (
      <>
        <h2 className="similar-jobs-heading">Similar Jobs</h2>
        <ul className="similar-jobs-list">
          {similarJobs.map(job => (
            <li key={job.id} className="similar-job-item">
              <Link to={`/jobs/${job.id}`} className="similar-job-link">
                <div className="similar-job-header">
                  <img
                    src={job.companyLogoUrl}
                    alt="company logo"
                    className="similar-job-company-logo"
                  />
                  <div>
                    <h3 className="similar-job-title">{job.title}</h3>
                    <div className="rating-container">
                      <BsFillStarFill className="star-icon" />
                      <p className="rating">{job.rating}</p>
                    </div>
                  </div>
                </div>
                <div className="job-location-employment">
                  <MdLocationOn className="location-icon" />
                  <p className="location">{job.location}</p>
                  <BsBriefcaseFill className="employment-icon" />
                  <p className="employment-type">{job.employmentType}</p>
                </div>
                <p className="package">{job.packagePerAnnum}</p>
                <hr className="separator" />
                <h4>Description</h4>
                <p className="job-description">{job.jobDescription}</p>
              </Link>
            </li>
          ))}
        </ul>
      </>
    )
  }

  renderJobDetailsView = () => {
    const {jobDetails} = this.state
    return (
      <>
        <div className="job-item-details-container">
          <div className="job-header">
            <img
              src={jobDetails.companyLogoUrl}
              alt="company logo"
              className="company-logo"
            />
            <div className="job-title-rating">
              {/* Heading with job title (for test case with role=heading) */}
              <h1 className="job-title">{jobDetails.title}</h1>
              <div className="rating-container">
                <BsFillStarFill className="star-icon" />
                <p className="rating">{jobDetails.rating}</p>
              </div>
            </div>
          </div>
          <div className="job-location-employment">
            <MdLocationOn className="location-icon" />
            <p className="location">{jobDetails.location}</p>
            <BsBriefcaseFill className="employment-icon" />
            <p className="employment-type">{jobDetails.employmentType}</p>
            <p className="package">{jobDetails.packagePerAnnum}</p>
          </div>
          <hr className="separator" />

          {/* 4 main heading elements including Description */}
          <h2>Description</h2>
          <p className="job-description">{jobDetails.jobDescription}</p>

          {this.renderSkillsList()}

          {/* Life at Company */}
          <h2>Life at Company</h2>
          <div className="life-at-company">
            <p>{jobDetails.lifeAtCompany.description}</p>
            <img
              src={jobDetails.lifeAtCompany.imageUrl}
              alt="life at company"
              className="life-at-company-image"
            />
          </div>

          {this.renderSimilarJobsList()}
        </div>
      </>
    )
  }

  render() {
    const {apiStatus} = this.state

    return (
      <>
        <Header />
        <div className="job-item-details-page">
          {apiStatus === apiStatusConstants.inProgress && this.renderLoadingView()}
          {apiStatus === apiStatusConstants.success && this.renderJobDetailsView()}
          {apiStatus === apiStatusConstants.failure && this.renderFailureView()}
        </div>
      </>
    )
  }
}

export default JobItemDetails
