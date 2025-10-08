// Login/index.js
import {Component} from 'react'
import {withRouter} from 'react-router-dom'
import LoginForm from '../LoginForm'

// ✅ This file is a wrapper to give history prop to LoginForm
class Login extends Component {
  render() {
    const {history} = this.props
    return <LoginForm history={history} />
  }
}

export default withRouter(Login)
