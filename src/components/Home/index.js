import {Component} from 'react'
import {withRouter, Link} from 'react-router-dom'
import Cookies from 'js-cookie'

import Header from '../Header' // Adjust path if needed
import './index.css'

class Home extends Component {
  render() {
    const jwtToken = Cookies.get('jwt_token')
    if (jwtToken === undefined) {
      const {history} = this.props
      history.replace('/login')
      return null
    }

    return (
      <>
        <Header />
        <div className="home-container">
          <img
            src="https://assets.ccbp.in/frontend/react-js/home-sm-bg.png"
            alt="home"
            className="home-bg-sm"
          />
          <img
            src="https://assets.ccbp.in/frontend/react-js/home-lg-bg.png"
            alt="home"
            className="home-bg-lg"
          />
          <div className="home-content">
            <h1 className="home-heading">Find The Job That Fits Your Life</h1>
            <p className="home-description">
              Millions of people are searching for jobs, salary, information,
              company reviews. Find the job that fits your abilities and
              potential.
            </p>
            <Link to="/jobs" className="find-jobs-link">
              <button type="button" className="find-jobs-button">
                Find Jobs
              </button>
            </Link>
          </div>
        </div>
      </>
    )
  }
}

export default withRouter(Home)
