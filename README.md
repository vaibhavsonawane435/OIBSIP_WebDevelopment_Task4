# Login Authentication System

Access Studio demonstrates registration, login and a guarded dashboard using HTML, CSS, JavaScript, localStorage and sessionStorage. Passwords are salted and derived with PBKDF2 using SHA-256 and 210,000 iterations through Web Crypto.

[Screen walkthrough](./demo.mp4)

## Objective

Demonstrate registration, credential validation and access to a guarded dashboard.

## Tools and steps performed

Used HTML5, CSS3, vanilla JavaScript, Web Crypto, localStorage and sessionStorage. Built the forms, added validation and salted password derivation, connected the session guard and logout, then tested successful and unsuccessful login flows.

## Outcome

The browser demonstration handles duplicate registrations, invalid credentials, login, logout and direct dashboard redirects.

## Run

From this project folder run `node serve.js` and visit [Access Studio](http://localhost:8080/). Web Crypto requires localhost or HTTPS.

## Try it

1. Select Create an account. Enter a unique username, email and a password with at least 8 characters and one number.
2. Log in using the username or email and password.
3. Visit the dashboard and select Logout.
4. Open `dashboard.html` directly after logout to see the redirect to login.
5. Try a duplicate registration or incorrect credentials to see validation messages.

## Security limits

This is a browser-only educational exercise. Users can modify browser storage and bypass the dashboard guard. Real authentication requires server-side credential verification, a secure password hashing implementation, protected sessions and HTTPS. No real credentials should be used here.
