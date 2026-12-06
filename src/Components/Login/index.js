import {Component} from 'react'
import Cookies from 'js-cookie'
import {Redirect} from 'react-router-dom'
import './index.css'

class Login extends Component {
  state = {
    username: '',
    password: '',
    errorMsg: '',
    isLoading: false,
  }

  onChangeUsername = event => {
    this.setState({username: event.target.value})
  }

  onChangePassword = event => {
    this.setState({password: event.target.value})
  }

  onSubmitForm = async event => {
    event.preventDefault()
    this.setState({isLoading: true, errorMsg: ''})

    const {username, password} = this.state

    try {
      const response = await fetch('https://apis.ccbp.in/login', {
        method: 'POST',
        body: JSON.stringify({username, password}),
      })

      const data = await response.json()

      if (response.ok) {
        Cookies.set('jwt_token', data.jwt_token, {expires: 30})
        const {history} = this.props
        history.replace('/')
      } else {
        this.setState({
          errorMsg: data.error_msg,
          isLoading: false,
        })
      }
    } catch {
      this.setState({
        errorMsg: 'Something went wrong. Please try again.',
        isLoading: false,
      })
    }
  }

  render() {
    const {username, password, errorMsg, isLoading} = this.state

    if (Cookies.get('jwt_token') !== undefined) {
      return <Redirect to="/" />
    }

    return (
      <div className="login-page">
        <form className="login-form" onSubmit={this.onSubmitForm}>
          <img
            src="https://assets.ccbp.in/frontend/react-js/logo-img.png"
            alt="website logo"
            className="login-logo"
          />

          <label htmlFor="username">USERNAME</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={this.onChangeUsername}
            placeholder="Username"
          />

          <label htmlFor="password">PASSWORD</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={this.onChangePassword}
            placeholder="Password"
          />

          <button type="submit" className="login-button" disabled={isLoading}>
            Login
          </button>

          {errorMsg !== '' && <p className="login-error">*{errorMsg}</p>}
        </form>
      </div>
    )
  }
}

export default Login
