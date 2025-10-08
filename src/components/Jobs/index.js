// Jobs/index.js
import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import {BsFillStarFill, BsBriefcaseFill} from 'react-icons/bs'
import {MdLocationOn} from 'react-icons/md'

import Header from '../Header'
import './index.css'

// These lists can also be moved to a constants file and imported if preferred
const employmentTypesList = [
  { label: 'Full Time', employmentTypeId: 'FULLTIME' },
  { label: 'Part Time', employmentTypeId: 'PARTTIME' },
  { label: 'Freelance', employmentTypeId: 'FREELANCE' },
  { label: 'Internship', employmentTypeId: 'INTERNSHIP' },
]

const salaryRangesList = [
  { salaryRangeId: '1000000', label: '10 LPA and above' },
  { salaryRangeId: '2000000', label: '20 LPA and above' },
  { salaryRangeId: '3000000', label: '30 LPA and above' },
  { salaryRangeId: '4000000', label: '40 LPA and above' },
]

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class Jobs extends Component {
  state = {
    jobsList: [],
    apiStatus: apiStatusConstants.initial,
    searchInput: '',
    selectedEmploymentTypes: [], // Track selected employment types (checkbox)
    selectedSalaryRange: '',     // Track selected salary range (radio)
  }

  componentDidMount() {
    this.getJobs()
  }

  getFormattedData = data => ({
    id: data.id,
    title: data.title,
    companyLogoUrl: data.company_logo_url,
    employmentType: data.employment_type,
    jobDescription: data.job_description,
    location: data.location,
    packagePerAnnum: data.package_per_annum,
    rating: data.rating,
  })

  getJobs = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})
    const {
      searchInput,
      selectedEmploymentTypes,
      selectedSalaryRange,
    } = this.state
    const jwtToken = Cookies.get('jwt_token')

    // Construct query parameters based on selected filters
    const employmentTypesQuery = selectedEmploymentTypes.join(',')
    const url = `https://apis.ccbp.in/jobs?search=${searchInput}&employment_type=${employmentTypesQuery}&minimum_package=${selectedSalaryRange}`

    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
      method: 'GET',
    }

    const response = await fetch(url, options)
    if (response.ok) {
      const data = await response.json()
      const updatedJobsList = data.jobs.map(job => this.getFormattedData(job))
      this.setState({
        jobsList: updatedJobsList,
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
      {/* IMPORTANT: Use exact failure image URL as test expects */}
      <img
        src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        alt="failure view"
        className="failure-image"
      />
      <h1 className="failure-heading">Oops! Something Went Wrong</h1>
      <p className="failure-description">
        We cannot seem to find the jobs you are looking for.
      </p>
      <button type="button" className="retry-button" onClick={this.getJobs}>
        Retry
      </button>
    </div>
  )

  renderNoJobsView = () => (
    <div className="no-jobs-view">
      <img
        src="https://assets.ccbp.in/frontend/react-js/no-jobs-img.png"
        alt="no jobs"
        className="no-jobs-image"
      />
      <h1 className="no-jobs-heading">No Jobs Found</h1>
      <p className="no-jobs-description">
        We could not find any jobs. Try other filters.
      </p>
    </div>
  )

  onChangeSearchInput = event => {
    this.setState({searchInput: event.target.value})
  }

  onSearchJobs = () => {
    this.getJobs()
  }

  // Handler for employment type checkbox change
  onChangeEmploymentType = event => {
    const {value, checked} = event.target
    this.setState(
      prevState => {
        let updatedList = [...prevState.selectedEmploymentTypes]
        if (checked) {
          updatedList.push(value)
        } else {
          updatedList = updatedList.filter(id => id !== value)
        }
        return {selectedEmploymentTypes: updatedList}
      },
      () => this.getJobs(), // Fetch jobs with updated filters
    )
  }

  // Handler for salary range radio button change
  onChangeSalaryRange = event => {
    this.setState({selectedSalaryRange: event.target.value}, this.getJobs)
  }

  renderJobItem = job => {
    const {
      id,
      title,
      companyLogoUrl,
      employmentType,
      location,
      rating,
      packagePerAnnum,
      jobDescription,
    } = job

    return (
      <li className="job-item" key={id}>
        {/* Use Link from react-router-dom instead of <a> for SPA navigation */}
        <a href={`/jobs/${id}`} className="job-link">
          <div className="job-header">
            <img
              src={companyLogoUrl}
              alt="company logo"
              className="company-logo"
            />
            <div className="job-title-rating">
              <h1 className="job-title">{title}</h1>
              <div className="rating-container">
                <BsFillStarFill className="star-icon" />
                <p className="rating">{rating}</p>
              </div>
            </div>
          </div>
          <div className="job-location-employment">
            <div className="location-container">
              <MdLocationOn className="location-icon" />
              <p className="location">{location}</p>
            </div>
            <div className="employment-container">
              <BsBriefcaseFill className="employment-icon" />
              <p className="employment-type">{employmentType}</p>
            </div>
            <p className="package">{packagePerAnnum}</p>
          </div>
          <hr className="separator" />
          <h3 className="description-heading">Description</h3>
          <p className="job-description">{jobDescription}</p>
        </a>
      </li>
    )
  }

  renderJobsList = () => {
    const {jobsList} = this.state
    if (jobsList.length === 0) {
      return this.renderNoJobsView()
    }

    return (
      <ul className="jobs-list">
        {jobsList.map(job => this.renderJobItem(job))}
      </ul>
    )
  }

  render() {
    const {
      apiStatus,
      searchInput,
      selectedEmploymentTypes,
      selectedSalaryRange,
    } = this.state

    return (
      <>
        {/* Header component on top */}
        <Header />

        <div className="jobs-container">
          {/* Employment types filter checkboxes */}
          <div className="employment-types-filter">
            <h1 className="employment-heading">Type of Employment</h1>
            <ul>
              {employmentTypesList.map(type => (
                <li key={type.employmentTypeId}>
                  <input
                    type="checkbox"
                    id={type.employmentTypeId}
                    value={type.employmentTypeId}
                    checked={selectedEmploymentTypes.includes(
                      type.employmentTypeId,
                    )}
                    onChange={this.onChangeEmploymentType}
                  />
                  <label htmlFor={type.employmentTypeId}>{type.label}</label>
                </li>
              ))}
            </ul>
          </div>

          {/* Salary range filter radio buttons */}
          <div className="salary-range-filter">
            <h1 className="salary-range-heading">Salary Range</h1>
            <ul>
              {salaryRangesList.map(range => (
                <li key={range.salaryRangeId}>
                  <input
                    type="radio"
                    id={range.salaryRangeId}
                    name="salary"
                    value={range.salaryRangeId}
                    checked={selectedSalaryRange === range.salaryRangeId}
                    onChange={this.onChangeSalaryRange}
                  />
                  <label htmlFor={range.salaryRangeId}>{range.label}</label>
                </li>
              ))}
            </ul>
          </div>

          {/* Search bar */}
          <div className="search-bar">
            <input
              type="search"
              placeholder="Search"
              value={searchInput}
              onChange={this.onChangeSearchInput}
              className="search-input"
            />
            <button
              type="button"
              className="search-button"
              onClick={this.onSearchJobs}
              data-testid="searchButton"
            >
              Search
            </button>
          </div>

          {/* Conditionally render loading, success, or failure views */}
          {apiStatus === apiStatusConstants.inProgress &&
            this.renderLoadingView()}
          {apiStatus === apiStatusConstants.success && this.renderJobsList()}
          {apiStatus === apiStatusConstants.failure && this.renderFailureView()}
        </div>
      </>
    )
  }
}

export default Jobs
