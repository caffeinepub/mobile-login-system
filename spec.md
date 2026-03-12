# Mobile Login System

## Current State
- Login/register with mobile number and password
- Dashboard showing user profile (name, mobile number)
- Session-based auth with logout

## Requested Changes (Diff)

### Add
- Video call screen: uses browser camera (getUserMedia) to show local video feed in a call-like UI with mute/camera toggle and end call button
- Video call button on dashboard to launch the call screen
- Delete account option on dashboard with confirmation dialog
- Backend: deleteAccount(token) function that removes user data and session

### Modify
- Dashboard to include video call launch button and delete account button

### Remove
- Nothing removed

## Implementation Plan
1. Add `deleteAccount` Motoko function that validates session, removes user from userData and mobileToPrincipal maps, invalidates session
2. Add VideoCallPage component using getUserMedia for local camera/mic access with mute, camera toggle, and end call controls
3. Add delete account confirmation dialog on DashboardPage
4. Wire up video call route in App.tsx
