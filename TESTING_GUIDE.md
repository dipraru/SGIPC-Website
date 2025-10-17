# Testing Guide - Profile & Settings

## 🧪 How to Test the New Features

### Prerequisites
- Backend server running on `http://localhost:5000`
- Frontend server running on `http://localhost:3000`
- At least one user account (regular user)
- One admin account

---

## Testing Regular User Profile

### 1. **Access Profile**
- Login as a regular user
- Click on your avatar/name in the navbar
- Select "My Profile"
- **Expected**: Redirected to `/profile`

### 2. **View Profile Information**
Check that the following are displayed:
- ✅ Profile avatar (initials or picture)
- ✅ Name, Student ID, Department, Batch
- ✅ Email and Phone number
- ✅ Role badge with appropriate color
- ✅ Bio section (or placeholder if empty)
- ✅ Four statistics cards:
  - Contests Participated
  - Problems Attempted
  - Problems Solved
  - Success Rate (%)
- ✅ Coding profiles section with 7 platforms
- ✅ Membership details (registration date, status, last login)

### 3. **Edit Profile**
- Click "Edit Profile" button
- **Test Bio**: Add a bio (max 500 characters)
- **Test Coding Handles**: Add handles for:
  - Codeforces (e.g., `tourist`)
  - LeetCode (e.g., `john_doe`)
  - GitHub (e.g., `yourname`)
  - Other platforms
- Click "Save"
- **Expected**: Success message, profile updates

### 4. **Cancel Edit**
- Click "Edit Profile"
- Make some changes
- Click "Cancel"
- **Expected**: Changes reverted, edit mode closed

### 5. **Verify Links**
After adding coding handles:
- Click on each platform link
- **Expected**: Opens correct profile page in new tab

---

## Testing Admin Profile

### 1. **Access Admin Profile**
- Login as admin
- Click on your avatar/name in the navbar
- Select "My Profile"
- **Expected**: Redirected to `/admin/profile`

### 2. **View Authority Dashboard**
Check that the following are displayed:
- ✅ Crown badge with purple gradient background
- ✅ "Admin Panel" title
- ✅ Admin name and "System Administrator" subtitle
- ✅ System status and last login

### 3. **View Statistics**
Four stat cards should show:
- ✅ Total Users
- ✅ Pending Registrations (with yellow alert)
- ✅ Active Members
- ✅ Total Contests

### 4. **View Management Areas**
Six management cards:
- ✅ User Management
- ✅ Content (Blogs/Resources)
- ✅ Contests
- ✅ Notices & Announcements
- ✅ System Settings
- ✅ Analytics

### 5. **View Responsibilities**
Four responsibility sections:
- ✅ User Moderation
- ✅ Contest Organization
- ✅ Content Management
- ✅ Communication

---

## Testing Settings Page

### 1. **Access Settings**
- From navbar dropdown, select "Settings"
- **Expected**: Redirected to `/settings`

### 2. **Security Tab (Default)**
- Should be active by default
- Displays "Change Password" form

### 3. **Change Password - Validation**
Test the following validations:

#### Empty Fields
- Leave all fields empty
- Click "Change Password"
- **Expected**: "All fields are required" error

#### Short Password
- Fill current password
- Enter new password: `123` (less than 6 chars)
- Click "Change Password"
- **Expected**: "Must be at least 6 characters" error

#### Password Mismatch
- Fill current password
- New password: `password123`
- Confirm password: `password456`
- Click "Change Password"
- **Expected**: "Passwords do not match" error

#### Wrong Current Password
- Enter wrong current password
- New password: `newpass123`
- Confirm: `newpass123`
- Click "Change Password"
- **Expected**: "Current password is incorrect" error

#### Successful Change
- Enter correct current password
- New password: `newpass123`
- Confirm: `newpass123`
- Click "Change Password"
- **Expected**: Success message, form cleared

### 4. **Show/Hide Password**
- Click eye icon on each password field
- **Expected**: Password visibility toggles

### 5. **Notifications Tab**
- Click "Notifications" tab
- **Expected**: Four toggle switches displayed:
  - Contest Reminders
  - Team Updates
  - Blog Comments
  - Important Notices
