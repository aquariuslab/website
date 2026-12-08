# sign in

the visualizer, local browser computer, and BIOS OS sideloader run without an account. sign in with email to open httpc-airgapped internet access inside the shell.

## what sign-in opens

outbound shell requests pass through httpc with blind single-use credentials, mirror commitments, private-network IP blocking, and verified content hashes. no passwords.

## fields
- Email label: email address
- Email placeholder: you@example.com
- Submit button: send sign-in link
- Sending label: sending link...
- Footer note: sessions last 30 days across aquariuslab.org.

## messages
- Sent: sign-in link sent. it expires in 15 minutes.
- Invalid email: enter a valid email address.
- Rate limited IP: too many sign-in requests from this network. wait and try again.
- Rate limited email: too many sign-in requests for this email address. wait and try again.
- Rate limited daily: daily sign-in email limit reached. try again tomorrow.
- Link malformed: this sign-in link is invalid or incomplete.
- Link expired: this sign-in link has expired or been used.
