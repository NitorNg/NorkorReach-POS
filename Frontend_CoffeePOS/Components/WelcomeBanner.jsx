import React from 'react'

function WelcomeBanner(props) {
  return (
    <div>
                <h1>Welcome {props.userName}</h1>
                <p>You have authorized access into Monkey POS</p>
                <p>You are logged in as: {props.claimsEmail}</p>
                <button onClick={props.handleLogout}>
                    Sign Out
                </button>
            </div>
  )
}

export default WelcomeBanner