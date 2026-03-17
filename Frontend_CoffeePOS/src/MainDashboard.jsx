import React from 'react'
import WelcomeBanner from '../Components/WelcomeBanner'

function MainDashboard(props) {
  return (
    <div>
      <WelcomeBanner userName={props.userName} claimsEmail={props.claimsEmail} handleLogout={props.handleLogout} />
    </div>
  )
}

export default MainDashboard