- Toggle each switch
- **Expected**: Smooth animation

### 6. **Privacy Tab**
- Click "Privacy" tab
- **Expected**: Three toggle switches:
  - Show Profile
  - Show Statistics
  - Show Coding Profiles
- Toggle each switch
- **Expected**: Smooth animation

---

## API Testing

### Test Backend Endpoints

#### 1. Get Profile
```bash
curl -X GET http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```
**Expected**: User profile data with all fields

#### 2. Update Profile
```bash
curl -X PUT http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "bio": "I love competitive programming!",
    "codingProfiles": {
      "codeforces": "tourist",
      "leetcode": "john_doe"
    }
  }'
```
**Expected**: Success message, updated profile

#### 3. Change Password
```bash
curl -X PUT http://localhost:5000/api/users/change-password \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "currentPassword": "oldpass",
    "newPassword": "newpass123"
  }'
```
**Expected**: Password changed successfully

#### 4. Get Statistics
```bash
curl -X GET http://localhost:5000/api/users/statistics \
  -H "Authorization: Bearer YOUR_TOKEN"
```
**Expected**: Statistics object with contest and problem data

---

## Visual Testing Checklist

### Responsive Design
- [ ] Test on mobile (< 768px)
- [ ] Test on tablet (768px - 1024px)
- [ ] Test on desktop (> 1024px)
- [ ] All cards stack properly on mobile
- [ ] Text remains readable at all sizes

### Dark Mode
- [ ] Toggle dark mode
- [ ] Profile page looks good
- [ ] Settings page looks good
- [ ] Admin profile looks good
- [ ] All colors have sufficient contrast

### Animations
- [ ] Profile avatar has gradient
- [ ] Stat cards have hover effect
- [ ] Edit button transitions smoothly
- [ ] Modal appears with scale-in animation
- [ ] Page loads with smooth fade-in

### Accessibility
- [ ] All buttons are keyboard accessible
- [ ] Tab order makes sense
- [ ] Form inputs have labels
- [ ] Error messages are visible
- [ ] Success messages are clear

---

## Edge Cases to Test

### 1. **Empty Profile**
- Create brand new user
- View profile
- **Expected**: Placeholders for empty fields, "Add bio" message

### 2. **Long Bio**
- Try to enter 600 characters in bio
- **Expected**: Truncated or validation error

### 3. **Invalid URLs**
- Add invalid characters to coding handles
- Save profile
- **Expected**: Links still work or validation prevents save

### 4. **Network Error**
- Disconnect internet
- Try to save profile
- **Expected**: Error message displayed

### 5. **Expired Token**
- Use expired JWT token
- Try to access profile
- **Expected**: Redirected to login

---

## Performance Testing

### Load Times
- [ ] Profile page loads < 1 second
- [ ] Statistics fetch < 500ms
- [ ] Settings page instant load
- [ ] No visible lag during edits

### API Calls
- [ ] Only necessary data fetched
- [ ] No redundant API calls
- [ ] Loading states show during fetch
- [ ] Error states handled gracefully

---

## Browser Compatibility

Test on:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile browsers (iOS Safari, Chrome Mobile)

---

## Common Issues & Solutions

### Issue: Profile not loading
**Solution**: Check if backend is running and token is valid

### Issue: Statistics showing 0
**Solution**: Statistics are seeded as 0, admin needs to update or user needs to participate

### Issue: Coding profile links not working
**Solution**: Ensure handles are entered without URLs, just the username

### Issue: Dark mode colors wrong
**Solution**: Check Tailwind dark: classes and theme context

### Issue: Edit not saving
**Solution**: Check network tab for API errors, verify token

---

## Success Criteria

✅ All features work as described
✅ No console errors
✅ Smooth user experience
✅ Mobile responsive
✅ Dark mode compatible
✅ Accessible
✅ Fast performance
✅ Proper error handling

## Next Steps After Testing

1. Fix any bugs found
2. Add profile picture upload feature
3. Implement activity feed
4. Add achievement badges
5. Create public profile view
6. Add social features (follow/unfollow)
